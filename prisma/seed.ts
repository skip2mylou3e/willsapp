import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Comprehensive Professional Clause Library for Canadian Wills
const systemClauses = [
  // ========== PREAMBLE / OPENING CLAUSES ==========
  {
    name: "Preamble - Standard",
    category: "PREAMBLE",
    content: "I, {{TESTATOR_NAME}}, of the {{CITY_TYPE}} of {{CITY}}, in the Province of {{PROVINCE}}, being of sound mind and memory, do hereby declare this to be my Last Will and Testament.",
    description: "Standard opening preamble for a will",
    variables: JSON.stringify([
      { name: "TESTATOR_NAME", type: "text", description: "Full legal name of the testator" },
      { name: "CITY_TYPE", type: "select", description: "Type of municipality", options: ["City", "Town", "Municipality", "Township", "Village"] },
      { name: "CITY", type: "text", description: "City/town name" },
      { name: "PROVINCE", type: "text", description: "Province name" }
    ]),
  },
  {
    name: "Preamble - With Aliases",
    category: "PREAMBLE",
    content: "I, {{TESTATOR_NAME}}, also known as {{ALIASES}}, of the {{CITY_TYPE}} of {{CITY}}, in the Province of {{PROVINCE}}, declare this to be my Last Will and Testament.",
    description: "Preamble for testator with known aliases",
    variables: JSON.stringify([
      { name: "TESTATOR_NAME", type: "text", description: "Full legal name" },
      { name: "ALIASES", type: "text", description: "Other known names (e.g., maiden name, nicknames)" },
      { name: "CITY_TYPE", type: "select", description: "Type of municipality", options: ["City", "Town", "Municipality"] },
      { name: "CITY", type: "text", description: "City/town name" },
      { name: "PROVINCE", type: "text", description: "Province name" }
    ]),
  },
  {
    name: "Preamble - With Marital Status",
    category: "PREAMBLE",
    content: "I, {{TESTATOR_NAME}}, of the {{CITY_TYPE}} of {{CITY}}, in the Province of {{PROVINCE}}, {{MARITAL_STATUS_DECLARATION}}, do hereby make, publish and declare this to be my Last Will and Testament, hereby revoking all wills and codicils heretofore made by me.",
    description: "Preamble including marital status declaration",
    variables: JSON.stringify([
      { name: "TESTATOR_NAME", type: "text", description: "Full legal name" },
      { name: "CITY_TYPE", type: "select", description: "Type of municipality", options: ["City", "Town", "Municipality"] },
      { name: "CITY", type: "text", description: "City/town name" },
      { name: "PROVINCE", type: "text", description: "Province name" },
      { name: "MARITAL_STATUS_DECLARATION", type: "text", description: "e.g., 'being married to John Smith' or 'being unmarried'" }
    ]),
  },

  // ========== REVOCATION CLAUSES ==========
  {
    name: "Revocation - Standard",
    category: "REVOCATION",
    content: "I hereby revoke all former Wills and Codicils previously made by me.",
    description: "Standard revocation clause",
  },
  {
    name: "Revocation - Comprehensive",
    category: "REVOCATION",
    content: "I hereby revoke all former Wills, Codicils, and testamentary dispositions of every nature and kind previously made by me.",
    description: "Comprehensive revocation including all testamentary dispositions",
  },
  {
    name: "Revocation - With Specific Reference",
    category: "REVOCATION",
    content: "I hereby revoke all former Wills and Codicils previously made by me, including without limitation the Will dated {{PRIOR_WILL_DATE}}, and declare this to be my Last Will and Testament.",
    description: "Revocation with specific reference to prior will",
    variables: JSON.stringify([
      { name: "PRIOR_WILL_DATE", type: "date", description: "Date of the prior will being revoked" }
    ]),
  },

  // ========== EXECUTOR APPOINTMENT CLAUSES ==========
  {
    name: "Executor - Single with Alternate",
    category: "EXECUTOR_APPOINTMENT",
    content: "I appoint {{EXECUTOR_NAME}} to be the Executor and Trustee of this my Will (hereinafter called \"my Trustee\"). If {{EXECUTOR_NAME}} is unable or unwilling to act, or to continue to act, as my Trustee, I appoint {{ALTERNATE_EXECUTOR_NAME}} to be my Trustee in {{PRONOUN_POSSESSIVE}} place.",
    description: "Single executor appointment with alternate",
    variables: JSON.stringify([
      { name: "EXECUTOR_NAME", type: "text", description: "Primary executor's full name" },
      { name: "ALTERNATE_EXECUTOR_NAME", type: "text", description: "Alternate executor's full name" },
      { name: "PRONOUN_POSSESSIVE", type: "select", description: "Possessive pronoun", options: ["his", "her", "their"] }
    ]),
  },
  {
    name: "Executor - Joint Executors",
    category: "EXECUTOR_APPOINTMENT",
    content: "I appoint {{EXECUTOR_1_NAME}} and {{EXECUTOR_2_NAME}} to be the Executors and Trustees of this my Will (hereinafter collectively called \"my Trustees\"). My Trustees may act by majority decision. If either of my Trustees is unable or unwilling to act, the remaining Trustee may act alone. If both of my Trustees are unable or unwilling to act, I appoint {{ALTERNATE_EXECUTOR_NAME}} to be my Trustee.",
    description: "Joint executors with majority decision-making",
    variables: JSON.stringify([
      { name: "EXECUTOR_1_NAME", type: "text", description: "First executor's name" },
      { name: "EXECUTOR_2_NAME", type: "text", description: "Second executor's name" },
      { name: "ALTERNATE_EXECUTOR_NAME", type: "text", description: "Alternate executor's name" }
    ]),
  },
  {
    name: "Executor - Ontario Estate Trustee",
    category: "EXECUTOR_APPOINTMENT",
    province: "ONTARIO",
    content: "I appoint {{EXECUTOR_NAME}} to be the Estate Trustee of my Will (hereinafter called \"my Estate Trustee\"). If {{EXECUTOR_NAME}} predeceases me, or is unable or unwilling to act, or to continue to act, as my Estate Trustee, I appoint {{ALTERNATE_EXECUTOR_NAME}} as my Estate Trustee in {{PRONOUN_POSSESSIVE}} place.",
    description: "Ontario-specific estate trustee terminology",
    variables: JSON.stringify([
      { name: "EXECUTOR_NAME", type: "text", description: "Primary estate trustee's name" },
      { name: "ALTERNATE_EXECUTOR_NAME", type: "text", description: "Alternate estate trustee's name" },
      { name: "PRONOUN_POSSESSIVE", type: "select", description: "Possessive pronoun", options: ["his", "her", "their"] }
    ]),
  },
  {
    name: "Executor - Quebec Liquidator",
    category: "EXECUTOR_APPOINTMENT",
    province: "QUEBEC",
    content: "I appoint {{EXECUTOR_NAME}} to be the liquidator of my succession (hereinafter called \"my Liquidator\"). Should {{EXECUTOR_NAME}} be unable or unwilling to act as my Liquidator, I appoint {{ALTERNATE_EXECUTOR_NAME}} as substitute liquidator.",
    description: "Quebec-specific liquidator terminology",
    variables: JSON.stringify([
      { name: "EXECUTOR_NAME", type: "text", description: "Primary liquidator's name" },
      { name: "ALTERNATE_EXECUTOR_NAME", type: "text", description: "Substitute liquidator's name" }
    ]),
  },
  {
    name: "Executor - Corporate Trustee",
    category: "EXECUTOR_APPOINTMENT",
    content: "I appoint {{TRUST_COMPANY_NAME}} to be the Executor and Trustee of this my Will. If {{TRUST_COMPANY_NAME}} is unable or unwilling to act, or to continue to act, as my Trustee, or if {{TRUST_COMPANY_NAME}} ceases to carry on business, I appoint {{ALTERNATE_TRUST_COMPANY}} to be my Trustee in its place.",
    description: "Corporate/institutional trustee appointment",
    variables: JSON.stringify([
      { name: "TRUST_COMPANY_NAME", type: "text", description: "Primary trust company name" },
      { name: "ALTERNATE_TRUST_COMPANY", type: "text", description: "Alternate trust company name" }
    ]),
  },

  // ========== GUARDIAN CLAUSES ==========
  {
    name: "Guardian - Minor Children (Person)",
    category: "GUARDIANSHIP",
    content: "If, at my death, any child of mine is a minor, I appoint {{GUARDIAN_NAME}} to be the guardian of the person of my minor children. If {{GUARDIAN_NAME}} is unable or unwilling to act as guardian, I appoint {{ALTERNATE_GUARDIAN_NAME}} to be the guardian of the person of my minor children.",
    description: "Guardian of the person for minor children",
    variables: JSON.stringify([
      { name: "GUARDIAN_NAME", type: "text", description: "Primary guardian's name" },
      { name: "ALTERNATE_GUARDIAN_NAME", type: "text", description: "Alternate guardian's name" }
    ]),
  },
  {
    name: "Guardian - Minor Children (Property)",
    category: "GUARDIANSHIP",
    content: "I appoint {{PROPERTY_GUARDIAN_NAME}} to be the guardian of the property of my minor children, to manage their property until they attain the age of majority. If {{PROPERTY_GUARDIAN_NAME}} is unable or unwilling to act, I appoint {{ALTERNATE_PROPERTY_GUARDIAN}} as guardian of property.",
    description: "Guardian of property (if different from trustee)",
    variables: JSON.stringify([
      { name: "PROPERTY_GUARDIAN_NAME", type: "text", description: "Property guardian's name" },
      { name: "ALTERNATE_PROPERTY_GUARDIAN", type: "text", description: "Alternate property guardian's name" }
    ]),
  },
  {
    name: "Guardian - With Wishes",
    category: "GUARDIANSHIP",
    content: "If, at my death, any child of mine is a minor, I appoint {{GUARDIAN_NAME}} to be the guardian of the person of my minor children. It is my wish, though not legally binding, that my children be raised {{UPBRINGING_WISHES}}. If {{GUARDIAN_NAME}} is unable or unwilling to act as guardian, I appoint {{ALTERNATE_GUARDIAN_NAME}} as guardian.",
    description: "Guardian appointment with upbringing wishes",
    variables: JSON.stringify([
      { name: "GUARDIAN_NAME", type: "text", description: "Primary guardian's name" },
      { name: "UPBRINGING_WISHES", type: "text", description: "Wishes for children's upbringing (religion, education, location)" },
      { name: "ALTERNATE_GUARDIAN_NAME", type: "text", description: "Alternate guardian's name" }
    ]),
  },

  // ========== SPECIFIC GIFT CLAUSES ==========
  {
    name: "Gift - Personal Effects",
    category: "SPECIFIC_GIFTS",
    content: "I give all my personal effects, including clothing, jewelry, household furnishings, automobiles, and personal belongings, to {{BENEFICIARY_NAME}}, if {{PRONOUN_SUBJECT}} survives me, and if not, to {{ALTERNATE_BENEFICIARY_NAME}}.",
    description: "Gift of all personal effects",
    variables: JSON.stringify([
      { name: "BENEFICIARY_NAME", type: "text", description: "Primary beneficiary's name" },
      { name: "PRONOUN_SUBJECT", type: "select", description: "Subject pronoun", options: ["he", "she", "they"] },
      { name: "ALTERNATE_BENEFICIARY_NAME", type: "text", description: "Alternate beneficiary's name" }
    ]),
  },
  {
    name: "Gift - Specific Item",
    category: "SPECIFIC_GIFTS",
    content: "I give my {{ITEM_DESCRIPTION}} to {{BENEFICIARY_NAME}}, if {{PRONOUN_SUBJECT}} survives me by thirty (30) days.",
    description: "Gift of specific item with survivorship",
    variables: JSON.stringify([
      { name: "ITEM_DESCRIPTION", type: "text", description: "Description of the specific item" },
      { name: "BENEFICIARY_NAME", type: "text", description: "Beneficiary's name" },
      { name: "PRONOUN_SUBJECT", type: "select", description: "Subject pronoun", options: ["he", "she", "they"] }
    ]),
  },
  {
    name: "Gift - Real Property",
    category: "SPECIFIC_GIFTS",
    content: "I give my real property municipally known as {{PROPERTY_ADDRESS}}, and legally described as {{LEGAL_DESCRIPTION}}, to {{BENEFICIARY_NAME}}, {{MORTGAGE_PROVISION}}, if {{PRONOUN_SUBJECT}} survives me by thirty (30) days. If {{BENEFICIARY_NAME}} does not so survive me, I give this property to {{ALTERNATE_BENEFICIARY_NAME}}.",
    description: "Gift of real property with legal description",
    variables: JSON.stringify([
      { name: "PROPERTY_ADDRESS", type: "text", description: "Municipal address of property" },
      { name: "LEGAL_DESCRIPTION", type: "text", description: "Legal description of property" },
      { name: "BENEFICIARY_NAME", type: "text", description: "Beneficiary's name" },
      { name: "MORTGAGE_PROVISION", type: "select", description: "Mortgage handling", options: ["subject to any mortgage thereon", "free and clear of any mortgage"] },
      { name: "PRONOUN_SUBJECT", type: "select", description: "Subject pronoun", options: ["he", "she", "they"] },
      { name: "ALTERNATE_BENEFICIARY_NAME", type: "text", description: "Alternate beneficiary's name" }
    ]),
  },
  {
    name: "Gift - Cash Bequest",
    category: "SPECIFIC_GIFTS",
    content: "I give the sum of {{AMOUNT_WORDS}} Dollars (${{AMOUNT_NUMERIC}}) to {{BENEFICIARY_NAME}}, if {{PRONOUN_SUBJECT}} survives me by thirty (30) days.",
    description: "Cash bequest with survivorship",
    variables: JSON.stringify([
      { name: "AMOUNT_WORDS", type: "text", description: "Amount in words (e.g., 'Ten Thousand')" },
      { name: "AMOUNT_NUMERIC", type: "number", description: "Amount in numbers" },
      { name: "BENEFICIARY_NAME", type: "text", description: "Beneficiary's name" },
      { name: "PRONOUN_SUBJECT", type: "select", description: "Subject pronoun", options: ["he", "she", "they"] }
    ]),
  },
  {
    name: "Gift - Charitable Bequest",
    category: "SPECIFIC_GIFTS",
    content: "I give to {{CHARITY_NAME}}, a registered charity (Registration Number: {{CHARITY_NUMBER}}), the sum of {{AMOUNT_WORDS}} Dollars (${{AMOUNT_NUMERIC}}), to be used for its general charitable purposes. If this organization is not a registered charity at the time of my death, or has ceased to exist, this gift shall form part of the residue of my estate.",
    description: "Charitable bequest with registration number",
    variables: JSON.stringify([
      { name: "CHARITY_NAME", type: "text", description: "Name of charity" },
      { name: "CHARITY_NUMBER", type: "text", description: "Charity registration number" },
      { name: "AMOUNT_WORDS", type: "text", description: "Amount in words" },
      { name: "AMOUNT_NUMERIC", type: "number", description: "Amount in numbers" }
    ]),
  },
  {
    name: "Gift - Charitable Percentage",
    category: "SPECIFIC_GIFTS",
    content: "I give {{PERCENTAGE}}% of my residuary estate to {{CHARITY_NAME}}, a registered charity (Registration Number: {{CHARITY_NUMBER}}), to be used for its general charitable purposes.",
    description: "Charitable percentage of residue",
    variables: JSON.stringify([
      { name: "PERCENTAGE", type: "number", description: "Percentage of residue" },
      { name: "CHARITY_NAME", type: "text", description: "Name of charity" },
      { name: "CHARITY_NUMBER", type: "text", description: "Charity registration number" }
    ]),
  },
  {
    name: "Gift - Conditional",
    category: "SPECIFIC_GIFTS",
    content: "I give {{GIFT_DESCRIPTION}} to {{BENEFICIARY_NAME}}, if {{PRONOUN_SUBJECT}} survives me, subject to the condition that {{CONDITION}}. If this condition is not satisfied, this gift shall {{FAILURE_PROVISION}}.",
    description: "Gift with condition precedent",
    variables: JSON.stringify([
      { name: "GIFT_DESCRIPTION", type: "text", description: "Description of the gift" },
      { name: "BENEFICIARY_NAME", type: "text", description: "Beneficiary's name" },
      { name: "PRONOUN_SUBJECT", type: "select", description: "Subject pronoun", options: ["he", "she", "they"] },
      { name: "CONDITION", type: "text", description: "Condition to be satisfied" },
      { name: "FAILURE_PROVISION", type: "text", description: "What happens if condition not met" }
    ]),
  },

  // ========== RESIDUARY ESTATE CLAUSES ==========
  {
    name: "Residue - Spouse Then Children",
    category: "RESIDUE",
    content: "I give all the rest, residue and remainder of my estate, both real and personal, of whatsoever kind and wheresoever situate (hereinafter called \"my Residuary Estate\"), to my {{SPOUSE_RELATIONSHIP}}, {{SPOUSE_NAME}}, if {{PRONOUN_SUBJECT}} survives me by thirty (30) days. If my {{SPOUSE_RELATIONSHIP}} does not so survive me, I give my Residuary Estate to my children who survive me, in equal shares, per stirpes.",
    description: "Residue to spouse, then children equally",
    variables: JSON.stringify([
      { name: "SPOUSE_RELATIONSHIP", type: "select", description: "Relationship", options: ["spouse", "partner", "husband", "wife"] },
      { name: "SPOUSE_NAME", type: "text", description: "Spouse's name" },
      { name: "PRONOUN_SUBJECT", type: "select", description: "Subject pronoun", options: ["he", "she", "they"] }
    ]),
  },
  {
    name: "Residue - Children Equal Shares",
    category: "RESIDUE",
    content: "I give my Residuary Estate to my children who survive me, in equal shares. If any child of mine predeceases me leaving issue who survive me, such issue shall take, per stirpes, the share their parent would have taken if living.",
    description: "Residue to children equally, per stirpes",
  },
  {
    name: "Residue - Children Unequal Shares",
    category: "RESIDUE",
    content: "I give my Residuary Estate as follows:\n{{DISTRIBUTION_LIST}}\n\nIf any beneficiary named above predeceases me, {{PREDECEASED_PROVISION}}.",
    description: "Residue to children in specified unequal shares",
    variables: JSON.stringify([
      { name: "DISTRIBUTION_LIST", type: "text", description: "List of beneficiaries with percentages" },
      { name: "PREDECEASED_PROVISION", type: "text", description: "What happens if a beneficiary predeceases" }
    ]),
  },
  {
    name: "Residue - With Trust",
    category: "RESIDUE",
    content: "I give my Residuary Estate to my Trustee, to hold upon the trusts set out in this my Will.",
    description: "Residue to trustee to hold in trust",
  },
  {
    name: "Residue - Per Stirpes Definition",
    category: "RESIDUE",
    content: "For the purposes of this Will, distribution \"per stirpes\" means that the share of any beneficiary who has predeceased me shall pass to such beneficiary's issue then living, in equal shares per stirpes, and if there are no such issue, then to the other beneficiaries in the same class in proportion to their original shares.",
    description: "Definition of per stirpes distribution",
  },
  {
    name: "Residue - Ultimate Disposition",
    category: "RESIDUE",
    content: "If all the beneficiaries named in this Will predecease me or fail to survive me by thirty (30) days, I give my entire estate to {{ULTIMATE_BENEFICIARY}}.",
    description: "Ultimate disposition if all beneficiaries predecease",
    variables: JSON.stringify([
      { name: "ULTIMATE_BENEFICIARY", type: "text", description: "Final beneficiary or charity" }
    ]),
  },

  // ========== TRUST PROVISIONS ==========
  {
    name: "Trust - Minor Child Standard",
    category: "TRUST",
    content: "If any beneficiary entitled to receive a share of my estate is under the age of {{DISTRIBUTION_AGE}} years at the time of distribution, my Trustee shall hold such share upon the following trusts:\n\n(a) My Trustee may pay or apply for the benefit of such beneficiary so much of the net income and capital of such share as my Trustee, in my Trustee's absolute discretion, considers advisable for the beneficiary's maintenance, education, advancement, or benefit;\n\n(b) My Trustee shall accumulate any income not so paid or applied and add it to the capital of such share;\n\n(c) Upon the beneficiary attaining the age of {{DISTRIBUTION_AGE}} years, my Trustee shall pay and transfer the capital of such share, together with any accumulated income, to the beneficiary absolutely.",
    description: "Standard trust for minor beneficiaries",
    variables: JSON.stringify([
      { name: "DISTRIBUTION_AGE", type: "number", description: "Age at which beneficiary receives trust" }
    ]),
  },
  {
    name: "Trust - Staggered Distribution",
    category: "TRUST",
    content: "My Trustee shall hold the share of {{BENEFICIARY_NAME}} until {{PRONOUN_SUBJECT}} attains the age of {{FINAL_AGE}} years, distributing such share as follows:\n\n(a) One-third (1/3) of the share when the beneficiary attains age {{FIRST_AGE}} years;\n\n(b) One-half (1/2) of the then remaining balance when the beneficiary attains age {{SECOND_AGE}} years;\n\n(c) The entire remaining balance when the beneficiary attains age {{FINAL_AGE}} years.\n\nUntil distribution, my Trustee may pay or apply for the benefit of such beneficiary so much of the net income and capital as my Trustee considers advisable.",
    description: "Trust with staggered age-based distribution",
    variables: JSON.stringify([
      { name: "BENEFICIARY_NAME", type: "text", description: "Beneficiary's name" },
      { name: "PRONOUN_SUBJECT", type: "select", description: "Subject pronoun", options: ["he", "she", "they"] },
      { name: "FIRST_AGE", type: "number", description: "Age for first distribution (e.g., 21)" },
      { name: "SECOND_AGE", type: "number", description: "Age for second distribution (e.g., 25)" },
      { name: "FINAL_AGE", type: "number", description: "Age for final distribution (e.g., 30)" }
    ]),
  },
  {
    name: "Trust - Henson (Special Needs)",
    category: "TRUST",
    content: "My Trustee shall hold the share for {{BENEFICIARY_NAME}} (hereinafter called the \"{{BENEFICIARY_NAME}} Trust Fund\") and shall have absolute and unfettered discretion to pay or apply such amounts of income and capital to or for the benefit of {{BENEFICIARY_NAME}} as my Trustee, in my Trustee's sole and absolute discretion, considers advisable. {{BENEFICIARY_NAME}} shall have no right to demand or compel any payment from this trust.\n\nIt is my intention that this trust not be considered an asset of {{BENEFICIARY_NAME}} for the purpose of determining eligibility for any means-tested government benefits, including but not limited to the Ontario Disability Support Program (ODSP), Old Age Security (OAS), or Guaranteed Income Supplement (GIS).\n\nMy Trustee may pay funds directly to third parties for the benefit of {{BENEFICIARY_NAME}} and may provide supplemental support that will not reduce government benefits.\n\nUpon the death of {{BENEFICIARY_NAME}}, my Trustee shall distribute the remaining trust property to {{REMAINDER_BENEFICIARIES}}.",
    description: "Henson trust for beneficiary with disability (preserves government benefits)",
    variables: JSON.stringify([
      { name: "BENEFICIARY_NAME", type: "text", description: "Name of beneficiary with special needs" },
      { name: "REMAINDER_BENEFICIARIES", type: "text", description: "Who receives remainder after beneficiary's death" }
    ]),
  },
  {
    name: "Trust - Spousal (Qualifying)",
    category: "TRUST",
    content: "My Trustee shall hold my Residuary Estate for my {{SPOUSE_RELATIONSHIP}}, {{SPOUSE_NAME}}, for {{PRONOUN_POSSESSIVE}} lifetime, upon the following terms:\n\n(a) All the net income from the trust shall be paid to my {{SPOUSE_RELATIONSHIP}} at least annually during {{PRONOUN_POSSESSIVE}} lifetime;\n\n(b) My Trustee may, in my Trustee's absolute discretion, pay to or apply for the benefit of my {{SPOUSE_RELATIONSHIP}} such amounts of capital as my Trustee considers advisable;\n\n(c) Upon the death of my {{SPOUSE_RELATIONSHIP}}, my Trustee shall distribute the remaining capital to {{REMAINDER_BENEFICIARIES}}.\n\nIt is my intention that this trust qualify as a \"spousal trust\" for the purposes of the Income Tax Act (Canada).",
    description: "Spousal trust for tax deferral purposes",
    variables: JSON.stringify([
      { name: "SPOUSE_RELATIONSHIP", type: "select", description: "Relationship", options: ["spouse", "partner", "husband", "wife"] },
      { name: "SPOUSE_NAME", type: "text", description: "Spouse's name" },
      { name: "PRONOUN_POSSESSIVE", type: "select", description: "Possessive pronoun", options: ["his", "her", "their"] },
      { name: "REMAINDER_BENEFICIARIES", type: "text", description: "Remainder beneficiaries" }
    ]),
  },
  {
    name: "Trust - Discretionary (Spendthrift)",
    category: "TRUST",
    content: "My Trustee shall hold the share of {{BENEFICIARY_NAME}} upon the following discretionary trust:\n\n(a) My Trustee shall have absolute and unfettered discretion as to the amount and timing of distributions of income and capital to {{BENEFICIARY_NAME}};\n\n(b) My Trustee may consider {{BENEFICIARY_NAME}}'s financial needs, other resources, and ability to manage money when making distribution decisions;\n\n(c) No part of the income or capital of this trust shall be anticipated, pledged, or assigned by {{BENEFICIARY_NAME}}, nor shall it be liable for {{PRONOUN_POSSESSIVE}} debts or obligations;\n\n(d) The trust shall terminate when {{BENEFICIARY_NAME}} attains the age of {{DISTRIBUTION_AGE}} years, at which time my Trustee shall distribute the remaining trust property to {{BENEFICIARY_NAME}} absolutely.",
    description: "Discretionary trust with spendthrift protection",
    variables: JSON.stringify([
      { name: "BENEFICIARY_NAME", type: "text", description: "Beneficiary's name" },
      { name: "PRONOUN_POSSESSIVE", type: "select", description: "Possessive pronoun", options: ["his", "her", "their"] },
      { name: "DISTRIBUTION_AGE", type: "number", description: "Age at which trust terminates" }
    ]),
  },

  // ========== COMMON DISASTER / SURVIVORSHIP ==========
  {
    name: "Survivorship - 30 Days",
    category: "COMMON_DISASTER",
    content: "If any beneficiary under this Will fails to survive me by thirty (30) days, such beneficiary shall be deemed to have predeceased me for all purposes of this Will.",
    description: "30-day survivorship requirement",
  },
  {
    name: "Survivorship - Variable Period",
    category: "COMMON_DISASTER",
    content: "If any beneficiary under this Will fails to survive me by {{SURVIVORSHIP_DAYS}} days, such beneficiary shall be deemed to have predeceased me for all purposes of this Will.",
    description: "Variable survivorship period",
    variables: JSON.stringify([
      { name: "SURVIVORSHIP_DAYS", type: "number", description: "Number of days for survivorship" }
    ]),
  },
  {
    name: "Common Disaster - Spouse",
    category: "COMMON_DISASTER",
    content: "If my {{SPOUSE_RELATIONSHIP}} and I die in circumstances where it is uncertain who died first, my {{SPOUSE_RELATIONSHIP}} shall be deemed to have predeceased me for all purposes of this Will.",
    description: "Common disaster provision for spouses",
    variables: JSON.stringify([
      { name: "SPOUSE_RELATIONSHIP", type: "select", description: "Relationship", options: ["spouse", "partner", "husband", "wife"] }
    ]),
  },
  {
    name: "Total Failure of Beneficiaries",
    category: "COMMON_DISASTER",
    content: "If all the beneficiaries named in this Will predecease me, or fail to survive me by the required survivorship period, or otherwise fail to take under this Will, I give my entire estate to {{ALTERNATE_DISPOSITION}}.",
    description: "Provision for total failure of all beneficiaries",
    variables: JSON.stringify([
      { name: "ALTERNATE_DISPOSITION", type: "text", description: "Alternate beneficiary or charity" }
    ]),
  },

  // ========== EXECUTOR POWERS ==========
  {
    name: "Executor Powers - Comprehensive",
    category: "EXECUTOR_POWERS",
    content: "In addition to all powers conferred by law, my Trustee shall have the following powers, to be exercised in my Trustee's absolute discretion:\n\n(a) To sell, call in, and convert into money any part of my estate not specifically bequeathed, at such time, in such manner, and upon such terms as my Trustee thinks fit, or to postpone such conversion for as long as my Trustee considers advisable;\n\n(b) To invest and reinvest in any investments my Trustee considers advisable, without being limited to investments authorized by law for trustees;\n\n(c) To retain any investments forming part of my estate for such period as my Trustee thinks fit;\n\n(d) To exercise all rights and options with respect to any securities;\n\n(e) To mortgage, charge, lease, or otherwise encumber any property;\n\n(f) To borrow money for the purposes of my estate;\n\n(g) To make any elections, determinations, and designations under the Income Tax Act or any other taxation statute;\n\n(h) To pay, compromise, settle, or abandon any claim by or against my estate;\n\n(i) To employ lawyers, accountants, investment advisors, and other agents and to pay their reasonable fees from my estate;\n\n(j) To distribute my estate in kind at fair market value;\n\n(k) To access, manage, and distribute my digital assets, using any passwords or credentials.",
    description: "Comprehensive executor/trustee powers",
  },
  {
    name: "Executor Powers - Investment",
    category: "EXECUTOR_POWERS",
    content: "My Trustee may invest in any form of property, real or personal, and any form of investment, including mutual funds, exchange-traded funds, and any other investment my Trustee considers advisable, without being restricted to investments authorized by the Trustee Act or any other statute governing trustee investments. My Trustee may retain any investment in its current form for as long as my Trustee considers appropriate.",
    description: "Expanded investment powers",
  },
  {
    name: "Executor Powers - Business Continuation",
    category: "EXECUTOR_POWERS",
    content: "My Trustee may carry on, alone or in partnership, any business in which I may have an interest at the time of my death, for such period as my Trustee considers advisable. My Trustee may use assets of my estate for the purposes of such business and may employ such managers, employees, and agents as my Trustee considers appropriate. My Trustee shall not be liable for any losses incurred in carrying on such business if my Trustee has acted in good faith.",
    description: "Power to continue business operations",
  },
  {
    name: "Executor Powers - Digital Assets",
    category: "EXECUTOR_POWERS",
    content: "My Trustee shall have all legally permissible powers to access, manage, and distribute my digital assets, including but not limited to:\n\n(a) Computer files, web domains, and digital media;\n(b) Email accounts and social media accounts;\n(c) Cryptocurrency and digital currencies;\n(d) Online financial accounts;\n(e) Cloud storage and online data;\n(f) Digital photographs and videos;\n(g) Any other digital property.\n\nMy Trustee may use any passwords, encryption keys, credentials, or devices to access such assets. I authorize all custodians of my digital assets to provide full access and information to my Trustee.",
    description: "Specific powers for digital asset management",
  },

  // ========== COMPENSATION ==========
  {
    name: "Executor Compensation - Standard Tariff",
    category: "COMPENSATION",
    content: "My Trustee shall be entitled to receive, as compensation for services rendered, the compensation prescribed by the {{PROVINCIAL_ACT}} or such greater or lesser amount as a court of competent jurisdiction may allow.",
    description: "Compensation per provincial tariff",
    province: "ONTARIO",
    variables: JSON.stringify([
      { name: "PROVINCIAL_ACT", type: "text", description: "e.g., 'Trustee Act of Ontario'" }
    ]),
  },
  {
    name: "Executor Compensation - Specific Percentage",
    category: "COMPENSATION",
    content: "My Trustee shall be entitled to receive, as compensation for services rendered, {{PERCENTAGE}}% of the capital and income of my estate passing through my Trustee's hands.",
    description: "Compensation at specified percentage",
    variables: JSON.stringify([
      { name: "PERCENTAGE", type: "number", description: "Compensation percentage" }
    ]),
  },
  {
    name: "Executor Compensation - Waived",
    category: "COMPENSATION",
    content: "My Trustee shall serve without compensation but shall be entitled to reimbursement for all reasonable out-of-pocket expenses incurred in the administration of my estate.",
    description: "Compensation waived, expenses reimbursed",
  },
  {
    name: "Executor Compensation - Professional Trustee",
    category: "COMPENSATION",
    content: "If my Trustee is a professional or corporate trustee, my Trustee shall be entitled to charge fees in accordance with its published fee schedule in effect at the time services are rendered, provided such fees are reasonable.",
    description: "Compensation for professional/corporate trustees",
  },

  // ========== DEBT AND TAX CLAUSES ==========
  {
    name: "Debt Payment - Standard",
    category: "DEBT_TAX",
    content: "I direct my Trustee to pay out of my general estate my legally enforceable debts, funeral and testamentary expenses, and all estate, inheritance, and succession duties or taxes payable by reason of my death, as soon as conveniently may be after my death.",
    description: "Standard debt payment clause",
  },
  {
    name: "Debt Payment - Comprehensive",
    category: "DEBT_TAX",
    content: "I direct my Trustee to pay out of and charge to the capital of my general estate:\n\n(a) All my legally enforceable debts;\n(b) My funeral and burial expenses;\n(c) The costs of probate and administration of my estate;\n(d) All estate, inheritance, succession duties and death taxes, whether imposed by Canada, any province, or any foreign jurisdiction.\n\nMy Trustee may pay or contest any claim as my Trustee sees fit.",
    description: "Comprehensive debt payment including foreign taxes",
  },
  {
    name: "Tax Elections",
    category: "DEBT_TAX",
    content: "My Trustee may make any elections under any taxing statute, including the Income Tax Act (Canada), as my Trustee considers advisable to minimize the total taxes payable by my estate and the beneficiaries thereof. My Trustee may allocate the benefit or burden of any such election among the beneficiaries in any manner my Trustee considers fair and reasonable.",
    description: "Authority to make tax elections",
  },

  // ========== DIGITAL ASSETS ==========
  {
    name: "Digital Assets - Comprehensive",
    category: "DIGITAL_ASSETS",
    content: "I grant my Trustee all legally permissible powers to access, manage, and distribute my digital assets, including computer files, web domains, email accounts, social media accounts, cryptocurrency, and any other digital property. My Trustee may use any passwords, credentials, or devices to access such assets.\n\nI hereby authorize any custodian of my digital assets to provide full access to my Trustee and to disclose the contents of any communications or files.\n\nI direct that my {{SOCIAL_MEDIA_DISPOSITION}}.",
    description: "Digital asset authority with social media instructions",
    variables: JSON.stringify([
      { name: "SOCIAL_MEDIA_DISPOSITION", type: "select", description: "Social media handling", options: ["social media accounts be memorialized", "social media accounts be permanently deleted", "social media accounts be managed by my Trustee as my Trustee sees fit"] }
    ]),
  },

  // ========== FUNERAL AND BURIAL ==========
  {
    name: "Funeral - Burial",
    category: "FUNERAL",
    content: "It is my wish, though not legally binding upon my Trustee or my family, that my remains be buried at {{BURIAL_LOCATION}}. I wish to have {{FUNERAL_TYPE}} held at {{FUNERAL_LOCATION}}.",
    description: "Burial wishes with funeral instructions",
    variables: JSON.stringify([
      { name: "BURIAL_LOCATION", type: "text", description: "Cemetery or burial location" },
      { name: "FUNERAL_TYPE", type: "select", description: "Type of service", options: ["a funeral service", "a memorial service", "a celebration of life", "a private family gathering"] },
      { name: "FUNERAL_LOCATION", type: "text", description: "Location of funeral service" }
    ]),
  },
  {
    name: "Funeral - Cremation",
    category: "FUNERAL",
    content: "It is my wish, though not legally binding upon my Trustee or my family, that my remains be cremated and that my ashes be {{ASHES_DISPOSITION}}.",
    description: "Cremation wishes",
    variables: JSON.stringify([
      { name: "ASHES_DISPOSITION", type: "text", description: "e.g., 'scattered at...', 'interred at...', 'given to my spouse'" }
    ]),
  },
  {
    name: "Funeral - Organ Donation",
    category: "FUNERAL",
    content: "I have registered as an organ donor with {{REGISTRY_NAME}}. It is my wish that my organs and tissues be donated for transplantation to the extent possible. If organ donation is not possible, I wish that my body {{BODY_DISPOSITION}}.",
    description: "Organ donation wishes",
    variables: JSON.stringify([
      { name: "REGISTRY_NAME", type: "text", description: "e.g., 'Trillium Gift of Life Network'" },
      { name: "BODY_DISPOSITION", type: "text", description: "Alternative body disposition" }
    ]),
  },
  {
    name: "Funeral - Body Donation",
    category: "FUNERAL",
    content: "It is my wish that my body be donated to {{INSTITUTION_NAME}} for medical education and research purposes. I understand that following such use, my remains may be cremated and returned to my family.",
    description: "Body donation to medical institution",
    variables: JSON.stringify([
      { name: "INSTITUTION_NAME", type: "text", description: "Medical school or research institution" }
    ]),
  },

  // ========== PET PROVISIONS ==========
  {
    name: "Pet Care - Basic",
    category: "PETS",
    content: "I give my pet(s) to {{PET_CARETAKER}}, together with the sum of {{AMOUNT_WORDS}} Dollars (${{AMOUNT_NUMERIC}}) for the care and maintenance of such pets. If {{PET_CARETAKER}} is unable or unwilling to accept my pets, I direct my Trustee to find a suitable home for them.",
    description: "Basic pet care provision",
    variables: JSON.stringify([
      { name: "PET_CARETAKER", type: "text", description: "Person to care for pets" },
      { name: "AMOUNT_WORDS", type: "text", description: "Amount in words" },
      { name: "AMOUNT_NUMERIC", type: "number", description: "Amount in numbers" }
    ]),
  },
  {
    name: "Pet Care - Trust",
    category: "PETS",
    content: "I direct my Trustee to hold the sum of {{AMOUNT_WORDS}} Dollars (${{AMOUNT_NUMERIC}}) in trust for the care, maintenance, and welfare of my pet(s). My Trustee shall distribute funds to {{PET_CARETAKER}} as my Trustee considers appropriate for food, veterinary care, grooming, and other pet-related expenses. Upon the death of my last surviving pet, any remaining funds shall form part of the residue of my estate.",
    description: "Pet trust provision",
    variables: JSON.stringify([
      { name: "AMOUNT_WORDS", type: "text", description: "Amount in words" },
      { name: "AMOUNT_NUMERIC", type: "number", description: "Amount in numbers" },
      { name: "PET_CARETAKER", type: "text", description: "Person to care for pets" }
    ]),
  },

  // ========== NO CONTEST (IN TERROREM) ==========
  {
    name: "No Contest - Standard",
    category: "NO_CONTEST",
    content: "If any beneficiary under this Will, directly or indirectly, contests or attacks this Will or any of its provisions, or conspires with or assists anyone in any such contest, any share or interest given to that beneficiary under this Will is revoked and shall be disposed of as if that contesting beneficiary had predeceased me without issue.",
    description: "Standard no-contest (in terrorem) clause",
  },
  {
    name: "No Contest - With Good Faith Exception",
    category: "NO_CONTEST",
    content: "If any beneficiary under this Will, directly or indirectly, contests or attacks this Will or any of its provisions, any share given to that beneficiary is revoked and shall be disposed of as if that beneficiary had predeceased me. However, this provision shall not apply to a contest brought in good faith based on probable cause that this Will was procured by fraud, duress, or undue influence, or that I lacked testamentary capacity.",
    description: "No-contest clause with good faith exception",
  },

  // ========== FAMILY LAW ==========
  {
    name: "Family Law Act - Ontario",
    category: "FAMILY_LAW",
    province: "ONTARIO",
    content: "I declare that all gifts made in this Will to my {{SPOUSE_RELATIONSHIP}}, {{SPOUSE_NAME}}, are in addition to and not in substitution for any rights my {{SPOUSE_RELATIONSHIP}} may have under the Family Law Act of Ontario, unless my {{SPOUSE_RELATIONSHIP}} elects to receive such statutory rights, in which case the gifts to my {{SPOUSE_RELATIONSHIP}} under this Will shall be revoked and my {{SPOUSE_RELATIONSHIP}} shall not receive any benefit under this Will.",
    description: "Ontario Family Law Act election provision",
    variables: JSON.stringify([
      { name: "SPOUSE_RELATIONSHIP", type: "select", description: "Relationship", options: ["spouse", "husband", "wife"] },
      { name: "SPOUSE_NAME", type: "text", description: "Spouse's name" }
    ]),
  },
  {
    name: "WESA Variation Warning - BC",
    category: "FAMILY_LAW",
    province: "BRITISH_COLUMBIA",
    content: "I am aware that pursuant to section 60 of the Wills, Estates and Succession Act of British Columbia, certain persons may apply to the court to vary the provisions of this Will. I have given consideration to my legal and moral obligations to my spouse and children, and the dispositions in this Will reflect my intentions after such consideration.",
    description: "BC WESA variation acknowledgment",
  },

  // ========== DEFINITIONS ==========
  {
    name: "Definitions - Standard",
    category: "DEFINITIONS",
    content: "In this Will:\n\n(a) \"children\" includes legally adopted children but does not include step-children unless specifically named;\n\n(b) \"issue\" means all lineal descendants of every degree;\n\n(c) \"my Trustee\" includes any trustee or estate trustee acting for the time being, whether original, additional, or substitute;\n\n(d) References to \"survive me\" or \"surviving\" mean surviving by the survivorship period specified in this Will;\n\n(e) Unless the context otherwise requires, words importing the singular include the plural and vice versa, and words importing gender include all genders.",
    description: "Standard interpretation definitions",
  },

  // ========== ATTESTATION ==========
  {
    name: "Attestation - Standard",
    category: "ATTESTATION",
    content: "SIGNED by the Testator, {{TESTATOR_NAME}}, on this _____ day of _______________, 20_____, as and for {{PRONOUN_POSSESSIVE}} Last Will and Testament, in the presence of us, both present at the same time, who, at {{PRONOUN_POSSESSIVE}} request, in {{PRONOUN_POSSESSIVE}} presence, and in the presence of each other, have hereunto subscribed our names as witnesses.\n\n_______________________________\n{{TESTATOR_NAME}}\n\n\nWITNESSES:\n\n_______________________________     _______________________________\nSignature                           Signature\n\n_______________________________     _______________________________\nPrint Name                          Print Name\n\n_______________________________     _______________________________\nAddress                             Address\n\n_______________________________     _______________________________\nCity, Province                      City, Province\n\n_______________________________     _______________________________\nOccupation                          Occupation",
    description: "Standard attestation clause with signature blocks",
    variables: JSON.stringify([
      { name: "TESTATOR_NAME", type: "text", description: "Testator's full name" },
      { name: "PRONOUN_POSSESSIVE", type: "select", description: "Possessive pronoun", options: ["his", "her", "their"] }
    ]),
  },
  {
    name: "Attestation - Ontario",
    category: "ATTESTATION",
    province: "ONTARIO",
    content: "SIGNED, PUBLISHED AND DECLARED by {{TESTATOR_NAME}} as and for {{PRONOUN_POSSESSIVE}} Last Will, on this _____ day of _______________, 20_____, in the presence of us, both present at the same time, who at {{PRONOUN_POSSESSIVE}} request, in {{PRONOUN_POSSESSIVE}} presence, and in the presence of each other, have subscribed our names as witnesses.\n\n_______________________________\n{{TESTATOR_NAME}}\n\n\nWITNESSES (neither of whom is a beneficiary under this Will):\n\nWitness 1:\n\nSignature: _______________________________\n\nPrint Name: _______________________________\n\nAddress: _______________________________\n\nOccupation: _______________________________\n\n\nWitness 2:\n\nSignature: _______________________________\n\nPrint Name: _______________________________\n\nAddress: _______________________________\n\nOccupation: _______________________________",
    description: "Ontario attestation clause with witness note",
    variables: JSON.stringify([
      { name: "TESTATOR_NAME", type: "text", description: "Testator's full name" },
      { name: "PRONOUN_POSSESSIVE", type: "select", description: "Possessive pronoun", options: ["his", "her", "their"] }
    ]),
  },

  // ========== MEMORANDUM OF PERSONAL PROPERTY ==========
  {
    name: "Personal Property Memorandum",
    category: "MEMORANDUM",
    content: "I may leave a written memorandum or list disposing of articles of personal, domestic, and household use or ornament. Any such memorandum or list found among my personal papers at my death, whether or not referred to in this Will, shall be given effect as if it were part of this Will. If no such memorandum is found, my Trustee may distribute such articles as my Trustee sees fit among my beneficiaries.",
    description: "Provision for separate personal property memorandum",
  },
];

