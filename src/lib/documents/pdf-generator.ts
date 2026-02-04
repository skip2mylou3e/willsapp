import { PDFDocument, StandardFonts, rgb, PDFPage, PDFFont } from "pdf-lib";
import type { Will, Client, Executor, Beneficiary, Gift, Guardian, Trust, ResiduaryShare } from "@prisma/client";
import { PROVINCE_NAMES, getExecutorTerm, type Province } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { generateWillDocument, type WillGenerationData } from "./will-templates";

interface WillWithRelations extends Will {
  client: Client;
  executors: (Executor & { familyMember?: { firstName: string; lastName: string } | null })[];
  beneficiaries: (Beneficiary & {
    familyMember?: { firstName: string; lastName: string } | null;
    gifts: (Gift & { asset?: { description: string } | null })[];
  })[];
  guardians: (Guardian & { familyMember?: { firstName: string; lastName: string } | null })[];
  trusts: (Trust & { trusteeFamilyMember?: { firstName: string; lastName: string } | null })[];
  residuaryShares: (ResiduaryShare & {
    beneficiary: Beneficiary & {
      familyMember?: { firstName: string; lastName: string } | null;
    };
  })[];
}

// Convert database will to template data
function convertToTemplateData(will: WillWithRelations): WillGenerationData {
  const client = will.client;

  return {
    testator: {
      fullName: [client.firstName, client.middleName, client.lastName].filter(Boolean).join(" "),
      address: client.address || "[Address]",
      city: client.city || "[City]",
      province: will.province as Province,
      postalCode: client.postalCode || undefined,
      occupation: client.occupation || undefined,
      maritalStatus: client.maritalStatus,
      spouseName: client.spouseName || undefined,
      aliases: client.aliases || undefined,
    },

    willDate: will.willDate || undefined,
    commonDisasterDays: will.commonDisasterDays,
    revokesPriorWills: will.revokesPriorWills,

    executors: will.executors.map((e) => ({
      name: e.isCorporateTrustee
        ? e.corporateName || "[Trust Company]"
        : e.familyMember
        ? `${e.familyMember.firstName} ${e.familyMember.lastName}`
        : `${e.firstName} ${e.lastName}`,
      address: e.address || undefined,
      city: e.city || undefined,
      province: e.province || undefined,
      type: e.type as "PRIMARY" | "ALTERNATE" | "CO_EXECUTOR",
      isCorporate: e.isCorporateTrustee,
      canActAlone: e.canActAlone,
      canDelegate: e.canDelegate,
      powers: {
        sell: e.powerToSell,
        invest: e.powerToInvest,
        borrow: e.powerToBorrow,
        carryOnBusiness: e.powerToCarryOnBusiness,
        makeTaxElections: e.powerToMakeTaxElections,
        distributeInKind: e.powerToDistributeInKind,
        employAgents: e.powerToEmployAgents,
        digitalAssetAccess: e.digitalAssetAccess,
      },
      compensation: {
        type: (e.compensationType as "STANDARD_TARIFF" | "PERCENTAGE" | "WAIVED") || "STANDARD_TARIFF",
        percentage: e.compensationPercentage || undefined,
      },
    })),

    guardians: will.guardians.map((g) => ({
      name: g.familyMember
        ? `${g.familyMember.firstName} ${g.familyMember.lastName}`
        : `${g.firstName} ${g.lastName}`,
      address: g.address || undefined,
      type: g.type as "PRIMARY" | "ALTERNATE",
      guardianFor: g.guardianFor || "my minor children",
      wishes: {
        religion: g.religionWishes || undefined,
        education: g.educationWishes || undefined,
        location: g.locationWishes || undefined,
        other: g.otherWishes || undefined,
      },
    })),

    specificGifts: will.beneficiaries.flatMap((b) =>
      b.gifts
        .filter((g) => ["SPECIFIC_ASSET", "SPECIFIC_CASH", "REAL_PROPERTY", "PERSONAL_PROPERTY", "CHARITABLE"].includes(g.type))
        .map((g) => ({
          beneficiaryName: b.isOrganization
            ? b.organizationName || "[Organization]"
            : b.familyMember
            ? `${b.familyMember.firstName} ${b.familyMember.lastName}`
            : `${b.firstName} ${b.lastName}`,
          beneficiaryRelationship: b.relationship || undefined,
          giftType: g.type === "SPECIFIC_CASH" ? "CASH" as const :
                    g.type === "REAL_PROPERTY" ? "REAL_PROPERTY" as const :
                    g.type === "PERSONAL_PROPERTY" ? "PERSONAL_PROPERTY" as const :
                    g.type === "CHARITABLE" ? "CHARITABLE" as const :
                    "SPECIFIC_ASSET" as const,
          description: g.giftDescription || g.description || g.asset?.description || "[Gift]",
          amount: g.cashAmount ? Number(g.cashAmount) : undefined,
          propertyAddress: g.propertyAddress || undefined,
          conditions: g.conditions || g.conditionPrecedent || undefined,
          alternateDisposition: g.alternateGiftover || undefined,
          charityNumber: b.charityNumber || undefined,
        }))
    ),

    residuaryBeneficiaries: will.residuaryShares?.map((s) => ({
      name: s.beneficiary.isOrganization
        ? s.beneficiary.organizationName || "[Organization]"
        : s.beneficiary.familyMember
        ? `${s.beneficiary.familyMember.firstName} ${s.beneficiary.familyMember.lastName}`
        : `${s.beneficiary.firstName} ${s.beneficiary.lastName}`,
      relationship: s.beneficiary.relationship || undefined,
      percentage: s.percentage,
      distributionMethod: s.distributionMethod as "PER_STIRPES" | "PER_CAPITA",
      alternateDisposition: s.contingency || undefined,
    })) || [],

    trusts: will.trusts.map((t) => ({
      name: t.name,
      type: t.type,
      beneficiaries: t.beneficiaryNames,
      trusteeName: t.trusteeFamilyMember
        ? `${t.trusteeFamilyMember.firstName} ${t.trusteeFamilyMember.lastName}`
        : t.trusteeFirstName && t.trusteeLastName
        ? `${t.trusteeFirstName} ${t.trusteeLastName}`
        : undefined,
      distributionAge: t.distributionAge || undefined,
      staggeredDistribution: t.staggeredTerms || undefined,
      isHensonTrust: t.isHensonTrust,
      incomeDistribution: (t.incomeDistribution as "MANDATORY" | "DISCRETIONARY") || "DISCRETIONARY",
      capitalEncroachment: t.capitalEncroachment || "",
      remainderBeneficiaries: t.remainderBeneficiaries || undefined,
    })),

    specialProvisions: {
      digitalAssets: will.digitalAssetsClause || undefined,
      noContestClause: will.noContestClause,
      petProvisions: will.petProvisions || undefined,
      petCaretaker: will.petCaretaker || undefined,
      petCareFund: will.petCareFund ? Number(will.petCareFund) : undefined,
      businessSuccession: will.businessSuccession || undefined,
    },

    funeral: {
      preference: will.burialPreference as "BURIAL" | "CREMATION" | "DONATION" | undefined,
      location: will.burialLocation || undefined,
      organDonation: will.organDonation,
      memorialWishes: will.memorialWishes || undefined,
      instructions: will.funeralInstructions || undefined,
    },
  };
}

