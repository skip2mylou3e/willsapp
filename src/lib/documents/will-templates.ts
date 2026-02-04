import type { Province } from "@/types";
import { PROVINCE_NAMES, getExecutorTerm } from "@/types";
import { formatCurrency } from "@/lib/utils";

// Types for will generation
export interface WillGenerationData {
  // Testator info
  testator: {
    fullName: string;
    address: string;
    city: string;
    province: Province;
    postalCode?: string;
    occupation?: string;
    maritalStatus: string;
    spouseName?: string;
    aliases?: string;
  };

  // Will settings
  willDate?: Date;
  commonDisasterDays: number;
  revokesPriorWills: boolean;

  // Executors
  executors: {
    name: string;
    address?: string;
    city?: string;
    province?: string;
    type: "PRIMARY" | "ALTERNATE" | "CO_EXECUTOR";
    isCorporate: boolean;
    canActAlone: boolean;
    canDelegate: boolean;
    powers: ExecutorPowers;
    compensation: {
      type: "STANDARD_TARIFF" | "PERCENTAGE" | "WAIVED";
      percentage?: number;
    };
  }[];

  // Guardians
  guardians: {
    name: string;
    address?: string;
    type: "PRIMARY" | "ALTERNATE";
    guardianFor: string;
    wishes?: {
      religion?: string;
      education?: string;
      location?: string;
      other?: string;
    };
  }[];

  // Specific gifts
  specificGifts: {
    beneficiaryName: string;
    beneficiaryRelationship?: string;
    giftType: "CASH" | "REAL_PROPERTY" | "PERSONAL_PROPERTY" | "SPECIFIC_ASSET" | "CHARITABLE";
    description: string;
    amount?: number;
    propertyAddress?: string;
    conditions?: string;
    alternateDisposition?: string;
    charityNumber?: string;
  }[];

  // Residuary estate
  residuaryBeneficiaries: {
    name: string;
    relationship?: string;
    percentage: number;
    distributionMethod: "PER_STIRPES" | "PER_CAPITA";
    alternateDisposition?: string;
  }[];

  // Trusts
  trusts: {
    name: string;
    type: string;
    beneficiaries: string;
    trusteeName?: string;
    distributionAge?: number;
    staggeredDistribution?: string;
    isHensonTrust: boolean;
    incomeDistribution: "MANDATORY" | "DISCRETIONARY";
    capitalEncroachment: string;
    remainderBeneficiaries?: string;
  }[];

  // Special provisions
  specialProvisions: {
    digitalAssets?: string;
    noContestClause: boolean;
    petProvisions?: string;
    petCaretaker?: string;
    petCareFund?: number;
    businessSuccession?: string;
    customClauses?: string[];
  };

  // Funeral
  funeral: {
    preference?: "BURIAL" | "CREMATION" | "DONATION";
    location?: string;
    organDonation: boolean;
    memorialWishes?: string;
    instructions?: string;
  };
}

interface ExecutorPowers {
  sell: boolean;
  invest: boolean;
  borrow: boolean;
  carryOnBusiness: boolean;
  makeTaxElections: boolean;
  distributeInKind: boolean;
  employAgents: boolean;
  digitalAssetAccess: boolean;
}