// Ontario Will Template
const ontarioTemplate = {
  name: "Ontario Standard Will",
  province: "ONTARIO",
  description: "Standard will template for Ontario with Estate Trustee terminology and Family Law Act provisions",
  isDefault: true,
  sections: [
    {
      sectionType: "PREAMBLE",
      order: 1,
      title: "Preamble",
      content: "I, {{testatorName}}, of the {{cityType}} of {{city}}, in the Province of {{province}}, do hereby declare this to be my Last Will and Testament.",
      isRequired: true,
      variables: JSON.stringify(["testatorName", "cityType", "city", "province"]),
    },
    {
      sectionType: "REVOCATION",
      order: 2,
      title: "Revocation of Prior Wills",
      content: "I hereby revoke all former Wills and Codicils previously made by me.",
      isRequired: true,
    },
    {
      sectionType: "DEFINITIONS",
      order: 3,
      title: "Interpretation",
      content: "In this Will, \"children\" includes legally adopted children but does not include step-children unless specifically named; \"issue\" means all lineal descendants; and references to \"my Estate Trustee\" include any estate trustee acting for the time being.",
      isRequired: true,
    },
    {
      sectionType: "EXECUTOR",
      order: 4,
      title: "Appointment of Estate Trustee",
      content: "I appoint {{primaryExecutor}} to be the Estate Trustee of my Will. If {{primaryExecutor}} is unable or unwilling to act, I appoint {{alternateExecutor}} as my Estate Trustee.",
      isRequired: true,
      variables: JSON.stringify(["primaryExecutor", "alternateExecutor"]),
    },
    {
      sectionType: "GUARDIAN",
      order: 5,
      title: "Appointment of Guardian",
      content: "If at my death any child of mine is a minor, I appoint {{guardianName}} as guardian of the person of my minor children.",
      isRequired: false,
      variables: JSON.stringify(["guardianName"]),
    },
    {
      sectionType: "DEBTS",
      order: 6,
      title: "Payment of Debts and Taxes",
      content: "I direct my Estate Trustee to pay out of my general estate my legally enforceable debts, funeral and testamentary expenses, and all estate, inheritance, and succession duties or taxes payable by reason of my death.",
      isRequired: true,
    },
    {
      sectionType: "SPECIFIC_GIFTS",
      order: 7,
      title: "Specific Gifts",
      content: "{{specificGifts}}",
      isRequired: false,
      variables: JSON.stringify(["specificGifts"]),
    },
    {
      sectionType: "RESIDUE",
      order: 8,
      title: "Residuary Estate",
      content: "I give all the rest, residue and remainder of my estate to {{residuaryBeneficiaries}}.",
      isRequired: true,
      variables: JSON.stringify(["residuaryBeneficiaries"]),
    },
    {
      sectionType: "TRUSTS",
      order: 9,
      title: "Trust Provisions",
      content: "{{trustProvisions}}",
      isRequired: false,
      variables: JSON.stringify(["trustProvisions"]),
    },
    {
      sectionType: "SURVIVORSHIP",
      order: 10,
      title: "Survivorship",
      content: "If any beneficiary under this Will fails to survive me by thirty (30) days, such beneficiary shall be deemed to have predeceased me for all purposes of this Will.",
      isRequired: true,
    },
    {
      sectionType: "POWERS",
      order: 11,
      title: "Estate Trustee Powers",
      content: "In addition to all powers conferred by law, my Estate Trustee shall have power to sell, invest, and manage my estate, make tax elections, employ professionals, and distribute in kind.",
      isRequired: true,
    },
    {
      sectionType: "FAMILY_LAW",
      order: 12,
      title: "Family Law Act",
      content: "Any gifts to my spouse under this Will are in addition to, not in substitution for, any rights under the Family Law Act of Ontario, unless my spouse elects otherwise.",
      isRequired: false,
    },
    {
      sectionType: "ATTESTATION",
      order: 13,
      title: "Signature and Attestation",
      content: "SIGNED by {{testatorName}} on this _____ day of _______________, 20_____, in the presence of us, both present at the same time, who have subscribed our names as witnesses.",
      isRequired: true,
      variables: JSON.stringify(["testatorName"]),
    },
  ],
};

