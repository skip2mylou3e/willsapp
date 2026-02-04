import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const clientId = searchParams.get("clientId");

    const wills = await prisma.will.findMany({
      where: {
        userId: session.user.id,
        ...(clientId && { clientId }),
      },
      orderBy: { updatedAt: "desc" },
      include: {
        client: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            fileNumber: true,
          },
        },
        _count: {
          select: { executors: true, beneficiaries: true, documents: true },
        },
      },
    });

    return NextResponse.json(wills);
  } catch (error) {
    console.error("Failed to fetch wills:", error);
    return NextResponse.json(
      { error: "Failed to fetch wills" },
      { status: 500 }
    );
  }
}

// Type definitions for form data
interface ExecutorFormData {
  familyMemberId?: string;
  firstName?: string;
  lastName?: string;
  relationship?: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  type: "PRIMARY" | "ALTERNATE" | "CO_EXECUTOR";
  order: number;
  canActAlone?: boolean;
  canDelegate?: boolean;
  isCorporateTrustee?: boolean;
  corporateName?: string;
  powerToSell?: boolean;
  powerToInvest?: boolean;
  powerToBorrow?: boolean;
  powerToCarryOnBusiness?: boolean;
  powerToMakeTaxElections?: boolean;
  powerToDistributeInKind?: boolean;
  powerToEmployAgents?: boolean;
  digitalAssetAccess?: boolean;
  jointDecisionMaking?: boolean;
  compensationType?: string;
  compensationPercentage?: number;
}

interface BeneficiaryFormData {
  tempId: string;
  familyMemberId?: string;
  isOrganization: boolean;
  organizationName?: string;
  charityNumber?: string;
  firstName?: string;
  lastName?: string;
  relationship?: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  type: "SPECIFIC" | "RESIDUARY" | "CONTINGENT";
  survivorshipDays?: number;
}

interface GiftFormData {
  beneficiaryTempId: string;
  type: string;
  assetId?: string;
  description?: string;
  giftDescription?: string;
  cashAmount?: number;
  percentage?: number;
  conditions?: string;
  propertyAddress?: string;
  accountDetails?: string;
  conditionPrecedent?: string;
  conditionSubsequent?: string;
  alternateGiftover?: string;
  alternateBeneficiaryTempId?: string;
  subjectToMortgage?: boolean;
  specificInstructions?: string;
}

interface GuardianFormData {
  familyMemberId?: string;
  firstName?: string;
  lastName?: string;
  relationship?: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  type: "PRIMARY" | "ALTERNATE";
  guardianType: "PERSON" | "PROPERTY";
  guardianFor?: string;
  order: number;
  religionWishes?: string;
  educationWishes?: string;
  locationWishes?: string;
  otherWishes?: string;
}

interface TrustFormData {
  name: string;
  type: string;
  beneficiaryNames: string;
  trusteeFirstName?: string;
  trusteeLastName?: string;
  trusteeFamilyMemberId?: string;
  distributionAge?: number;
  distributionTerms?: string;
  incomeDistribution?: string;
  capitalEncroachment?: string;
  isHensonTrust?: boolean;
  staggeredDistribution?: boolean;
  staggeredTerms?: string;
  mandatoryIncome?: boolean;
  discretionaryCapital?: boolean;
  remainderBeneficiaries?: string;
  trustPurpose?: string;
  notes?: string;
}

interface ResiduaryShareFormData {
  beneficiaryTempId: string;
  percentage: number;
  distributionMethod: "PER_STIRPES" | "PER_CAPITA";
  contingency?: string;
  order: number;
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const {
      // Extract related entities
      executors,
      beneficiaries,
      gifts,
      guardians,
      trusts,
      residuaryShares,
      // Extract will-level fields
      clientId,
      type,
      province,
      revokesPriorWills,
      commonDisasterDays,
      capacityConfirmed,
      debtPaymentClause,
      digitalAssetsClause,
      taxElectionsClause,
      noContestClause,
      businessSuccession,
      petProvisions,
      petCaretaker,
      petCareFund,
      burialPreference,
      burialLocation,
      memorialWishes,
      organDonation,
      funeralInstructions,
      notes,
    } = data;

