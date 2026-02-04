// Province type (Canadian provinces/territories)
export type Province =
  | "ONTARIO"
  | "QUEBEC"
  | "BRITISH_COLUMBIA"
  | "ALBERTA"
  | "MANITOBA"
  | "SASKATCHEWAN"
  | "NOVA_SCOTIA"
  | "NEW_BRUNSWICK"
  | "NEWFOUNDLAND"
  | "PEI"
  | "NORTHWEST_TERRITORIES"
  | "NUNAVUT"
  | "YUKON";

export const PROVINCES: Province[] = [
  "ONTARIO",
  "QUEBEC",
  "BRITISH_COLUMBIA",
  "ALBERTA",
  "MANITOBA",
  "SASKATCHEWAN",
  "NOVA_SCOTIA",
  "NEW_BRUNSWICK",
  "NEWFOUNDLAND",
  "PEI",
  "NORTHWEST_TERRITORIES",
  "NUNAVUT",
  "YUKON",
];

export const PROVINCE_NAMES: Record<Province, string> = {
  ONTARIO: "Ontario",
  QUEBEC: "Quebec",
  BRITISH_COLUMBIA: "British Columbia",
  ALBERTA: "Alberta",
  MANITOBA: "Manitoba",
  SASKATCHEWAN: "Saskatchewan",
  NOVA_SCOTIA: "Nova Scotia",
  NEW_BRUNSWICK: "New Brunswick",
  NEWFOUNDLAND: "Newfoundland and Labrador",
  PEI: "Prince Edward Island",
  NORTHWEST_TERRITORIES: "Northwest Territories",
  NUNAVUT: "Nunavut",
  YUKON: "Yukon",
};

export function getExecutorTerm(province: string): string {
  switch (province) {
    case "ONTARIO":
      return "Estate Trustee";
    case "QUEBEC":
      return "Liquidator";
    default:
      return "Executor";
  }
}

export const MARITAL_STATUS = {
  SINGLE: "Single",
  MARRIED: "Married",
  COMMON_LAW: "Common Law",
  DIVORCED: "Divorced",
  WIDOWED: "Widowed",
  SEPARATED: "Separated",
} as const;

export const WILL_STATUS = {
  DRAFT: "Draft",
  REVIEW: "Review",
  FINAL: "Final",
  SIGNED: "Signed",
  REVOKED: "Revoked",
} as const;

export const WILL_TYPES = {
  STANDARD: "Standard Will",
  MIRROR: "Mirror Will",
  CODICIL: "Codicil",
} as const;

export const EXECUTOR_TYPES = {
  PRIMARY: "Primary",
  ALTERNATE: "Alternate",
  CO_EXECUTOR: "Co-Executor",
} as const;

export const GIFT_TYPES = {
  SPECIFIC_ASSET: "Specific Asset",
  SPECIFIC_CASH: "Cash Gift",
  PERCENTAGE_RESIDUE: "Percentage of Residue",
  ENTIRE_RESIDUE: "Entire Residue",
} as const;
