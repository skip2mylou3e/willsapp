/**
 * Clause Variable Substitution Engine
 *
 * Handles template variable replacement in clause content.
 * Supports multiple variable formats: {{variable}}, [VARIABLE], and ${variable}
 */

export interface VariableDefinition {
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'beneficiaryRef' | 'boolean';
  description: string;
  defaultValue?: string;
  options?: string[];
  isRequired?: boolean;
  order?: number;
}

export interface SubstitutionContext {
  // Testator information
  testatorName?: string;
  testatorAliases?: string;
  testatorCity?: string;
  testatorCityType?: string;
  testatorProvince?: string;
  testatorAddress?: string;
  testatorMaritalStatus?: string;
  testatorSpouseName?: string;

  // Executor information
  primaryExecutor?: string;
  alternateExecutor?: string;
  executor1Name?: string;
  executor2Name?: string;
  corporateTrusteeName?: string;

  // Guardian information
  guardianName?: string;
  alternateGuardianName?: string;
  propertyGuardianName?: string;

  // Beneficiary information
  beneficiaryName?: string;
  alternateBeneficiaryName?: string;
  spouseName?: string;
  spouseRelationship?: string;
  residuaryBeneficiaries?: string;
  remainderBeneficiaries?: string;

  // Gift details
  giftDescription?: string;
  itemDescription?: string;
  propertyAddress?: string;
  legalDescription?: string;
  mortgageProvision?: string;
  amountWords?: string;
  amountNumeric?: number | string;
  percentage?: number | string;
  charityName?: string;
  charityNumber?: string;
  condition?: string;
  failureProvision?: string;

  // Trust details
  distributionAge?: number | string;
  firstAge?: number | string;
  secondAge?: number | string;
  finalAge?: number | string;
  trustBeneficiaryName?: string;

  // Funeral/wishes
  burialLocation?: string;
  funeralType?: string;
  funeralLocation?: string;
  ashesDisposition?: string;
  registryName?: string;
  bodyDisposition?: string;
  institutionName?: string;

  // Pet provisions
  petCaretaker?: string;

  // Administrative
  provincialAct?: string;
  survivorshipDays?: number | string;
  priorWillDate?: string;
  socialMediaDisposition?: string;
  upbringingWishes?: string;
  ultimateBeneficiary?: string;
  alternateDisposition?: string;
  distributionList?: string;
  predeceasedProvision?: string;

  // Pronoun handling
  pronounSubject?: string;
  pronounObject?: string;
  pronounPossessive?: string;
  pronounReflexive?: string;

  // Custom variables (for any additional fields)
  [key: string]: string | number | boolean | undefined;
}