async function main() {
  console.log("Seeding database with comprehensive clause library...\n");

  // Create system clauses
  let created = 0;
  let existing = 0;

  for (const clause of systemClauses) {
    const existingClause = await prisma.clause.findFirst({
      where: {
        name: clause.name,
        isSystemClause: true,
      },
    });

    if (!existingClause) {
      await prisma.clause.create({
        data: {
          name: clause.name,
          category: clause.category,
          province: clause.province || null,
          content: clause.content,
          description: clause.description,
          variables: clause.variables || null,
          isSystemClause: true,
        },
      });
      console.log(`  Created clause: ${clause.name}`);
      created++;
    } else {
      // Update existing clause with new content
      await prisma.clause.update({
        where: { id: existingClause.id },
        data: {
          content: clause.content,
          description: clause.description,
          variables: clause.variables || null,
        },
      });
      console.log(`  Updated clause: ${clause.name}`);
      existing++;
    }
  }

  console.log(`\nClauses: ${created} created, ${existing} updated`);
  console.log(`Total: ${systemClauses.length} system clauses\n`);

  // Create Ontario Will Template
  console.log("Creating will templates...\n");

  const existingTemplate = await prisma.willTemplate.findFirst({
    where: { name: ontarioTemplate.name },
  });

  if (!existingTemplate) {
    const template = await prisma.willTemplate.create({
      data: {
        name: ontarioTemplate.name,
        province: ontarioTemplate.province,
        description: ontarioTemplate.description,
        isDefault: ontarioTemplate.isDefault,
        isActive: true,
      },
    });

    // Create template sections
    for (const section of ontarioTemplate.sections) {
      await prisma.willTemplateSection.create({
        data: {
          templateId: template.id,
          sectionType: section.sectionType,
          order: section.order,
          title: section.title,
          content: section.content,
          isRequired: section.isRequired,
          variables: section.variables || null,
        },
      });
    }

    console.log(`  Created template: ${ontarioTemplate.name} with ${ontarioTemplate.sections.length} sections`);
  } else {
    console.log(`  Template already exists: ${ontarioTemplate.name}`);
  }

  console.log("\n========================================");
  console.log("Database seeding completed!");
  console.log("========================================\n");

  // Print summary by category
  const categories = Array.from(new Set(systemClauses.map(c => c.category)));
  console.log("Clause Categories:");
  for (const category of categories.sort()) {
    const count = systemClauses.filter(c => c.category === category).length;
    console.log(`  ${category}: ${count} clauses`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