// Main template generator
export function generateWillDocument(data: WillGenerationData): string {
  const sections: string[] = [];
  const executorTerm = getExecutorTerm(data.testator.province);
  const executorTermLower = executorTerm.toLowerCase();
  const provinceName = PROVINCE_NAMES[data.testator.province] || data.testator.province;

  // Track article numbers
  let articleNum = 1;

  // ===== TITLE =====
  sections.push(generateTitle(data.testator));

  // ===== PREAMBLE =====
  sections.push(generatePreamble(data.testator, provinceName));

  // ===== ARTICLE I: DECLARATIONS =====
  sections.push(`\nARTICLE ${toRoman(articleNum++)}: DECLARATIONS\n`);
  sections.push(generateDeclarations(data, provinceName));

  // ===== ARTICLE II: REVOCATION =====
  if (data.revokesPriorWills) {
    sections.push(`\nARTICLE ${toRoman(articleNum++)}: REVOCATION\n`);
    sections.push(generateRevocationClause());
  }

  // ===== ARTICLE III: EXECUTOR APPOINTMENT =====
  sections.push(`\nARTICLE ${toRoman(articleNum++)}: APPOINTMENT OF ${executorTerm.toUpperCase()}\n`);
  sections.push(generateExecutorClauses(data.executors, executorTerm, executorTermLower, data.testator.province));

  // ===== ARTICLE IV: DEBTS AND EXPENSES =====
  sections.push(`\nARTICLE ${toRoman(articleNum++)}: PAYMENT OF DEBTS AND EXPENSES\n`);
  sections.push(generateDebtsClause(executorTermLower));

  // ===== ARTICLE V: SPECIFIC GIFTS =====
  if (data.specificGifts.length > 0) {
    sections.push(`\nARTICLE ${toRoman(articleNum++)}: SPECIFIC GIFTS AND BEQUESTS\n`);
    sections.push(generateSpecificGifts(data.specificGifts, data.commonDisasterDays));
  }

  // ===== ARTICLE VI: RESIDUARY ESTATE =====
  sections.push(`\nARTICLE ${toRoman(articleNum++)}: RESIDUARY ESTATE\n`);
  sections.push(generateResiduaryClause(data.residuaryBeneficiaries, data.commonDisasterDays));

  // ===== ARTICLE VII: TRUSTS =====
  if (data.trusts.length > 0) {
    sections.push(`\nARTICLE ${toRoman(articleNum++)}: TRUST PROVISIONS\n`);
    sections.push(generateTrustClauses(data.trusts, executorTermLower));
  }

  // ===== ARTICLE VIII: GUARDIANSHIP =====
  if (data.guardians.length > 0) {
    sections.push(`\nARTICLE ${toRoman(articleNum++)}: GUARDIAN APPOINTMENTS\n`);
    sections.push(generateGuardianClauses(data.guardians));
  }

  // ===== ARTICLE IX: SURVIVORSHIP =====
  sections.push(`\nARTICLE ${toRoman(articleNum++)}: SURVIVORSHIP AND COMMON DISASTER\n`);
  sections.push(generateSurvivorshipClause(data.commonDisasterDays));

  // ===== ARTICLE X: SPECIAL PROVISIONS =====
  const specialProvisions = generateSpecialProvisions(data.specialProvisions, executorTermLower);
  if (specialProvisions) {
    sections.push(`\nARTICLE ${toRoman(articleNum++)}: SPECIAL PROVISIONS\n`);
    sections.push(specialProvisions);
  }

  // ===== ARTICLE XI: FUNERAL WISHES =====
  if (data.funeral.preference || data.funeral.organDonation || data.funeral.instructions) {
    sections.push(`\nARTICLE ${toRoman(articleNum++)}: FUNERAL AND BURIAL WISHES\n`);
    sections.push(generateFuneralClauses(data.funeral));
  }

  // ===== ARTICLE XII: GENERAL PROVISIONS =====
  sections.push(`\nARTICLE ${toRoman(articleNum++)}: GENERAL PROVISIONS\n`);
  sections.push(generateGeneralProvisions(data.testator.province, executorTermLower));

  // ===== TESTIMONIUM =====
  sections.push(generateTestimonium(data.testator, provinceName));

  // ===== ATTESTATION =====
  sections.push(generateAttestationClause(data.testator.province, data.testator.fullName));

  return sections.join("\n");
}

// ===== SECTION GENERATORS =====

function generateTitle(testator: WillGenerationData["testator"]): string {
  return `
================================================================================
                          LAST WILL AND TESTAMENT
                                    OF
                    ${testator.fullName.toUpperCase()}
================================================================================
`;
}

function generatePreamble(testator: WillGenerationData["testator"], provinceName: string): string {
  let preamble = `I, ${testator.fullName.toUpperCase()}`;

  if (testator.aliases) {
    preamble += `, also known as ${testator.aliases}`;
  }

  preamble += `, of ${testator.address}, in the City of ${testator.city}, in the Province of ${provinceName}, Canada`;

  if (testator.occupation) {
    preamble += `, ${testator.occupation}`;
  }

  preamble += `, being of sound and disposing mind and memory and understanding the nature and consequences of this act, do hereby make, publish and declare this instrument to be my Last Will and Testament, and I hereby expressly revoke all former Wills and Codicils heretofore made by me.`;

  return preamble;
}

function generateDeclarations(data: WillGenerationData, provinceName: string): string {
  const clauses: string[] = [];
  let clauseNum = 1;

  // Domicile declaration
  clauses.push(`${clauseNum++}. DOMICILE: I declare that I am domiciled in the Province of ${provinceName}, Canada, and I intend this Will to be governed by and construed in accordance with the laws of ${provinceName}.`);

  // Marital status
  switch (data.testator.maritalStatus) {
    case "MARRIED":
      clauses.push(`${clauseNum++}. MARITAL STATUS: I declare that I am married to ${data.testator.spouseName || "[SPOUSE NAME]"}.`);
      break;
    case "COMMON_LAW":
      clauses.push(`${clauseNum++}. MARITAL STATUS: I declare that I am living in a common-law relationship with ${data.testator.spouseName || "[PARTNER NAME]"}.`);
      break;
    case "SEPARATED":
      clauses.push(`${clauseNum++}. MARITAL STATUS: I declare that I am legally separated from my spouse, ${data.testator.spouseName || "[SPOUSE NAME]"}.`);
      break;
    case "DIVORCED":
      clauses.push(`${clauseNum++}. MARITAL STATUS: I declare that I am divorced and not presently married.`);
      break;
    case "WIDOWED":
      clauses.push(`${clauseNum++}. MARITAL STATUS: I declare that I am a widow/widower.`);
      break;
    default:
      clauses.push(`${clauseNum++}. MARITAL STATUS: I declare that I am not married.`);
  }

  // Family declaration
  if (data.residuaryBeneficiaries.some(b => b.relationship === "CHILD" || b.relationship === "SON" || b.relationship === "DAUGHTER")) {
    const children = data.residuaryBeneficiaries
      .filter(b => ["CHILD", "SON", "DAUGHTER"].includes(b.relationship || ""))
      .map(b => b.name);
    if (children.length > 0) {
      clauses.push(`${clauseNum++}. FAMILY: I declare that my child${children.length > 1 ? "ren are" : " is"}: ${children.join(", ")}.`);
    }
  }

  return clauses.join("\n\n");
}