// Map common variable patterns to context keys
const VARIABLE_MAPPINGS: Record<string, keyof SubstitutionContext> = {
  // Testator mappings
  'TESTATOR_NAME': 'testatorName',
  'testatorName': 'testatorName',
  'ALIASES': 'testatorAliases',
  'CITY': 'testatorCity',
  'CITY_TYPE': 'testatorCityType',
  'PROVINCE': 'testatorProvince',
  'ADDRESS': 'testatorAddress',
  'MARITAL_STATUS_DECLARATION': 'testatorMaritalStatus',

  // Executor mappings
  'EXECUTOR_NAME': 'primaryExecutor',
  'primaryExecutor': 'primaryExecutor',
  'ALTERNATE_EXECUTOR_NAME': 'alternateExecutor',
  'alternateExecutor': 'alternateExecutor',
  'EXECUTOR_1_NAME': 'executor1Name',
  'EXECUTOR_2_NAME': 'executor2Name',
  'TRUST_COMPANY_NAME': 'corporateTrusteeName',
  'ALTERNATE_TRUST_COMPANY': 'alternateExecutor',

  // Guardian mappings
  'GUARDIAN_NAME': 'guardianName',
  'guardianName': 'guardianName',
  'ALTERNATE_GUARDIAN_NAME': 'alternateGuardianName',
  'PROPERTY_GUARDIAN_NAME': 'propertyGuardianName',
  'ALTERNATE_PROPERTY_GUARDIAN': 'alternateGuardianName',
  'UPBRINGING_WISHES': 'upbringingWishes',

  // Beneficiary mappings
  'BENEFICIARY_NAME': 'beneficiaryName',
  'beneficiaryName': 'beneficiaryName',
  'ALTERNATE_BENEFICIARY_NAME': 'alternateBeneficiaryName',
  'SPOUSE_NAME': 'spouseName',
  'spouseName': 'spouseName',
  'SPOUSE_RELATIONSHIP': 'spouseRelationship',
  'residuaryBeneficiaries': 'residuaryBeneficiaries',
  'REMAINDER_BENEFICIARIES': 'remainderBeneficiaries',
  'ULTIMATE_BENEFICIARY': 'ultimateBeneficiary',
  'ALTERNATE_DISPOSITION': 'alternateDisposition',
  'BENEFICIARY_NAMES': 'residuaryBeneficiaries',

  // Gift mappings
  'GIFT_DESCRIPTION': 'giftDescription',
  'ITEM_DESCRIPTION': 'itemDescription',
  'PROPERTY_ADDRESS': 'propertyAddress',
  'LEGAL_DESCRIPTION': 'legalDescription',
  'MORTGAGE_PROVISION': 'mortgageProvision',
  'AMOUNT_WORDS': 'amountWords',
  'AMOUNT_NUMERIC': 'amountNumeric',
  'AMOUNT': 'amountWords',
  'PERCENTAGE': 'percentage',
  'CHARITY_NAME': 'charityName',
  'CHARITY_NUMBER': 'charityNumber',
  'CONDITION': 'condition',
  'FAILURE_PROVISION': 'failureProvision',
  'ASSET_DESCRIPTION': 'itemDescription',
  'DISTRIBUTION_LIST': 'distributionList',
  'PREDECEASED_PROVISION': 'predeceasedProvision',

  // Trust mappings
  'DISTRIBUTION_AGE': 'distributionAge',
  'FIRST_AGE': 'firstAge',
  'SECOND_AGE': 'secondAge',
  'FINAL_AGE': 'finalAge',
  'AGE': 'distributionAge',

  // Funeral mappings
  'BURIAL_LOCATION': 'burialLocation',
  'FUNERAL_TYPE': 'funeralType',
  'FUNERAL_LOCATION': 'funeralLocation',
  'ASHES_DISPOSITION': 'ashesDisposition',
  'REGISTRY_NAME': 'registryName',
  'BODY_DISPOSITION': 'bodyDisposition',
  'INSTITUTION_NAME': 'institutionName',
  'CEMETERY_NAME': 'burialLocation',
  'LOCATION': 'funeralLocation',
  'DISPOSITION_WISHES': 'ashesDisposition',

  // Pet mappings
  'PET_CARETAKER': 'petCaretaker',

  // Administrative mappings
  'PROVINCIAL_ACT': 'provincialAct',
  'SURVIVORSHIP_DAYS': 'survivorshipDays',
  'PRIOR_WILL_DATE': 'priorWillDate',
  'SOCIAL_MEDIA_DISPOSITION': 'socialMediaDisposition',

  // Pronoun mappings
  'PRONOUN_SUBJECT': 'pronounSubject',
  'PRONOUN_OBJECT': 'pronounObject',
  'PRONOUN_POSSESSIVE': 'pronounPossessive',
  'his/her': 'pronounPossessive',
  'he/she': 'pronounSubject',
  'him/her': 'pronounObject',
};

/**
 * Extract all variable names from a clause template
 */
export function extractVariables(template: string): string[] {
  const variables: Set<string> = new Set();

  // Match {{variable}} format
  const doubleBraceMatches = template.match(/\{\{([^}]+)\}\}/g);
  if (doubleBraceMatches) {
    doubleBraceMatches.forEach(match => {
      variables.add(match.replace(/\{\{|\}\}/g, '').trim());
    });
  }

  // Match [VARIABLE] format
  const bracketMatches = template.match(/\[([A-Z_]+)\]/g);
  if (bracketMatches) {
    bracketMatches.forEach(match => {
      variables.add(match.replace(/\[|\]/g, '').trim());
    });
  }

  // Match ${variable} format
  const dollarMatches = template.match(/\$\{([^}]+)\}/g);
  if (dollarMatches) {
    dollarMatches.forEach(match => {
      variables.add(match.replace(/\$\{|\}/g, '').trim());
    });
  }

  return Array.from(variables);
}