    // Create a map of temp IDs to store created beneficiary IDs
    const beneficiaryTempIdMap = new Map<string, string>();

    // Create the will with all related data in a transaction
    const will = await prisma.$transaction(async (tx) => {
      // First, create the will without related entities
      const createdWill = await tx.will.create({
        data: {
          clientId,
          userId: session.user!.id,
          type: type || "STANDARD",
          province: province || "ONTARIO",
          status: "DRAFT",
          revokesPriorWills: revokesPriorWills ?? true,
          commonDisasterDays: commonDisasterDays ?? 30,
          debtPaymentClause: debtPaymentClause || null,
          digitalAssetsClause: digitalAssetsClause || null,
          taxElectionsClause: taxElectionsClause || null,
          noContestClause: noContestClause ?? false,
          businessSuccession: businessSuccession || null,
          petProvisions: petProvisions || null,
          petCaretaker: petCaretaker || null,
          petCareFund: petCareFund || null,
          burialPreference: burialPreference || null,
          burialLocation: burialLocation || null,
          memorialWishes: memorialWishes || null,
          organDonation: organDonation ?? false,
          funeralInstructions: funeralInstructions || null,
          notes: notes || null,
        },
      });

      // Create executors with enhanced powers
      if (executors?.length > 0) {
        await tx.executor.createMany({
          data: (executors as ExecutorFormData[]).map((e) => ({
            willId: createdWill.id,
            firstName: e.firstName || "",
            lastName: e.lastName || "",
            relationship: e.relationship || null,
            address: e.address || null,
            city: e.city || null,
            province: e.province || null,
            postalCode: e.postalCode || null,
            phone: e.phone || null,
            email: e.email || null,
            type: e.type,
            order: e.order,
            canActAlone: e.canActAlone ?? true,
            canDelegate: e.canDelegate ?? false,
            isCorporateTrustee: e.isCorporateTrustee ?? false,
            corporateName: e.corporateName || null,
            powerToSell: e.powerToSell ?? true,
            powerToInvest: e.powerToInvest ?? true,
            powerToBorrow: e.powerToBorrow ?? false,
            powerToCarryOnBusiness: e.powerToCarryOnBusiness ?? false,
            powerToMakeTaxElections: e.powerToMakeTaxElections ?? true,
            powerToDistributeInKind: e.powerToDistributeInKind ?? true,
            powerToEmployAgents: e.powerToEmployAgents ?? true,
            digitalAssetAccess: e.digitalAssetAccess ?? true,
            jointDecisionMaking: e.jointDecisionMaking ?? false,
            compensationType: e.compensationType || "STANDARD_TARIFF",
            compensationPercentage: e.compensationPercentage || null,
          })),
        });
      }

      // Create beneficiaries and track their IDs
      if (beneficiaries?.length > 0) {
        for (const b of beneficiaries as BeneficiaryFormData[]) {
          const createdBeneficiary = await tx.beneficiary.create({
            data: {
              willId: createdWill.id,
              firstName: b.firstName || null,
              lastName: b.lastName || null,
              organizationName: b.organizationName || null,
              charityNumber: b.charityNumber || null,
              isOrganization: b.isOrganization ?? false,
              relationship: b.relationship || null,
              address: b.address || null,
              city: b.city || null,
              province: b.province || null,
              postalCode: b.postalCode || null,
              type: b.type,
              survivorshipDays: b.survivorshipDays ?? 30,
            },
          });
          beneficiaryTempIdMap.set(b.tempId, createdBeneficiary.id);
        }
      }

      // Create gifts with references to beneficiaries
      if (gifts?.length > 0) {
        const validGifts = (gifts as GiftFormData[])
          .filter((g) => beneficiaryTempIdMap.has(g.beneficiaryTempId))
          .map((g) => ({
            willId: createdWill.id,
            beneficiaryId: beneficiaryTempIdMap.get(g.beneficiaryTempId)!,
            type: g.type,
            assetId: g.assetId || null,
            description: g.description || null,
            giftDescription: g.giftDescription || null,
            cashAmount: g.cashAmount || null,
            percentage: g.percentage || null,
            conditions: g.conditions || null,
            propertyAddress: g.propertyAddress || null,
            accountDetails: g.accountDetails || null,
            conditionPrecedent: g.conditionPrecedent || null,
            conditionSubsequent: g.conditionSubsequent || null,
            alternateGiftover: g.alternateGiftover || null,
            alternateBeneficiaryId: g.alternateBeneficiaryTempId
              ? beneficiaryTempIdMap.get(g.alternateBeneficiaryTempId) || null
              : null,
            subjectToMortgage: g.subjectToMortgage ?? false,
            specificInstructions: g.specificInstructions || null,
          }));

        if (validGifts.length > 0) {
          await tx.gift.createMany({
            data: validGifts,
          });
        }
      }

      // Create guardians
      if (guardians?.length > 0) {
        await tx.guardian.createMany({
          data: (guardians as GuardianFormData[]).map((g) => ({
            willId: createdWill.id,
            firstName: g.firstName || "",
            lastName: g.lastName || "",
            relationship: g.relationship || null,
            address: g.address || null,
            city: g.city || null,
            province: g.province || null,
            postalCode: g.postalCode || null,
            phone: g.phone || null,
            email: g.email || null,
            type: g.type,
            guardianType: g.guardianType,
            guardianFor: g.guardianFor || null,
            order: g.order,
            religionWishes: g.religionWishes || null,
            educationWishes: g.educationWishes || null,
            locationWishes: g.locationWishes || null,
            otherWishes: g.otherWishes || null,
          })),
        });
      }

      // Create trusts
      if (trusts?.length > 0) {
        await tx.trust.createMany({
          data: (trusts as TrustFormData[]).map((t) => ({
            willId: createdWill.id,
            name: t.name,
            type: t.type,
            beneficiaryNames: t.beneficiaryNames,
            trusteeFirstName: t.trusteeFirstName || null,
            trusteeLastName: t.trusteeLastName || null,
            distributionAge: t.distributionAge || 21,
            distributionTerms: t.distributionTerms || null,
            incomeDistribution: t.incomeDistribution || "DISCRETIONARY",
            capitalEncroachment: t.capitalEncroachment || null,
            isHensonTrust: t.isHensonTrust ?? false,
            staggeredDistribution: t.staggeredDistribution ?? false,
            staggeredTerms: t.staggeredTerms || null,
            mandatoryIncome: t.mandatoryIncome ?? false,
            discretionaryCapital: t.discretionaryCapital ?? true,
            remainderBeneficiaries: t.remainderBeneficiaries || null,
            trustPurpose: t.trustPurpose || null,
            notes: t.notes || null,
          })),
        });
      }

      // Create residuary shares
      if (residuaryShares?.length > 0) {
        await tx.residuaryShare.createMany({
          data: (residuaryShares as ResiduaryShareFormData[]).map((r) => ({
            willId: createdWill.id,
            beneficiaryId: beneficiaryTempIdMap.get(r.beneficiaryTempId) || "",
            percentage: r.percentage,
            distributionMethod: r.distributionMethod,
            contingency: r.contingency || null,
          })),
        });
      }

      // Return the created will with all relations
      return await tx.will.findUnique({
        where: { id: createdWill.id },
        include: {
          client: true,
          executors: true,
          beneficiaries: true,
          gifts: true,
          guardians: true,
          trusts: true,
          residuaryShares: true,
        },
      });
    });

    return NextResponse.json({ data: will }, { status: 201 });
  } catch (error) {
    console.error("Failed to create will:", error);
    return NextResponse.json(
      { error: "Failed to create will", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