function generateRevocationClause(): string {
  return `1. REVOCATION OF PRIOR WILLS: I hereby revoke all Wills and Codicils heretofore made by me. I declare this to be my Last Will and Testament.`;
}

function generateExecutorClauses(
  executors: WillGenerationData["executors"],
  executorTerm: string,
  executorTermLower: string,
  province: Province
): string {
  const clauses: string[] = [];
  let clauseNum = 1;

  const primaryExecutors = executors.filter(e => e.type === "PRIMARY");
  const alternateExecutors = executors.filter(e => e.type === "ALTERNATE");
  const coExecutors = executors.filter(e => e.type === "CO_EXECUTOR");

  // Primary executor appointment
  if (primaryExecutors.length > 0) {
    const names = primaryExecutors.map(e => e.name).join(" and ");
    let clause = `${clauseNum++}. APPOINTMENT: I appoint ${names} `;

    if (primaryExecutors[0].address) {
      clause += `of ${primaryExecutors[0].city || ""}, ${primaryExecutors[0].province || ""} `;
    }

    clause += `to be the ${executorTerm}${primaryExecutors.length > 1 ? "s" : ""} of this my Will`;

    if (primaryExecutors.length === 1 && primaryExecutors[0].canActAlone) {
      clause += `, with full power and authority to act alone without the intervention of any other person`;
    } else if (primaryExecutors.length > 1) {
      clause += `. My ${executorTermLower}s may act by majority decision`;
    }

    clause += ".";
    clauses.push(clause);
  }

  // Co-executors
  if (coExecutors.length > 0) {
    const names = coExecutors.map(e => e.name).join(" and ");
    clauses.push(`${clauseNum++}. CO-${executorTerm.toUpperCase()}: I further appoint ${names} to serve jointly as Co-${executorTerm}${coExecutors.length > 1 ? "s" : ""} with my ${executorTerm} named above.`);
  }

  // Alternate executors
  if (alternateExecutors.length > 0) {
    const names = alternateExecutors.map(e => e.name).join(", and if they are unable or unwilling to act, then ");
    clauses.push(`${clauseNum++}. ALTERNATE ${executorTerm.toUpperCase()}: If the ${executorTerm}${primaryExecutors.length > 1 ? "s" : ""} named above ${primaryExecutors.length > 1 ? "are" : "is"} unable or unwilling to act, or to continue to act, I appoint ${names} as my alternate ${executorTerm}, to serve with all the powers and duties herein conferred upon my ${executorTerm}.`);
  }

  // Executor powers
  const primaryExec = primaryExecutors[0];
  if (primaryExec) {
    const powers = generateExecutorPowersClause(primaryExec.powers, executorTermLower, province);
    clauses.push(`${clauseNum++}. ${executorTerm.toUpperCase()} POWERS: ${powers}`);
  }

  // Delegation
  if (primaryExec?.canDelegate) {
    clauses.push(`${clauseNum++}. DELEGATION: My ${executorTermLower} may delegate any of the administrative duties hereunder to any person, corporation, or institution, and may pay reasonable compensation for such services from my estate.`);
  }

  // Compensation
  if (primaryExec?.compensation) {
    let compClause = `${clauseNum++}. COMPENSATION: `;
    switch (primaryExec.compensation.type) {
      case "WAIVED":
        compClause += `My ${executorTermLower} shall serve without compensation, but shall be entitled to reimbursement for all reasonable out-of-pocket expenses incurred in the administration of my estate.`;
        break;
      case "PERCENTAGE":
        compClause += `My ${executorTermLower} shall be entitled to compensation equal to ${primaryExec.compensation.percentage || 5}% of the value of my estate, in lieu of all other fees or commissions.`;
        break;
      default:
        if (province === "ONTARIO") {
          compClause += `My ${executorTermLower} shall be entitled to such compensation as is permitted under the Trustee Act and the Solicitors Act, or as may otherwise be allowed by a court of competent jurisdiction.`;
        } else {
          compClause += `My ${executorTermLower} shall be entitled to fair and reasonable compensation for services rendered in the administration of my estate.`;
        }
    }
    clauses.push(compClause);
  }

  return clauses.join("\n\n");
}