/**
 * Parse variable definitions from JSON string
 */
export function parseVariableDefinitions(variablesJson: string | null): VariableDefinition[] {
  if (!variablesJson) return [];

  try {
    const parsed = JSON.parse(variablesJson);
    if (Array.isArray(parsed)) {
      return parsed.map((v: any, index: number) => ({
        name: v.name || v,
        type: v.type || 'text',
        description: v.description || '',
        defaultValue: v.defaultValue,
        options: v.options,
        isRequired: v.isRequired !== false,
        order: v.order ?? index,
      }));
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * Get the context value for a variable name
 */
function getContextValue(variableName: string, context: SubstitutionContext): string | undefined {
  // Try direct mapping first
  const mappedKey = VARIABLE_MAPPINGS[variableName];
  if (mappedKey && context[mappedKey] !== undefined) {
    const value = context[mappedKey];
    return value !== undefined ? String(value) : undefined;
  }

  // Try camelCase version of the variable
  const camelCase = variableName.toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  if (context[camelCase] !== undefined) {
    return String(context[camelCase]);
  }

  // Try exact match in context
  if (context[variableName] !== undefined) {
    return String(context[variableName]);
  }

  return undefined;
}

/**
 * Substitute variables in a clause template
 */
export function substituteVariables(
  template: string,
  context: SubstitutionContext,
  options: {
    preserveUnmatched?: boolean;
    placeholder?: string;
  } = {}
): string {
  const { preserveUnmatched = false, placeholder = '________' } = options;
  let result = template;

  // Replace {{variable}} format
  result = result.replace(/\{\{([^}]+)\}\}/g, (match, varName) => {
    const value = getContextValue(varName.trim(), context);
    if (value !== undefined) return value;
    return preserveUnmatched ? match : placeholder;
  });

  // Replace [VARIABLE] format
  result = result.replace(/\[([A-Z_]+)\]/g, (match, varName) => {
    const value = getContextValue(varName.trim(), context);
    if (value !== undefined) return value;
    return preserveUnmatched ? match : placeholder;
  });

  // Replace ${variable} format
  result = result.replace(/\$\{([^}]+)\}/g, (match, varName) => {
    const value = getContextValue(varName.trim(), context);
    if (value !== undefined) return value;
    return preserveUnmatched ? match : placeholder;
  });

  return result;
}

/**
 * Validate that all required variables have values
 */
export function validateVariables(
  template: string,
  context: SubstitutionContext,
  variableDefinitions?: VariableDefinition[]
): { isValid: boolean; missingVariables: string[] } {
  const variables = extractVariables(template);
  const missingVariables: string[] = [];

  for (const varName of variables) {
    const value = getContextValue(varName, context);

    // Check if variable is required
    const definition = variableDefinitions?.find(d => d.name === varName);
    const isRequired = definition?.isRequired !== false;

    if (isRequired && (value === undefined || value === '')) {
      missingVariables.push(varName);
    }
  }

  return {
    isValid: missingVariables.length === 0,
    missingVariables,
  };
}

/**
 * Get pronoun set based on gender preference
 */
export function getPronounSet(gender: 'male' | 'female' | 'neutral'): {
  subject: string;
  object: string;
  possessive: string;
  reflexive: string;
} {
  switch (gender) {
    case 'male':
      return { subject: 'he', object: 'him', possessive: 'his', reflexive: 'himself' };
    case 'female':
      return { subject: 'she', object: 'her', possessive: 'her', reflexive: 'herself' };
    case 'neutral':
    default:
      return { subject: 'they', object: 'them', possessive: 'their', reflexive: 'themselves' };
  }
}

/**
 * Format currency amount as words
 */
export function formatAmountAsWords(amount: number): string {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convert(n: number): string {
    if (n === 0) return 'Zero';
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : '');
    if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' and ' + convert(n % 100) : '');
    if (n < 1000000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '');
    if (n < 1000000000) return convert(Math.floor(n / 1000000)) + ' Million' + (n % 1000000 ? ' ' + convert(n % 1000000) : '');
    return convert(Math.floor(n / 1000000000)) + ' Billion' + (n % 1000000000 ? ' ' + convert(n % 1000000000) : '');
  }

  return convert(Math.floor(amount));
}

