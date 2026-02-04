"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { ClientSelectStep } from "./steps/client-select-step";
import { TestatorInfoStep } from "./steps/testator-info-step";
import { FamilyCompositionStep } from "./steps/family-composition-step";
import { AssetInventoryStep } from "./steps/asset-inventory-step";
import { ExecutorAppointmentStep } from "./steps/executor-appointment-step";
import { GuardianAppointmentStep } from "./steps/guardian-appointment-step";
import { SpecificGiftsStep } from "./steps/specific-gifts-step";
import { ResiduaryEstateStep } from "./steps/residuary-estate-step";
import { TrustProvisionsStep } from "./steps/trust-provisions-step";
import { SpecialProvisionsStep } from "./steps/special-provisions-step";
import { FuneralWishesStep } from "./steps/funeral-wishes-step";
import { ReviewStep } from "./steps/review-step";
import type { FamilyMember, Asset, Debt } from "@prisma/client";
import type { Province } from "@/types";

export interface ClientOption {
  id: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  fileNumber: string | null;
  province: Province;
  maritalStatus: string;
  aliases?: string | null;
  dateOfBirth?: Date | null;
  address?: string | null;
  city?: string | null;
  postalCode?: string | null;
  citizenship?: string | null;
  occupation?: string | null;
  email?: string | null;
  phone?: string | null;
  spouseName?: string | null;
  capacityConfirmed?: boolean;
  familyMembers: FamilyMemberData[];
  assets: AssetData[];
  debts?: DebtData[];
}

export type FamilyMemberData = Pick<FamilyMember, "id" | "firstName" | "lastName" | "relationship" | "isDeceased" | "dateOfBirth"> & {
  middleName?: string | null;
  address?: string | null;
  city?: string | null;
  province?: string | null;
  email?: string | null;
  phone?: string | null;
};

export type AssetData = Pick<Asset, "id" | "type" | "description" | "estimatedValue"> & {
  location?: string | null;
  accountNumber?: string | null;
  institution?: string | null;
  isJointOwned?: boolean;
  jointOwnerName?: string | null;
};

export type DebtData = {
  id: string;
  type: string;
  description: string;
  amount?: number | null;
  creditor?: string | null;
};

interface WillWizardProps {
  clients: ClientOption[];
  selectedClientId?: string;
  selectedClient?: ClientOption | null;
}

export interface WillFormState {
  // Basic will info
  clientId: string;
  type: "STANDARD" | "MIRROR" | "CODICIL";
  province: Province;
  revokesPriorWills: boolean;
  commonDisasterDays: number;

  // Testator confirmation
  testatorInfoConfirmed: boolean;
  capacityConfirmed: boolean;

  // Will content
  executors: ExecutorData[];
  beneficiaries: BeneficiaryData[];
  gifts: GiftData[];
  guardians: GuardianData[];
  trusts: TrustData[];
  residuaryShares: ResiduaryShareData[];

  // Special provisions
  debtPaymentClause: string;
  digitalAssetsClause: string;
  taxElectionsClause: string;
  noContestClause: boolean;
  businessSuccession: string;
  petProvisions: string;
  petCaretaker: string;
  petCareFund: number;

  // Funeral wishes
  burialPreference: "BURIAL" | "CREMATION" | "DONATION" | "";
  burialLocation: string;
  memorialWishes: string;
  organDonation: boolean;
  funeralInstructions: string;

  // Notes
  notes: string;
}

export interface ExecutorData {
  id?: string;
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
  canActAlone: boolean;
  canDelegate: boolean;

  // Enhanced powers
  isCorporateTrustee: boolean;
  corporateName?: string;
  powerToSell: boolean;
  powerToInvest: boolean;
  powerToBorrow: boolean;
  powerToCarryOnBusiness: boolean;
  powerToMakeTaxElections: boolean;
  powerToDistributeInKind: boolean;
  powerToEmployAgents: boolean;
  digitalAssetAccess: boolean;
  jointDecisionMaking: boolean;
  compensationType: "STANDARD_TARIFF" | "PERCENTAGE" | "WAIVED" | "";
  compensationPercentage?: number;
}

export interface BeneficiaryData {
  id?: string;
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
  survivorshipDays: number;
}

export interface GiftData {
  id?: string;
  beneficiaryTempId: string;
  type: "SPECIFIC_ASSET" | "SPECIFIC_CASH" | "REAL_PROPERTY" | "PERSONAL_PROPERTY" | "CHARITABLE";
  assetId?: string;
  description?: string;
  giftDescription?: string;
  cashAmount?: number;
  percentage?: number;
  conditions?: string;