function generateExecutorPowersClause(powers: ExecutorPowers, executorTermLower: string, province: Province): string {
  const powersList: string[] = [];

  powersList.push(`In addition to all powers conferred by law upon ${executorTermLower}s, and without limiting the generality thereof, I give my ${executorTermLower} the following powers, to be exercised in my ${executorTermLower}'s absolute discretion:`);

  if (powers.sell) {
    powersList.push(`(a) To sell, call in, convert and dispose of any property, whether real or personal, forming part of my estate, at such times and upon such terms as my ${executorTermLower} may determine, without the need for court approval, and to postpone any such sale, calling in, conversion or disposition for so long as my ${executorTermLower} deems advisable;`);
  }

  if (powers.invest) {
    powersList.push(`(b) To invest and reinvest any funds of my estate in any form of investment that my ${executorTermLower} considers advisable, without being limited to investments authorized by law for trustees, including but not limited to securities, mutual funds, real property, and any other investments that a prudent investor might make;`);
  }

  if (powers.borrow) {
    powersList.push(`(c) To borrow money for any purpose connected with the administration of my estate, and to mortgage, pledge, or otherwise encumber any property of my estate as security for such borrowing;`);
  }

  if (powers.carryOnBusiness) {
    powersList.push(`(d) To continue, participate in, or carry on any business in which I may have an interest at the time of my death, for such period and upon such terms as my ${executorTermLower} deems advisable, and to incorporate any such business and to use estate assets for this purpose;`);
  }

  if (powers.makeTaxElections) {
    powersList.push(`(e) To make any elections, determinations, or designations permitted under the Income Tax Act (Canada) or any other taxation statute, and to do all acts and things necessary to minimize the tax payable by my estate and the beneficiaries thereof;`);
  }

  if (powers.distributeInKind) {
    powersList.push(`(f) To make distributions in kind and to allocate assets among beneficiaries at values determined by my ${executorTermLower}, which values shall be binding upon all persons interested in my estate;`);
  }

  if (powers.employAgents) {
    powersList.push(`(g) To employ lawyers, accountants, investment advisors, real estate agents, and other professionals and agents, and to pay their reasonable fees and expenses from my estate;`);
  }

  if (powers.digitalAssetAccess) {
    powersList.push(`(h) To access, manage, distribute, and dispose of my digital assets, including but not limited to email accounts, social media accounts, digital photographs, electronic documents, cryptocurrency, and any other digital property, and I authorize any custodian of such digital assets to provide full access to my ${executorTermLower};`);
  }

  powersList.push(`(i) Generally, to do all other acts and things that my ${executorTermLower} may consider necessary or advisable for the proper administration of my estate, as fully and effectually as I could do if living.`);

  return powersList.join("\n\n");
}

function generateDebtsClause(executorTermLower: string): string {
  return `1. PAYMENT OF DEBTS: I direct my ${executorTermLower} to pay out of the capital of my estate:

(a) All my just debts, including any income taxes payable as a result of my death;

(b) My funeral and burial or cremation expenses;

(c) The expenses of administering my estate, including ${executorTermLower}'s compensation and legal fees;

(d) All estate, inheritance, succession, and other death taxes or duties that may be assessed against my estate or any beneficiary by reason of my death, without apportionment to or recovery from any beneficiary.

My ${executorTermLower} shall have absolute discretion as to the time and manner of payment of these debts and expenses, and may, in my ${executorTermLower}'s discretion, pay, compromise, or contest any claim against my estate.`;
}

function generateSpecificGifts(gifts: WillGenerationData["specificGifts"], survivorshipDays: number): string {
  const clauses: string[] = [];
  let clauseNum = 1;

  clauses.push(`Subject to the payment of my debts and expenses as provided above, I give and bequeath the following specific gifts:`);

  for (const gift of gifts) {
    let clause = `${clauseNum++}. `;

    switch (gift.giftType) {
      case "CASH":
        clause += `CASH BEQUEST TO ${gift.beneficiaryName.toUpperCase()}: I give the sum of ${formatCurrency(gift.amount || 0)} to ${gift.beneficiaryName}`;
        if (gift.beneficiaryRelationship) {
          clause += `, my ${gift.beneficiaryRelationship.toLowerCase()}`;
        }
        break;

      case "REAL_PROPERTY":
        clause += `REAL PROPERTY TO ${gift.beneficiaryName.toUpperCase()}: I give my real property located at ${gift.propertyAddress || gift.description} to ${gift.beneficiaryName}`;
        if (gift.beneficiaryRelationship) {
          clause += `, my ${gift.beneficiaryRelationship.toLowerCase()}`;
        }
        break;

      case "PERSONAL_PROPERTY":
        clause += `PERSONAL PROPERTY TO ${gift.beneficiaryName.toUpperCase()}: I give ${gift.description} to ${gift.beneficiaryName}`;
        if (gift.beneficiaryRelationship) {
          clause += `, my ${gift.beneficiaryRelationship.toLowerCase()}`;
        }
        break;

      case "SPECIFIC_ASSET":
        clause += `SPECIFIC BEQUEST TO ${gift.beneficiaryName.toUpperCase()}: I give ${gift.description} to ${gift.beneficiaryName}`;
        if (gift.beneficiaryRelationship) {
          clause += `, my ${gift.beneficiaryRelationship.toLowerCase()}`;
        }
        break;

      case "CHARITABLE":
        clause += `CHARITABLE GIFT TO ${gift.beneficiaryName.toUpperCase()}: I give ${gift.amount ? formatCurrency(gift.amount) : gift.description} to ${gift.beneficiaryName}`;
        if (gift.charityNumber) {
          clause += ` (Registered Charity Number: ${gift.charityNumber})`;
        }
        break;
    }

    // Add conditions
    if (gift.conditions) {
      clause += `, subject to the following condition: ${gift.conditions}`;
    }

    clause += ".";

    // Add alternate disposition
    if (gift.alternateDisposition) {
      clause += ` If ${gift.beneficiaryName} does not survive me by ${survivorshipDays} days, this gift shall ${gift.alternateDisposition}.`;
    } else {
      clause += ` If ${gift.beneficiaryName} does not survive me by ${survivorshipDays} days, this gift shall fall into and form part of the residue of my estate.`;
    }

    clauses.push(clause);
  }

  return clauses.join("\n\n");
}

