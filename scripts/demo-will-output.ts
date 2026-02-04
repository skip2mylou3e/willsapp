/**
 * Demo script to show a fully populated will document output
 * Run with: npx ts-node scripts/demo-will-output.ts
 */

import { generateWillDocument, type WillGenerationData } from "../src/lib/documents/will-templates";

// Sample data for a comprehensive will
const sampleWillData: WillGenerationData = {
  testator: {
    fullName: "Margaret Elizabeth Thompson",
    address: "456 Maple Grove Drive",
    city: "Toronto",
    province: "ONTARIO",
    postalCode: "M5V 2T6",
    occupation: "Retired Teacher",
    maritalStatus: "WIDOWED",
    aliases: "Peggy Thompson",
  },

  willDate: new Date("2024-03-15"),
  commonDisasterDays: 30,
  revokesPriorWills: true,

  executors: [
    {
      name: "Robert James Thompson",
      address: "123 Oak Street",
      city: "Toronto",
      province: "Ontario",
      type: "PRIMARY",
      isCorporate: false,
      canActAlone: true,
      canDelegate: true,
      powers: {
        sell: true,
        invest: true,
        borrow: true,
        carryOnBusiness: false,
        makeTaxElections: true,
        distributeInKind: true,
        employAgents: true,
        digitalAssetAccess: true,
      },
      compensation: {
        type: "STANDARD_TARIFF",
      },
    },
    {
      name: "Sarah Anne Thompson-Williams",
      address: "789 Birch Lane",
      city: "Mississauga",
      province: "Ontario",
      type: "ALTERNATE",
      isCorporate: false,
      canActAlone: true,
      canDelegate: false,
      powers: {
        sell: true,
        invest: true,
        borrow: false,
        carryOnBusiness: false,
        makeTaxElections: true,
        distributeInKind: true,
        employAgents: true,
        digitalAssetAccess: true,
      },
      compensation: {
        type: "STANDARD_TARIFF",
      },
    },
  ],

  guardians: [
    {
      name: "Michael David Thompson",
      address: "456 Cedar Road, Ottawa, Ontario",
      type: "PRIMARY",
      guardianFor: "my minor grandchildren, Emma and Lucas",
      wishes: {
        religion: "I wish for my grandchildren to be raised in the Anglican faith and to attend church regularly.",
        education: "I wish for my grandchildren to attend public school and to be encouraged to pursue post-secondary education.",
        location: "I prefer that my grandchildren remain in Ontario, close to their extended family.",
        other: "I wish for my grandchildren to maintain close relationships with all members of our family.",
      },
    },
    {
      name: "Jennifer Lynn Morrison",
      type: "ALTERNATE",
      guardianFor: "my minor grandchildren",
    },
  ],

  specificGifts: [
    {
      beneficiaryName: "Robert James Thompson",
      beneficiaryRelationship: "Son",
      giftType: "REAL_PROPERTY",
      description: "my cottage property",
      propertyAddress: "Lot 15, Concession 3, Township of Muskoka, Ontario (PIN: 12345-6789)",
      conditions: "This gift is made on the condition that my son maintains the property in good condition and that it remains available for use by all family members for at least ten (10) years following my death.",
    },
    {
      beneficiaryName: "Sarah Anne Thompson-Williams",
      beneficiaryRelationship: "Daughter",
      giftType: "CASH",
      description: "cash bequest",
      amount: 100000,
    },
    {
      beneficiaryName: "Emma Grace Thompson",
      beneficiaryRelationship: "Granddaughter",
      giftType: "SPECIFIC_ASSET",
      description: "my diamond engagement ring and my collection of antique jewelry",
      alternateDisposition: "pass to my daughter Sarah Anne Thompson-Williams",
    },
    {
      beneficiaryName: "Lucas William Thompson",
      beneficiaryRelationship: "Grandson",
      giftType: "SPECIFIC_ASSET",
      description: "my late husband's gold pocket watch and cufflink collection",
    },
    {
      beneficiaryName: "Toronto General Hospital Foundation",
      giftType: "CHARITABLE",
      description: "charitable donation",
      amount: 25000,
      charityNumber: "10796 5765 RR0001",
    },
    {
      beneficiaryName: "University of Toronto",
      giftType: "CHARITABLE",
      description: "to establish a bursary for students in the Faculty of Education",
      amount: 50000,
      charityNumber: "10816 0820 RR0001",
      conditions: "This gift shall be used to establish the 'Margaret Thompson Education Bursary' for students demonstrating financial need in the Faculty of Education",
    },
  ],

  residuaryBeneficiaries: [
    {
      name: "Robert James Thompson",
      relationship: "Son",
      percentage: 40,
      distributionMethod: "PER_STIRPES",
      alternateDisposition: "this share shall pass to his children, my grandchildren, in equal shares",
    },
    {
      name: "Sarah Anne Thompson-Williams",
      relationship: "Daughter",
      percentage: 40,
      distributionMethod: "PER_STIRPES",
      alternateDisposition: "this share shall pass to her children, my grandchildren, in equal shares",
    },
    {
      name: "Canadian Cancer Society",
      percentage: 20,
      distributionMethod: "PER_CAPITA",
    },
  ],

  trusts: [
    {
      name: "Thompson Grandchildren's Education Trust",
      type: "MINOR_CHILD",
      beneficiaries: "Emma Grace Thompson and Lucas William Thompson, my grandchildren",
      trusteeName: "Robert James Thompson",
      distributionAge: 25,
      staggeredDistribution: "one-third (1/3) of the capital when the beneficiary attains age 21, one-half (1/2) of the remaining capital at age 25, and the balance at age 30",
      isHensonTrust: false,
      incomeDistribution: "DISCRETIONARY",
      capitalEncroachment: "My Trustee may, in their absolute discretion, pay or apply any part of the capital of this trust for the education, maintenance, advancement, or general welfare of the beneficiary, having regard to the beneficiary's other resources.",
      remainderBeneficiaries: "the surviving beneficiaries of this trust, or if none, to my residuary beneficiaries",
    },
  ],

  specialProvisions: {
    digitalAssets: "I authorize my Estate Trustee to access, manage, and dispose of all my digital assets, including but not limited to: email accounts (Gmail, Outlook), social media accounts (Facebook, LinkedIn), cloud storage (Google Drive, iCloud), online banking and investment accounts, and any cryptocurrency holdings. I direct my Estate Trustee to close my social media accounts after notifying my family and friends of my passing. My digital photographs and documents stored in cloud services shall be preserved and distributed to my children.",
    noContestClause: true,
    petProvisions: "I have a beloved cat named 'Whiskers' and a dog named 'Buddy'. I direct that they be cared for with love and compassion.",
    petCaretaker: "my neighbour, Patricia Morrison of 458 Maple Grove Drive, Toronto",
    petCareFund: 15000,
    businessSuccession: undefined,
    customClauses: [
      "FAMILY HEIRLOOMS: I direct that my family photograph albums and home videos be preserved and shared equally among my children. These items have significant sentimental value and should remain within the family.",
    ],
  },

  funeral: {
    preference: "CREMATION",
    location: "scattered at our family cottage on Lake Muskoka, where I spent many happy summers with my late husband and children",
    organDonation: true,
    memorialWishes: "I prefer a small, private memorial service at our family church, St. Andrew's Anglican Church in Toronto. In lieu of flowers, I request that donations be made to the Canadian Cancer Society or Toronto General Hospital Foundation.",
    instructions: "I wish for my memorial service to be a celebration of life rather than a somber occasion. I would like my favourite hymns to be sung, including 'Amazing Grace' and 'How Great Thou Art'. A reception may be held at the family home following the service.",
  },
};

// Generate and output the will
const willDocument = generateWillDocument(sampleWillData);

console.log("\n" + "=".repeat(80));
console.log("DEMO: FULLY POPULATED WILL DOCUMENT OUTPUT");
console.log("=".repeat(80) + "\n");
console.log(willDocument);