/**
 * Format a date for legal documents
 */
export function formatLegalDate(date: Date): string {
  const day = date.getDate();
  const month = date.toLocaleString('en-CA', { month: 'long' });
  const year = date.getFullYear();

  // Add ordinal suffix
  const suffix = ['th', 'st', 'nd', 'rd'][(day % 10 > 3 || Math.floor(day / 10) === 1) ? 0 : day % 10];

  return `${day}${suffix} day of ${month}, ${year}`;
}

/**
 * Build substitution context from will data
 */
export function buildContextFromWillData(willData: any): SubstitutionContext {
  const context: SubstitutionContext = {};

  // Client/Testator info
  if (willData.client) {
    const client = willData.client;
    context.testatorName = [client.firstName, client.middleName, client.lastName].filter(Boolean).join(' ');
    context.testatorAliases = client.aliases || client.preferredName;
    context.testatorCity = client.city;
    context.testatorCityType = 'City';
    context.testatorProvince = client.province || 'Ontario';
    context.testatorAddress = client.address;
    context.testatorMaritalStatus = client.maritalStatus;
    context.testatorSpouseName = client.spouseName;
    context.spouseName = client.spouseName;

    // Determine pronouns based on client data (default to neutral if unknown)
    const pronounSet = getPronounSet('neutral');
    context.pronounSubject = pronounSet.subject;
    context.pronounObject = pronounSet.object;
    context.pronounPossessive = pronounSet.possessive;
    context.pronounReflexive = pronounSet.reflexive;
  }

  // Executor info
  if (willData.executors && willData.executors.length > 0) {
    const primary = willData.executors.find((e: any) => e.type === 'PRIMARY');
    const alternate = willData.executors.find((e: any) => e.type === 'ALTERNATE');

    if (primary) {
      context.primaryExecutor = primary.familyMember
        ? `${primary.familyMember.firstName} ${primary.familyMember.lastName}`
        : `${primary.firstName} ${primary.lastName}`;
    }

    if (alternate) {
      context.alternateExecutor = alternate.familyMember
        ? `${alternate.familyMember.firstName} ${alternate.familyMember.lastName}`
        : `${alternate.firstName} ${alternate.lastName}`;
    }
  }

  // Guardian info
  if (willData.guardians && willData.guardians.length > 0) {
    const primary = willData.guardians.find((g: any) => g.type === 'PRIMARY');
    const alternate = willData.guardians.find((g: any) => g.type === 'ALTERNATE');

    if (primary) {
      context.guardianName = primary.familyMember
        ? `${primary.familyMember.firstName} ${primary.familyMember.lastName}`
        : `${primary.firstName} ${primary.lastName}`;
    }

    if (alternate) {
      context.alternateGuardianName = alternate.familyMember
        ? `${alternate.familyMember.firstName} ${alternate.familyMember.lastName}`
        : `${alternate.firstName} ${alternate.lastName}`;
    }
  }

  // Survivorship days
  context.survivorshipDays = willData.commonDisasterDays || 30;

  // Province-specific
  if (willData.province === 'ONTARIO') {
    context.provincialAct = 'Trustee Act of Ontario';
  } else if (willData.province === 'BRITISH_COLUMBIA') {
    context.provincialAct = 'Trustee Act of British Columbia';
  } else if (willData.province === 'QUEBEC') {
    context.provincialAct = 'Civil Code of Quebec';
  }

  return context;
}

export default {
  extractVariables,
  parseVariableDefinitions,
  substituteVariables,
  validateVariables,
  getPronounSet,
  formatAmountAsWords,
  formatLegalDate,
  buildContextFromWillData,
};
