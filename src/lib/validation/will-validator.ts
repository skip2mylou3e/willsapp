import type { Province } from "@/types";

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  suggestions: string[];
}

export interface ValidationError {
  code: string;
  field: string;
  message: string;
  severity: "error";
}

export interface ValidationWarning {
  code: string;
  field: string;
  message: string;
  severity: "warning";
}

export interface WillData {
  clientId: string;
  province: Province;
  type: "STANDARD" | "MIRROR" | "CODICIL";
  revokesPriorWills: boolean;
  commonDisasterDays: number;
  capacityConfirmed: boolean;

  executors: ExecutorValidation[];
  beneficiaries: BeneficiaryValidation[];
  gifts: GiftValidation[];
  guardians: GuardianValidation[];
  trusts: TrustValidation[];
  residuaryShares: ResiduaryShareValidation[];

  // Optional provisions
  noContestClause?: boolean;
  digitalAssetsClause?: string;
  petProvisions?: string;
  businessSuccession?: string;
  burialPreference?: string;
}

interface ExecutorValidation {
  type: "PRIMARY" | "ALTERNATE" | "CO_EXECUTOR";
  familyMemberId?: string;
  firstName?: string;
  lastName?: string;
  isCorporateTrustee?: boolean;
  corporateName?: string;
  canActAlone?: boolean;
}

interface BeneficiaryValidation {
  tempId: string;
  type: "SPECIFIC" | "RESIDUARY" | "CONTINGENT";
  isOrganization: boolean;
  familyMemberId?: string;
  firstName?: string;
  lastName?: string;
  organizationName?: string;
  charityNumber?: string;
}

interface GiftValidation {
  beneficiaryTempId: string;
  type: "SPECIFIC_ASSET" | "SPECIFIC_CASH" | "REAL_PROPERTY" | "PERSONAL_PROPERTY" | "CHARITABLE";
  cashAmount?: number;
  description?: string;
  assetId?: string;
}

interface GuardianValidation {
  type: "PRIMARY" | "ALTERNATE";
  guardianType: "PERSON" | "PROPERTY";
  familyMemberId?: string;
  firstName?: string;
  lastName?: string;
  guardianFor?: string;
}

interface TrustValidation {
  name: string;
  type: string;
  beneficiaryNames: string;
  distributionAge?: number;
}

interface ResiduaryShareValidation {
  beneficiaryTempId: string;
  percentage: number;
  distributionMethod: "PER_STIRPES" | "PER_CAPITA";
}

interface ClientData {
  firstName: string;
  lastName: string;
  province: string;
  maritalStatus: string;
  dateOfBirth?: Date | null;
  familyMembers: {
    id: string;
    firstName: string;
    lastName: string;
    relationship: string;
    isDeceased: boolean;
    dateOfBirth?: Date | null;
  }[];
}