  // Enhanced gift fields
  propertyAddress?: string;
  accountDetails?: string;
  conditionPrecedent?: string;
  conditionSubsequent?: string;
  alternateGiftover?: string;
  alternateBeneficiaryTempId?: string;
  subjectToMortgage: boolean;
  specificInstructions?: string;
}

export interface GuardianData {
  id?: string;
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

  // Guardian wishes
  religionWishes?: string;
  educationWishes?: string;
  locationWishes?: string;
  otherWishes?: string;
}

export interface TrustData {
  id?: string;
  name: string;
  type: "MINOR_CHILD" | "SPECIAL_NEEDS" | "SPENDTHRIFT" | "DISCRETIONARY" | "SPOUSAL" | "LIFE_INTEREST";
  beneficiaryNames: string;
  trusteeFirstName?: string;
  trusteeLastName?: string;
  trusteeFamilyMemberId?: string;
  distributionAge: number;
  distributionTerms?: string;
  incomeDistribution: "MANDATORY" | "DISCRETIONARY";
  capitalEncroachment?: string;

  // Enhanced trust fields
  isHensonTrust: boolean;
  staggeredDistribution: boolean;
  staggeredTerms?: string;
  mandatoryIncome: boolean;
  discretionaryCapital: boolean;
  remainderBeneficiaries?: string;
  trustPurpose?: string;
  notes?: string;
}

export interface ResiduaryShareData {
  id?: string;
  beneficiaryTempId: string;
  percentage: number;
  distributionMethod: "PER_STIRPES" | "PER_CAPITA";
  contingency?: string;
  order: number;
}

const STEPS = [
  { id: "client", title: "Select Client", description: "Choose the client for this will" },
  { id: "testator", title: "Testator Information", description: "Confirm testator details and capacity" },
  { id: "family", title: "Family Composition", description: "Review family members and relationships" },
  { id: "assets", title: "Asset Inventory", description: "Review assets and property" },
  { id: "executors", title: "Executor Appointment", description: "Appoint executors and trustees" },
  { id: "guardians", title: "Guardian Appointment", description: "Appoint guardians for minor children" },
  { id: "gifts", title: "Specific Gifts", description: "Assign specific gifts and bequests" },
  { id: "residuary", title: "Residuary Estate", description: "Distribute the residuary estate" },
  { id: "trusts", title: "Trust Provisions", description: "Create trusts for beneficiaries" },
  { id: "special", title: "Special Provisions", description: "Add special clauses and provisions" },
  { id: "funeral", title: "Funeral Wishes", description: "Record funeral and burial preferences" },
  { id: "review", title: "Review & Generate", description: "Review the complete will" },
];

const DEFAULT_EXECUTOR: Partial<ExecutorData> = {
  type: "PRIMARY",
  order: 1,
  canActAlone: true,
  canDelegate: false,
  isCorporateTrustee: false,
  powerToSell: true,
  powerToInvest: true,
  powerToBorrow: false,
  powerToCarryOnBusiness: false,
  powerToMakeTaxElections: true,
  powerToDistributeInKind: true,
  powerToEmployAgents: true,
  digitalAssetAccess: true,
  jointDecisionMaking: false,
  compensationType: "STANDARD_TARIFF",
};