function generateResiduaryClause(beneficiaries: WillGenerationData["residuaryBeneficiaries"], survivorshipDays: number): string {
  const clauses: string[] = [];

  clauses.push(`1. RESIDUARY ESTATE: I give, devise, and bequeath all the rest, residue, and remainder of my estate, both real and personal, of whatsoever kind and nature and wheresoever situate, including any property over which I may have a general power of appointment, and any property that may be added to my estate after the execution of this Will, and any gift or bequest under this Will that fails for any reason (hereinafter called my "Residuary Estate"), to the following:`);

  if (beneficiaries.length === 1 && beneficiaries[0].percentage === 100) {
    const ben = beneficiaries[0];
    let clause = `To ${ben.name}`;
    if (ben.relationship) {
      clause += `, my ${ben.relationship.toLowerCase()}`;
    }
    clause += `, absolutely`;

    if (ben.distributionMethod === "PER_STIRPES") {
      clause += `, or if ${ben.name} should predecease me or die within ${survivorshipDays} days of my death, then to ${ben.name}'s issue then living, per stirpes`;
    }

    clause += ".";

    if (ben.alternateDisposition) {
      clause += ` If ${ben.name} and ${ben.name}'s issue all predecease me or fail to survive me by ${survivorshipDays} days, then ${ben.alternateDisposition}.`;
    }

    clauses.push(clause);
  } else {
    clauses.push(`In the following shares and proportions:`);

    for (const ben of beneficiaries) {
      let clause = `(a) ${ben.percentage}% to ${ben.name}`;
      if (ben.relationship) {
        clause += `, my ${ben.relationship.toLowerCase()}`;
      }

      if (ben.distributionMethod === "PER_STIRPES") {
        clause += `, or if ${ben.name} should predecease me or die within ${survivorshipDays} days of my death, then to ${ben.name}'s issue then living, per stirpes`;
      } else {
        clause += `, or if ${ben.name} should predecease me or die within ${survivorshipDays} days of my death, then to be divided among the surviving beneficiaries named herein, per capita`;
      }

      clause += ";";
      clauses.push(clause);
    }
  }

  clauses.push(`\n2. HOTCHPOT: Any advances or gifts made by me during my lifetime to any beneficiary shall not be brought into hotchpot or treated as advancements against that beneficiary's share of my estate, unless I have specifically indicated in writing that such advance or gift was intended to be so treated.`);

  return clauses.join("\n\n");
}