// Provincial Requirements
const PROVINCIAL_REQUIREMENTS: Record<Province, {
  minWitnessAge: number;
  executorRequirements: string[];
  witnessRequirements: string[];
  holographWillAllowed: boolean;
  minTestatorAge: number;
  additionalRequirements: string[];
}> = {
  ONTARIO: {
    minWitnessAge: 18,
    executorRequirements: ["Must be at least 18 years old", "Must be of sound mind"],
    witnessRequirements: ["Must be at least 18 years old", "Cannot be a beneficiary", "Cannot be spouse of beneficiary"],
    holographWillAllowed: true,
    minTestatorAge: 18,
    additionalRequirements: ["Estate trustee terminology applies"],
  },
  QUEBEC: {
    minWitnessAge: 18,
    executorRequirements: ["Must be of full age and capacity", "Called 'liquidator' in Quebec"],
    witnessRequirements: ["Must be of full age", "Notarial will requires notary and one witness"],
    holographWillAllowed: true,
    minTestatorAge: 18,
    additionalRequirements: ["Civil Code of Quebec applies", "Notarial will recommended"],
  },
  BRITISH_COLUMBIA: {
    minWitnessAge: 19,
    executorRequirements: ["Must be at least 19 years old", "Must be mentally capable"],
    witnessRequirements: ["Must be at least 19 years old", "Cannot be a beneficiary"],
    holographWillAllowed: false,
    minTestatorAge: 19,
    additionalRequirements: ["Wills, Estates and Succession Act applies"],
  },
  ALBERTA: {
    minWitnessAge: 18,
    executorRequirements: ["Must be at least 18 years old"],
    witnessRequirements: ["Must be at least 18 years old", "Cannot be a beneficiary"],
    holographWillAllowed: true,
    minTestatorAge: 18,
    additionalRequirements: ["Wills and Succession Act applies"],
  },
  MANITOBA: {
    minWitnessAge: 18,
    executorRequirements: ["Must be at least 18 years old"],
    witnessRequirements: ["Must be at least 18 years old"],
    holographWillAllowed: true,
    minTestatorAge: 18,
    additionalRequirements: ["The Wills Act applies"],
  },
  SASKATCHEWAN: {
    minWitnessAge: 18,
    executorRequirements: ["Must be at least 18 years old"],
    witnessRequirements: ["Must be at least 18 years old"],
    holographWillAllowed: true,
    minTestatorAge: 18,
    additionalRequirements: ["The Wills Act, 1996 applies"],
  },
  NOVA_SCOTIA: {
    minWitnessAge: 19,
    executorRequirements: ["Must be at least 19 years old"],
    witnessRequirements: ["Must be at least 19 years old"],
    holographWillAllowed: false,
    minTestatorAge: 19,
    additionalRequirements: ["Wills Act applies"],
  },
  NEW_BRUNSWICK: {
    minWitnessAge: 19,
    executorRequirements: ["Must be at least 19 years old"],
    witnessRequirements: ["Must be at least 19 years old"],
    holographWillAllowed: false,
    minTestatorAge: 19,
    additionalRequirements: ["Wills Act applies"],
  },
  NEWFOUNDLAND: {
    minWitnessAge: 19,
    executorRequirements: ["Must be at least 19 years old"],
    witnessRequirements: ["Must be at least 19 years old"],
    holographWillAllowed: false,
    minTestatorAge: 19,
    additionalRequirements: ["Wills Act applies"],
  },
  PEI: {
    minWitnessAge: 18,
    executorRequirements: ["Must be at least 18 years old"],
    witnessRequirements: ["Must be at least 18 years old"],
    holographWillAllowed: false,
    minTestatorAge: 18,
    additionalRequirements: ["Probate Act applies"],
  },
  NORTHWEST_TERRITORIES: {
    minWitnessAge: 19,
    executorRequirements: ["Must be at least 19 years old"],
    witnessRequirements: ["Must be at least 19 years old"],
    holographWillAllowed: true,
    minTestatorAge: 19,
    additionalRequirements: ["Wills Act applies"],
  },
  NUNAVUT: {
    minWitnessAge: 19,
    executorRequirements: ["Must be at least 19 years old"],
    witnessRequirements: ["Must be at least 19 years old"],
    holographWillAllowed: true,
    minTestatorAge: 19,
    additionalRequirements: ["Wills Act applies"],
  },
  YUKON: {
    minWitnessAge: 19,
    executorRequirements: ["Must be at least 19 years old"],
    witnessRequirements: ["Must be at least 19 years old"],
    holographWillAllowed: true,
    minTestatorAge: 19,
    additionalRequirements: ["Wills Act applies"],
  },
};