export function WillWizard({
  clients,
  selectedClientId,
  selectedClient,
}: WillWizardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(selectedClientId ? 1 : 0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formState, setFormState] = useState<WillFormState>({
    clientId: selectedClientId || "",
    type: "STANDARD",
    province: selectedClient?.province || "ONTARIO",
    revokesPriorWills: true,
    commonDisasterDays: 30,
    testatorInfoConfirmed: false,
    capacityConfirmed: false,
    executors: [],
    beneficiaries: [],
    gifts: [],
    guardians: [],
    trusts: [],
    residuaryShares: [],
    debtPaymentClause: "",
    digitalAssetsClause: "",
    taxElectionsClause: "",
    noContestClause: false,
    businessSuccession: "",
    petProvisions: "",
    petCaretaker: "",
    petCareFund: 0,
    burialPreference: "",
    burialLocation: "",
    memorialWishes: "",
    organDonation: false,
    funeralInstructions: "",
    notes: "",
  });

  const progress = ((currentStep + 1) / STEPS.length) * 100;
  const currentClient = clients.find((c) => c.id === formState.clientId);

  // Check if client has minor children (for guardian step)
  const hasMinorChildren = () => {
    if (!currentClient) return false;
    const children = currentClient.familyMembers.filter(
      (m) => m.relationship === "CHILD" && !m.isDeceased
    );
    return children.some((child) => {
      if (!child.dateOfBirth) return true; // Assume minor if no DOB
      const age = new Date().getFullYear() - new Date(child.dateOfBirth).getFullYear();
      return age < 18;
    });
  };

  const updateFormState = (updates: Partial<WillFormState>) => {
    setFormState((prev) => ({ ...prev, ...updates }));
  };

  const handleNext = () => {
    // Skip guardian step if no minor children
    let nextStep = currentStep + 1;
    if (STEPS[nextStep]?.id === "guardians" && !hasMinorChildren()) {
      nextStep++;
    }
    if (nextStep < STEPS.length) {
      setCurrentStep(nextStep);
    }
  };

  const handleBack = () => {
    let prevStep = currentStep - 1;
    // Skip guardian step if no minor children
    if (STEPS[prevStep]?.id === "guardians" && !hasMinorChildren()) {
      prevStep--;
    }
    if (prevStep >= 0) {
      setCurrentStep(prevStep);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/wills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create will");
      }

      const { data } = await response.json();

      toast({
        title: "Success",
        description: "Will created successfully",
      });

      router.push(`/dashboard/wills/${data.id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create will",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    const stepId = STEPS[currentStep].id;

    switch (stepId) {
      case "client":
        return (
          <ClientSelectStep
            clients={clients}
            formState={formState}
            updateFormState={updateFormState}
          />
        );
      case "testator":
        return (
          <TestatorInfoStep
            formState={formState}
            updateFormState={updateFormState}
            client={currentClient}
          />
        );
      case "family":
        return (
          <FamilyCompositionStep
            formState={formState}
            updateFormState={updateFormState}
            familyMembers={currentClient?.familyMembers || []}
            clientId={formState.clientId}
          />
        );
      case "assets":
        return (
          <AssetInventoryStep
            formState={formState}
            updateFormState={updateFormState}
            assets={currentClient?.assets || []}
            debts={currentClient?.debts || []}
            clientId={formState.clientId}
          />
        );
      case "executors":
        return (
          <ExecutorAppointmentStep
            formState={formState}
            updateFormState={updateFormState}
            familyMembers={currentClient?.familyMembers || []}
            province={formState.province}
          />
        );
      case "guardians":
        return (
          <GuardianAppointmentStep
            formState={formState}
            updateFormState={updateFormState}
            familyMembers={currentClient?.familyMembers || []}
          />
        );
      case "gifts":
        return (
          <SpecificGiftsStep
            formState={formState}
            updateFormState={updateFormState}
            assets={currentClient?.assets || []}
            beneficiaries={formState.beneficiaries}
          />
        );
      case "residuary":
        return (
          <ResiduaryEstateStep
            formState={formState}
            updateFormState={updateFormState}
            familyMembers={currentClient?.familyMembers || []}
          />
        );
      case "trusts":
        return (
          <TrustProvisionsStep
            formState={formState}
            updateFormState={updateFormState}
            familyMembers={currentClient?.familyMembers || []}
          />
        );
      case "special":
        return (
          <SpecialProvisionsStep
            formState={formState}
            updateFormState={updateFormState}
          />
        );
      case "funeral":
        return (
          <FuneralWishesStep
            formState={formState}
            updateFormState={updateFormState}
          />
        );
      case "review":
        return (
          <ReviewStep
            formState={formState}
            client={currentClient}
            province={formState.province}
          />
        );
      default:
        return null;
    }
  };

  const canProceed = () => {
    const stepId = STEPS[currentStep].id;

    switch (stepId) {
      case "client":
        return !!formState.clientId;
      case "testator":
        return formState.capacityConfirmed;
      case "executors":
        return formState.executors.length > 0;
      case "residuary":
        // Ensure residuary distribution totals 100%
        const total = formState.residuaryShares.reduce((sum, s) => sum + s.percentage, 0);
        return total === 100 || formState.residuaryShares.length === 0;
      default:
        return true;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Will</CardTitle>
        <CardDescription>
          Step {currentStep + 1} of {STEPS.length}: {STEPS[currentStep].title}
        </CardDescription>
        <p className="text-sm text-muted-foreground mt-1">
          {STEPS[currentStep].description}
        </p>
        <Progress value={progress} className="mt-4" />

        {/* Step indicator */}
        <div className="flex flex-wrap gap-1 mt-4">
          {STEPS.map((step, index) => (
            <div
              key={step.id}
              className={`w-2 h-2 rounded-full ${
                index < currentStep
                  ? "bg-green-500"
                  : index === currentStep
                  ? "bg-blue-500"
                  : "bg-gray-300"
              }`}
              title={step.title}
            />
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {renderStep()}

        <div className="flex justify-between pt-6 border-t">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            Back
          </Button>

          {currentStep === STEPS.length - 1 ? (
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Will"}
            </Button>
          ) : (
            <Button onClick={handleNext} disabled={!canProceed()}>
              Next
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export { DEFAULT_EXECUTOR };