function generateTrustClauses(trusts: WillGenerationData["trusts"], executorTermLower: string): string {
  const clauses: string[] = [];
  let clauseNum = 1;

  for (const trust of trusts) {
    let clause = `${clauseNum++}. ${trust.name.toUpperCase()}:\n\n`;

    if (trust.isHensonTrust) {
      // Henson Trust (absolute discretionary trust for special needs)
      clause += `(a) ESTABLISHMENT: The share of my estate to which ${trust.beneficiaries} (the "Beneficiary") is entitled shall not be paid or transferred to the Beneficiary directly, but shall be held by my ${executorTermLower} IN TRUST as follows:\n\n`;

      clause += `(b) ABSOLUTE DISCRETION: My ${executorTermLower} shall hold this trust fund and shall have absolute and unfettered discretion to pay or apply the whole or any part of the income and/or capital of this trust to or for the benefit of the Beneficiary. The Beneficiary shall have no right to demand any payment from this trust.\n\n`;

      clause += `(c) PRESERVATION OF BENEFITS: It is my intention that this trust be administered so as to preserve the Beneficiary's eligibility for any government disability benefits, social assistance, or other means-tested benefits. My ${executorTermLower} shall consider this intention when exercising discretion under this trust.\n\n`;

      clause += `(d) TRUSTEE: ${trust.trusteeName ? `I appoint ${trust.trusteeName} as the trustee of this trust, and if ${trust.trusteeName} is unable or unwilling to act, my ${executorTermLower} shall serve as trustee.` : `My ${executorTermLower} shall serve as trustee of this trust.`}\n\n`;

      if (trust.remainderBeneficiaries) {
        clause += `(e) REMAINDER: Upon the death of the Beneficiary, or upon the termination of this trust for any reason, the remaining capital and any accumulated income shall be paid to ${trust.remainderBeneficiaries}.`;
      }
    } else {
      // Standard trust
      clause += `(a) ESTABLISHMENT: The share of my estate to which ${trust.beneficiaries} (the "Beneficiary") is entitled shall be held by my ${executorTermLower} IN TRUST until the Beneficiary attains the age of ${trust.distributionAge || 25} years.\n\n`;

      if (trust.staggeredDistribution) {
        clause += `(b) STAGGERED DISTRIBUTION: The trust shall distribute according to the following schedule: ${trust.staggeredDistribution}.\n\n`;
      } else if (trust.distributionAge) {
        clause += `(b) DISTRIBUTION: Upon the Beneficiary attaining the age of ${trust.distributionAge} years, the entire remaining capital and accumulated income of this trust shall be paid and transferred to the Beneficiary absolutely.\n\n`;
      }

      clause += `(c) INCOME: ${trust.incomeDistribution === "MANDATORY"
        ? `My ${executorTermLower} shall pay all the net income of this trust to the Beneficiary in convenient instalments.`
        : `My ${executorTermLower} may, in their absolute discretion, pay all or any part of the net income of this trust to or for the benefit of the Beneficiary, and may accumulate any income not so paid.`}\n\n`;

      clause += `(d) CAPITAL: ${trust.capitalEncroachment || `My ${executorTermLower} may, in their absolute discretion, pay or apply all or any part of the capital of this trust to or for the benefit of the Beneficiary for their maintenance, education, advancement, or general welfare.`}\n\n`;

      clause += `(e) TRUSTEE: ${trust.trusteeName ? `I appoint ${trust.trusteeName} as the trustee of this trust, with all the powers granted to my ${executorTermLower} herein.` : `My ${executorTermLower} shall serve as trustee of this trust.`}`;

      if (trust.remainderBeneficiaries) {
        clause += `\n\n(f) REMAINDER: If the Beneficiary dies before becoming entitled to receive the trust fund absolutely, the remaining capital and accumulated income shall be paid to ${trust.remainderBeneficiaries}.`;
      }
    }

    clauses.push(clause);
  }

  // General trust provisions
  clauses.push(`\n${clauseNum++}. TRUST ADMINISTRATION: The following provisions shall apply to all trusts created under this Will:

(a) All income and gains from a trust shall be accumulated and added to capital unless paid or applied for the benefit of a beneficiary;

(b) Any payment to or for a minor beneficiary may be made to a parent or guardian of the minor, or applied directly for the minor's benefit, and the receipt of such parent or guardian shall be a sufficient discharge to my ${executorTermLower};

(c) My ${executorTermLower} may accept the accounts of a prior trustee or ${executorTermLower} without further inquiry and shall not be liable for any act or omission of a prior trustee or ${executorTermLower}.`);

  return clauses.join("\n\n");
}

function generateGuardianClauses(guardians: WillGenerationData["guardians"]): string {
  const clauses: string[] = [];
  let clauseNum = 1;

  const primaryGuardians = guardians.filter(g => g.type === "PRIMARY");
  const alternateGuardians = guardians.filter(g => g.type === "ALTERNATE");

  if (primaryGuardians.length > 0) {
    const names = primaryGuardians.map(g => g.name).join(" and ");
    const guardianFor = primaryGuardians[0].guardianFor || "my minor children";

    clauses.push(`${clauseNum++}. GUARDIAN OF THE PERSON: I nominate and appoint ${names} as guardian${primaryGuardians.length > 1 ? "s" : ""} of the person of ${guardianFor} during their minority. I express the wish, without creating any binding legal obligation, that my minor ${guardianFor === "my minor children" ? "children" : guardianFor} reside with and be raised by my said guardian${primaryGuardians.length > 1 ? "s" : ""}.`);

    // Guardian wishes
    const wishes = primaryGuardians[0].wishes;
    if (wishes && (wishes.religion || wishes.education || wishes.location || wishes.other)) {
      let wishClause = `${clauseNum++}. GUARDIAN'S INSTRUCTIONS: Without creating any binding legal obligation, I express the following wishes regarding the upbringing of my minor children:\n\n`;

      if (wishes.religion) {
        wishClause += `(a) Religious Upbringing: ${wishes.religion}\n\n`;
      }
      if (wishes.education) {
        wishClause += `(b) Education: ${wishes.education}\n\n`;
      }
      if (wishes.location) {
        wishClause += `(c) Residence: ${wishes.location}\n\n`;
      }
      if (wishes.other) {
        wishClause += `(d) Other Wishes: ${wishes.other}`;
      }

      clauses.push(wishClause);
    }
  }

  if (alternateGuardians.length > 0) {
    const names = alternateGuardians.map(g => g.name).join(", and if they are unable or unwilling to act, then ");
    clauses.push(`${clauseNum++}. ALTERNATE GUARDIAN: If the guardian${primaryGuardians.length > 1 ? "s" : ""} named above ${primaryGuardians.length > 1 ? "are" : "is"} unable or unwilling to act as guardian, I nominate and appoint ${names} as alternate guardian of my minor children.`);
  }

  clauses.push(`${clauseNum++}. GUARDIAN'S POWERS: The guardian of my minor children shall have the authority to make all decisions concerning the health, education, and welfare of my minor children that a parent would be entitled to make.`);

  return clauses.join("\n\n");
}