// Generate PDF from will data
export async function generateWillPDF(will: WillWithRelations): Promise<Uint8Array> {
  const templateData = convertToTemplateData(will);
  const willText = generateWillDocument(templateData);

  const pdfDoc = await PDFDocument.create();
  const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 72;
  const lineHeight = 14;
  const fontSize = 11;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  let pageNum = 1;

  const lines = willText.split("\n");

  for (const line of lines) {
    // Check for page break
    if (y < margin + lineHeight * 2) {
      // Add page number to current page
      page.drawText(`Page ${pageNum}`, {
        x: pageWidth / 2 - 20,
        y: margin / 2,
        size: 10,
        font: timesRoman,
        color: rgb(0.4, 0.4, 0.4),
      });

      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
      pageNum++;
    }

    // Detect formatting
    const isCentered = line.startsWith("=") || line.includes("LAST WILL AND TESTAMENT") || line.includes("TESTIMONIUM") || line.includes("ATTESTATION CLAUSE");
    const isHeading = line.match(/^ARTICLE [IVX]+:/) || line.match(/^[A-Z\s]+:$/) || line.startsWith("================");
    const isSubHeading = line.match(/^\d+\.\s+[A-Z]+:/);
    const isSubClause = line.match(/^\([a-z]\)/);

    if (line.trim() === "") {
      y -= lineHeight / 2;
      continue;
    }

    if (line.startsWith("=")) {
      // Skip separator lines in PDF, just add space
      y -= lineHeight / 2;
      continue;
    }

    const font = isHeading || isSubHeading ? timesRomanBold : timesRoman;
    const size = isHeading && !isSubHeading ? 12 : fontSize;
    const indent = isSubClause ? 40 : 0;

    // Word wrap
    const maxWidth = pageWidth - margin * 2 - indent;
    const words = line.split(" ");
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine + (currentLine ? " " : "") + word;
      const textWidth = font.widthOfTextAtSize(testLine, size);

      if (textWidth > maxWidth && currentLine) {
        // Check for page break
        if (y < margin + lineHeight * 2) {
          page.drawText(`Page ${pageNum}`, {
            x: pageWidth / 2 - 20,
            y: margin / 2,
            size: 10,
            font: timesRoman,
            color: rgb(0.4, 0.4, 0.4),
          });

          page = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin;
          pageNum++;
        }

        if (isCentered) {
          const lineWidth = font.widthOfTextAtSize(currentLine, size);
          page.drawText(currentLine, {
            x: (pageWidth - lineWidth) / 2,
            y,
            size,
            font,
            color: rgb(0, 0, 0),
          });
        } else {
          page.drawText(currentLine, {
            x: margin + indent,
            y,
            size,
            font,
            color: rgb(0, 0, 0),
          });
        }
        y -= lineHeight;
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      if (y < margin + lineHeight * 2) {
        page.drawText(`Page ${pageNum}`, {
          x: pageWidth / 2 - 20,
          y: margin / 2,
          size: 10,
          font: timesRoman,
          color: rgb(0.4, 0.4, 0.4),
        });

        page = pdfDoc.addPage([pageWidth, pageHeight]);
        y = pageHeight - margin;
        pageNum++;
      }

      if (isCentered) {
        const lineWidth = font.widthOfTextAtSize(currentLine, size);
        page.drawText(currentLine, {
          x: (pageWidth - lineWidth) / 2,
          y,
          size,
          font,
          color: rgb(0, 0, 0),
        });
      } else {
        page.drawText(currentLine, {
          x: margin + indent,
          y,
          size,
          font,
          color: rgb(0, 0, 0),
        });
      }
      y -= lineHeight;
    }
  }

  // Add page number to last page
  page.drawText(`Page ${pageNum}`, {
    x: pageWidth / 2 - 20,
    y: margin / 2,
    size: 10,
    font: timesRoman,
    color: rgb(0.4, 0.4, 0.4),
  });

  return pdfDoc.save();
}

// Generate text version of will (for preview)
export function generateWillText(will: WillWithRelations): string {
  const templateData = convertToTemplateData(will);
  return generateWillDocument(templateData);
}

// Export for direct template generation
export { generateWillDocument, type WillGenerationData };