export function validateWill(willData: WillData, client?: ClientData): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  const suggestions: string[] = [];

  const provincialReqs = PROVINCIAL_REQUIREMENTS[willData.province];

  // === REQUIRED FIELD VALIDATION ===

  // Client validation
  if (!willData.clientId) {
    errors.push({
      code: "MISSING_CLIENT",
      field: "clientId",
      message: "A client must be selected",
      severity: "error",
    });
  }

  // Capacity confirmation
  if (!willData.capacityConfirmed) {
    errors.push({
      code: "CAPACITY_NOT_CONFIRMED",
      field: "capacityConfirmed",
      message: "Testator capacity must be confirmed before creating a will",
      severity: "error",
    });
  }

  // Testator age check
  if (client?.dateOfBirth) {
    const age = calculateAge(new Date(client.dateOfBirth));
    if (age !== null && age < provincialReqs.minTestatorAge) {
      errors.push({
        code: "TESTATOR_UNDERAGE",
        field: "client.dateOfBirth",
        message: `Testator must be at least ${provincialReqs.minTestatorAge} years old in ${willData.province}`,
        severity: "error",
      });
    }
  }

  // === EXECUTOR VALIDATION ===

  if (willData.executors.length === 0) {
    errors.push({
      code: "NO_EXECUTOR",
      field: "executors",
      message: "At least one executor must be appointed",
      severity: "error",
    });
  } else {
    // Check for primary executor
    const primaryExecutors = willData.executors.filter((e) => e.type === "PRIMARY");
    if (primaryExecutors.length === 0) {
      errors.push({
        code: "NO_PRIMARY_EXECUTOR",
        field: "executors",
        message: "At least one primary executor must be appointed",
        severity: "error",
      });
    }

    // Validate each executor has identification
    willData.executors.forEach((executor, index) => {
      if (executor.isCorporateTrustee) {
        if (!executor.corporateName) {
          errors.push({
            code: "EXECUTOR_MISSING_NAME",
            field: `executors[${index}].corporateName`,
            message: "Corporate trustee name is required",
            severity: "error",
          });
        }
      } else if (!executor.familyMemberId && (!executor.firstName || !executor.lastName)) {
        errors.push({
          code: "EXECUTOR_MISSING_NAME",
          field: `executors[${index}]`,
          message: "Executor name is required",
          severity: "error",
        });
      }
    });

    // Warning for no alternate executor
    const alternateExecutors = willData.executors.filter((e) => e.type === "ALTERNATE");
    if (alternateExecutors.length === 0) {
      warnings.push({
        code: "NO_ALTERNATE_EXECUTOR",
        field: "executors",
        message: "Consider appointing an alternate executor in case the primary executor cannot serve",
        severity: "warning",
      });
    }

    // Warning for multiple co-executors without acting authority specified
    const coExecutors = willData.executors.filter((e) => e.type === "CO_EXECUTOR");
    if (coExecutors.length > 0 && primaryExecutors.length > 0) {
      const primary = primaryExecutors[0];
      if (!primary.canActAlone) {
        warnings.push({
          code: "CO_EXECUTOR_DEADLOCK_RISK",
          field: "executors",
          message: "Consider allowing one executor to act alone to avoid deadlock situations",
          severity: "warning",
        });
      }
    }
  }

  // === BENEFICIARY VALIDATION ===

  // Check for at least one beneficiary
  if (willData.beneficiaries.length === 0 && willData.residuaryShares.length === 0) {
    errors.push({
      code: "NO_BENEFICIARIES",
      field: "beneficiaries",
      message: "At least one beneficiary must be named",
      severity: "error",
    });
  }

  // Validate beneficiary identification
  willData.beneficiaries.forEach((beneficiary, index) => {
    if (beneficiary.isOrganization) {
      if (!beneficiary.organizationName) {
        errors.push({
          code: "BENEFICIARY_MISSING_NAME",
          field: `beneficiaries[${index}].organizationName`,
          message: "Organization name is required",
          severity: "error",
        });
      }
      // Charitable beneficiary should have charity number
      if (!beneficiary.charityNumber) {
        warnings.push({
          code: "CHARITY_MISSING_NUMBER",
          field: `beneficiaries[${index}].charityNumber`,
          message: "Consider adding the charity registration number for tax purposes",
          severity: "warning",
        });
      }
    } else if (!beneficiary.familyMemberId && (!beneficiary.firstName || !beneficiary.lastName)) {
      errors.push({
        code: "BENEFICIARY_MISSING_NAME",
        field: `beneficiaries[${index}]`,
        message: "Beneficiary name is required",
        severity: "error",
      });
    }
  });

  // === RESIDUARY ESTATE VALIDATION ===

  if (willData.residuaryShares.length > 0) {
    const totalPercentage = willData.residuaryShares.reduce((sum, s) => sum + s.percentage, 0);

    if (Math.abs(totalPercentage - 100) > 0.01) {
      errors.push({
        code: "RESIDUARY_NOT_100",
        field: "residuaryShares",
        message: `Residuary shares must total 100% (currently ${totalPercentage}%)`,
        severity: "error",
      });
    }

    // Check that all residuary beneficiaries exist
    willData.residuaryShares.forEach((share, index) => {
      const beneficiary = willData.beneficiaries.find((b) => b.tempId === share.beneficiaryTempId);
      if (!beneficiary) {
        errors.push({
          code: "INVALID_RESIDUARY_BENEFICIARY",
          field: `residuaryShares[${index}].beneficiaryTempId`,
          message: "Residuary share references an invalid beneficiary",
          severity: "error",
        });
      }
    });
  } else {
    // No residuary shares - check if there are residuary beneficiaries
    const residuaryBeneficiaries = willData.beneficiaries.filter((b) => b.type === "RESIDUARY");
    if (residuaryBeneficiaries.length === 0) {
      warnings.push({
        code: "NO_RESIDUARY_DISTRIBUTION",
        field: "residuaryShares",
        message: "No residuary estate distribution specified. Consider adding residuary beneficiaries.",
        severity: "warning",
      });
    }
  }

  // === GIFT VALIDATION ===

  willData.gifts.forEach((gift, index) => {
    // Check beneficiary exists
    const beneficiary = willData.beneficiaries.find((b) => b.tempId === gift.beneficiaryTempId);
    if (!beneficiary) {
      errors.push({
        code: "INVALID_GIFT_BENEFICIARY",
        field: `gifts[${index}].beneficiaryTempId`,
        message: "Gift references an invalid beneficiary",
        severity: "error",
      });
    }

    // Cash gifts should have amount
    if (gift.type === "SPECIFIC_CASH" && (!gift.cashAmount || gift.cashAmount <= 0)) {
      errors.push({
        code: "GIFT_MISSING_AMOUNT",
        field: `gifts[${index}].cashAmount`,
        message: "Cash gift must have a positive amount",
        severity: "error",
      });
    }

    // Other gifts should have description
    if (gift.type !== "SPECIFIC_CASH" && !gift.description && !gift.assetId) {
      errors.push({
        code: "GIFT_MISSING_DESCRIPTION",
        field: `gifts[${index}].description`,
        message: "Gift must have a description or reference an asset",
        severity: "error",
      });
    }
  });

  // === GUARDIAN VALIDATION ===

  if (willData.guardians.length > 0) {
    // Check for primary guardian
    const primaryGuardians = willData.guardians.filter((g) => g.type === "PRIMARY");
    if (primaryGuardians.length === 0) {
      errors.push({
        code: "NO_PRIMARY_GUARDIAN",
        field: "guardians",
        message: "At least one primary guardian should be appointed if guardians are specified",
        severity: "error",
      });
    }

    // Validate guardian names
    willData.guardians.forEach((guardian, index) => {
      if (!guardian.familyMemberId && (!guardian.firstName || !guardian.lastName)) {
        errors.push({
          code: "GUARDIAN_MISSING_NAME",
          field: `guardians[${index}]`,
          message: "Guardian name is required",
          severity: "error",
        });
      }
    });
  }

  // Check if client has minor children but no guardians
  if (client?.familyMembers) {
    const minorChildren = client.familyMembers.filter((m) => {
      if (m.isDeceased) return false;
      if (m.relationship !== "CHILD" && m.relationship !== "STEPCHILD") return false;
      if (!m.dateOfBirth) return true; // Assume minor if no DOB
      const age = calculateAge(new Date(m.dateOfBirth));
      return age !== null && age < 18;
    });

    if (minorChildren.length > 0 && willData.guardians.length === 0) {
      warnings.push({
        code: "MINOR_CHILDREN_NO_GUARDIAN",
        field: "guardians",
        message: `Client has ${minorChildren.length} minor child${minorChildren.length > 1 ? "ren" : ""} but no guardian has been appointed`,
        severity: "warning",
      });
    }
  }

  // === TRUST VALIDATION ===

  willData.trusts.forEach((trust, index) => {
    if (!trust.name) {
      errors.push({
        code: "TRUST_MISSING_NAME",
        field: `trusts[${index}].name`,
        message: "Trust name is required",
        severity: "error",
      });
    }

    if (!trust.beneficiaryNames) {
      errors.push({
        code: "TRUST_MISSING_BENEFICIARY",
        field: `trusts[${index}].beneficiaryNames`,
        message: "Trust must specify beneficiaries",
        severity: "error",
      });
    }

    // Age validation for distribution age
    if (trust.distributionAge && (trust.distributionAge < 18 || trust.distributionAge > 65)) {
      warnings.push({
        code: "UNUSUAL_DISTRIBUTION_AGE",
        field: `trusts[${index}].distributionAge`,
        message: `Distribution age of ${trust.distributionAge} is unusual. Consider reviewing.`,
        severity: "warning",
      });
    }
  });

  // === SURVIVORSHIP VALIDATION ===

  if (willData.commonDisasterDays < 0 || willData.commonDisasterDays > 180) {
    warnings.push({
      code: "UNUSUAL_SURVIVORSHIP_PERIOD",
      field: "commonDisasterDays",
      message: "Survivorship period is unusual. Standard is 30 days.",
      severity: "warning",
    });
  }

  // === PROVINCIAL COMPLIANCE CHECKS ===

  // Add provincial-specific suggestions
  if (willData.province === "QUEBEC") {
    suggestions.push("Consider having the will executed as a notarial will for easier probate in Quebec.");
    suggestions.push("Note: The executor is called 'liquidator' in Quebec.");
  }

  if (willData.province === "ONTARIO") {
    suggestions.push("Note: The executor is called 'Estate Trustee' in Ontario.");
  }

  // === SUGGESTIONS ===

  // Digital assets
  if (!willData.digitalAssetsClause) {
    suggestions.push("Consider adding a digital assets clause to address online accounts, cryptocurrency, and digital property.");
  }

  // No contest clause considerations
  if (!willData.noContestClause && willData.beneficiaries.length > 1) {
    suggestions.push("Consider whether a no-contest clause would be appropriate to discourage will challenges.");
  }

  // Mirror will suggestion for married couples
  if (client?.maritalStatus === "MARRIED" && willData.type !== "MIRROR") {
    suggestions.push("For married couples, consider creating mirror wills to ensure coordinated estate planning.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    suggestions,
  };
}

// Helper function to calculate age
function calculateAge(birthDate: Date): number | null {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age >= 0 ? age : null;
}

// Export provincial requirements for use in UI
export function getProvincialRequirements(province: Province) {
  return PROVINCIAL_REQUIREMENTS[province];
}

// Quick validation for UI (just errors, no warnings)
export function quickValidate(willData: WillData): string[] {
  const result = validateWill(willData);
  return result.errors.map((e) => e.message);
}