function generateSurvivorshipClause(days: number): string {
  return `1. SURVIVORSHIP: If any beneficiary under this Will dies within ${days} days after my death, or under such circumstances that it is difficult or impossible to determine who died first, such beneficiary shall be deemed to have predeceased me for all purposes of this Will, and any gift to such beneficiary shall be disposed of as if such beneficiary had, in fact, predeceased me.

2. SIMULTANEOUS DEATH: If my spouse and I die under such circumstances that it is difficult or impossible to determine who died first, my spouse shall be deemed to have predeceased me for all purposes of this Will, and I direct that the provisions of the Survivorship Act or any similar legislation shall not apply.`;
}

function generateSpecialProvisions(provisions: WillGenerationData["specialProvisions"], executorTermLower: string): string | null {
  const clauses: string[] = [];
  let clauseNum = 1;

  // Digital assets
  if (provisions.digitalAssets) {
    clauses.push(`${clauseNum++}. DIGITAL ASSETS: ${provisions.digitalAssets}`);
  }

  // Pet provisions
  if (provisions.petProvisions) {
    let petClause = `${clauseNum++}. PET PROVISIONS: ${provisions.petProvisions}`;
    if (provisions.petCaretaker) {
      petClause += ` I request that ${provisions.petCaretaker} assume the care of my pets.`;
    }
    if (provisions.petCareFund && provisions.petCareFund > 0) {
      petClause += ` I direct my ${executorTermLower} to set aside the sum of ${formatCurrency(provisions.petCareFund)} to be used for the care, feeding, and veterinary expenses of my pets. Any unused portion upon the death of the last surviving pet shall form part of my residuary estate.`;
    }
    clauses.push(petClause);
  }

  // Business succession
  if (provisions.businessSuccession) {
    clauses.push(`${clauseNum++}. BUSINESS SUCCESSION: ${provisions.businessSuccession}`);
  }

  // No-contest clause
  if (provisions.noContestClause) {
    clauses.push(`${clauseNum++}. NO CONTEST CLAUSE (IN TERROREM): If any beneficiary under this Will, or any person claiming under or through any beneficiary, shall directly or indirectly contest or attack this Will or any of its provisions, or conspire with or assist anyone in any such contest or attack, or seek to obtain an adjudication in any proceeding in any court that this Will or any of its provisions is void, or seek otherwise to void, nullify, or set aside this Will or any of its provisions, then any gift or interest in my estate given to that beneficiary under this Will shall be revoked and shall be disposed of as if that contesting beneficiary had predeceased me. This clause shall not apply to any proceeding brought in good faith to interpret or clarify the provisions of this Will.`);
  }

  // Custom clauses
  if (provisions.customClauses && provisions.customClauses.length > 0) {
    for (const custom of provisions.customClauses) {
      clauses.push(`${clauseNum++}. ${custom}`);
    }
  }

  return clauses.length > 0 ? clauses.join("\n\n") : null;
}

function generateFuneralClauses(funeral: WillGenerationData["funeral"]): string {
  const clauses: string[] = [];
  let clauseNum = 1;

  clauses.push(`I express the following wishes regarding my funeral and the disposition of my remains. I recognize that these wishes are not legally binding, but I ask that my family and my ${getExecutorTerm("ONTARIO").toLowerCase()} give them due consideration:`);

  if (funeral.preference) {
    let prefClause = `${clauseNum++}. DISPOSITION OF REMAINS: `;
    switch (funeral.preference) {
      case "BURIAL":
        prefClause += `I wish my remains to be buried`;
        if (funeral.location) {
          prefClause += ` at ${funeral.location}`;
        }
        break;
      case "CREMATION":
        prefClause += `I wish my remains to be cremated`;
        if (funeral.location) {
          prefClause += `, and that my ashes be ${funeral.location}`;
        }
        break;
      case "DONATION":
        prefClause += `I wish to donate my body to medical science or research. If this is not possible, I wish my remains to be cremated`;
        break;
    }
    prefClause += ".";
    clauses.push(prefClause);
  }

  if (funeral.organDonation) {
    clauses.push(`${clauseNum++}. ORGAN DONATION: I wish to donate my organs and tissues for transplantation, therapy, medical research, and education, and I direct that such donation be made in accordance with my registration as an organ donor or, if I am not registered, in accordance with the wishes of my family.`);
  }

  if (funeral.memorialWishes) {
    clauses.push(`${clauseNum++}. MEMORIAL WISHES: ${funeral.memorialWishes}`);
  }

  if (funeral.instructions) {
    clauses.push(`${clauseNum++}. FUNERAL INSTRUCTIONS: ${funeral.instructions}`);
  }

  return clauses.join("\n\n");
}

function generateGeneralProvisions(province: Province, executorTermLower: string): string {
  return `1. INTERPRETATION: In this Will:
(a) Words importing the singular number include the plural, and vice versa;
(b) Words importing one gender include all genders;
(c) The term "issue" means all lineal descendants of all degrees;
(d) The term "per stirpes" means that if a beneficiary predeceases me, the share of that beneficiary shall pass to that beneficiary's issue, by representation.

2. SEVERABILITY: If any provision of this Will is held to be invalid or unenforceable, such provision shall be severed and the remaining provisions shall continue in full force and effect.

3. HEADINGS: The headings in this Will are for convenience only and shall not affect the interpretation of any provision.

4. GOVERNING LAW: This Will shall be governed by and construed in accordance with the laws of the Province of ${PROVINCE_NAMES[province] || province} and the laws of Canada applicable therein.

5. ${executorTermLower.toUpperCase()}'S RELEASE: Any release or acquittance signed by a person who appears to be entitled to any share or interest in my estate shall be a sufficient discharge to my ${executorTermLower}, who may accept such release or acquittance and shall not be required to see to the application of the share so paid.

6. RECEIPT OF MINOR: The receipt of a parent or guardian of a minor beneficiary for any payment on behalf of such minor shall be a sufficient discharge to my ${executorTermLower}, who shall not be required to see to the application of any amount so paid.`;
}

function generateTestimonium(testator: WillGenerationData["testator"], provinceName: string): string {
  return `
================================================================================
                              TESTIMONIUM
================================================================================

IN WITNESS WHEREOF, I, ${testator.fullName.toUpperCase()}, the Testator, have to this my Last Will and Testament, written upon these pages, subscribed my name this _______ day of _________________________, 20_____, at ${testator.city}, ${provinceName}.



________________________________________
${testator.fullName.toUpperCase()}
TESTATOR
`;
}

function generateAttestationClause(province: Province, testatorName: string): string {
  let attestation = `
================================================================================
                          ATTESTATION CLAUSE
================================================================================

`;

  switch (province) {
    case "ONTARIO":
      attestation += `SIGNED, PUBLISHED AND DECLARED by the above-named Testator, ${testatorName.toUpperCase()}, as and for the Testator's Last Will and Testament, in the presence of us, both present at the same time, who at the Testator's request, in the Testator's presence, and in the presence of each other, have hereunto subscribed our names as witnesses.

We, the undersigned, each declare:
1. That the person who signed this Will, or asked another to sign for them, did so in our presence;
2. That we believe this person to be of sound mind;
3. That we are not beneficiaries under this Will;
4. That we are not the spouse of any beneficiary under this Will;
5. That we are at least 18 years of age.

We make this declaration conscientiously believing it to be true, and knowing that it is of the same force and effect as if made under oath by virtue of the Canada Evidence Act.`;
      break;

    case "QUEBEC":
      attestation += `SIGNED by the Testator, ${testatorName.toUpperCase()}, in the presence of the undersigned witnesses, who have signed in the presence of the Testator and in the presence of each other.

Nous, les soussignés, déclarons que ${testatorName.toUpperCase()} a signé ce testament en notre présence et que nous l'avons signé en sa présence et en présence l'un de l'autre.

We, the undersigned, declare that ${testatorName.toUpperCase()} signed this will in our presence and that we signed it in the Testator's presence and in the presence of each other.`;
      break;

    case "BRITISH_COLUMBIA":
      attestation += `SIGNED by the Testator, ${testatorName.toUpperCase()}, as and for the Testator's Last Will, in the presence of us, present at the same time, who, at the Testator's request and in the Testator's presence and in the presence of each other, have subscribed our names as witnesses.

We, the undersigned witnesses, each declare that:
1. The Testator signed this Will in our presence;
2. We believe the Testator to be of sound and disposing mind;
3. We are each at least 19 years of age;
4. Neither of us is a beneficiary under this Will.`;
      break;

    default:
      attestation += `SIGNED, PUBLISHED AND DECLARED by the above-named Testator, ${testatorName.toUpperCase()}, as and for the Testator's Last Will and Testament, in the presence of us, both present at the same time, who at the Testator's request, in the Testator's presence, and in the presence of each other, have hereunto subscribed our names as witnesses.

We declare that we believe the Testator to be of sound mind and that we are not beneficiaries under this Will.`;
  }

  attestation += `


WITNESS #1:

Signature: ________________________________________

Print Name: ________________________________________

Address: ________________________________________

         ________________________________________

Occupation: ________________________________________



WITNESS #2:

Signature: ________________________________________

Print Name: ________________________________________

Address: ________________________________________

         ________________________________________

Occupation: ________________________________________
`;

  return attestation;
}

// Utility: Convert number to Roman numeral
function toRoman(num: number): string {
  const romanNumerals: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]
  ];

  let result = "";
  for (const [value, symbol] of romanNumerals) {
    while (num >= value) {
      result += symbol;
      num -= value;
    }
  }
  return result;
}
