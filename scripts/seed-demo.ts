/**
 * Seed demo data for testing the wills app
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding demo data...\n");

  // Create demo user
  const passwordHash = await bcrypt.hash("demo123", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@willsapp.com" },
    update: {},
    create: {
      email: "demo@willsapp.com",
      passwordHash,
      firstName: "Demo",
      lastName: "Lawyer",
      role: "LAWYER",
    },
  });
  console.log("✅ Demo user created: demo@willsapp.com / demo123");

  // Create demo client
  const client = await prisma.client.upsert({
    where: { id: "demo-client-1" },
    update: {},
    create: {
      id: "demo-client-1",
      userId: user.id,
      fileNumber: "2024-001",
      firstName: "Margaret",
      middleName: "Elizabeth",
      lastName: "Thompson",
      preferredName: "Peggy",
      aliases: "Peggy Thompson",
      dateOfBirth: new Date("1955-06-15"),
      email: "margaret.thompson@email.com",
      phone: "416-555-1234",
      address: "456 Maple Grove Drive",
      city: "Toronto",
      province: "ONTARIO",
      postalCode: "M5V 2T6",
      occupation: "Retired Teacher",
      maritalStatus: "WIDOWED",
      citizenship: "Canadian",
      capacityConfirmed: true,
      notes: "Long-time client. Husband passed away in 2020.",
    },
  });
  console.log("✅ Demo client created: Margaret Elizabeth Thompson");

  // Create family members
  const familyMembers = await Promise.all([
    prisma.familyMember.upsert({
      where: { id: "fm-son" },
      update: {},
      create: {
        id: "fm-son",
        clientId: client.id,
        firstName: "Robert",
        middleName: "James",
        lastName: "Thompson",
        relationship: "SON",
        dateOfBirth: new Date("1980-03-22"),
        email: "robert.thompson@email.com",
        phone: "416-555-2345",
        address: "123 Oak Street",
        city: "Toronto",
        province: "ONTARIO",
      },
    }),
    prisma.familyMember.upsert({
      where: { id: "fm-daughter" },
      update: {},
      create: {
        id: "fm-daughter",
        clientId: client.id,
        firstName: "Sarah",
        middleName: "Anne",
        lastName: "Thompson-Williams",
        relationship: "DAUGHTER",
        dateOfBirth: new Date("1982-08-10"),
        email: "sarah.williams@email.com",
        phone: "905-555-3456",
        address: "789 Birch Lane",
        city: "Mississauga",
        province: "ONTARIO",
      },
    }),
    prisma.familyMember.upsert({
      where: { id: "fm-grandson" },
      update: {},
      create: {
        id: "fm-grandson",
        clientId: client.id,
        firstName: "Lucas",
        middleName: "William",
        lastName: "Thompson",
        relationship: "GRANDCHILD",
        dateOfBirth: new Date("2012-05-18"),
        address: "123 Oak Street",
        city: "Toronto",
        province: "ONTARIO",
      },
    }),
    prisma.familyMember.upsert({
      where: { id: "fm-granddaughter" },
      update: {},
      create: {
        id: "fm-granddaughter",
        clientId: client.id,
        firstName: "Emma",
        middleName: "Grace",
        lastName: "Thompson",
        relationship: "GRANDCHILD",
        dateOfBirth: new Date("2014-11-03"),
        address: "123 Oak Street",
        city: "Toronto",
        province: "ONTARIO",
      },
    }),
    prisma.familyMember.upsert({
      where: { id: "fm-brother" },
      update: {},
      create: {
        id: "fm-brother",
        clientId: client.id,
        firstName: "Michael",
        middleName: "David",
        lastName: "Thompson",
        relationship: "SIBLING",
        dateOfBirth: new Date("1958-02-28"),
        address: "456 Cedar Road",
        city: "Ottawa",
        province: "ONTARIO",
      },
    }),
  ]);
  console.log("✅ Family members created: 5 members");

  // Create assets
  await Promise.all([
    prisma.asset.upsert({
      where: { id: "asset-home" },
      update: {},
      create: {
        id: "asset-home",
        clientId: client.id,
        type: "REAL_ESTATE",
        description: "Principal Residence - 456 Maple Grove Drive, Toronto",
        estimatedValue: 1850000,
        location: "Toronto, Ontario",
      },
    }),
    prisma.asset.upsert({
      where: { id: "asset-cottage" },
      update: {},
      create: {
        id: "asset-cottage",
        clientId: client.id,
        type: "REAL_ESTATE",
        description: "Cottage - Lot 15, Concession 3, Muskoka",
        estimatedValue: 650000,
        location: "Muskoka, Ontario",
      },
    }),
    prisma.asset.upsert({
      where: { id: "asset-rrsp" },
      update: {},
      create: {
        id: "asset-rrsp",
        clientId: client.id,
        type: "RRSP",
        description: "RRSP - TD Waterhouse",
        estimatedValue: 425000,
        institution: "TD Waterhouse",
        accountNumber: "****4521",
      },
    }),
    prisma.asset.upsert({
      where: { id: "asset-tfsa" },
      update: {},
      create: {
        id: "asset-tfsa",
        clientId: client.id,
        type: "TFSA",
        description: "TFSA - RBC",
        estimatedValue: 88000,
        institution: "RBC Royal Bank",
        accountNumber: "****7832",
      },
    }),
    prisma.asset.upsert({
      where: { id: "asset-investments" },
      update: {},
      create: {
        id: "asset-investments",
        clientId: client.id,
        type: "INVESTMENTS",
        description: "Non-registered Investment Account",
        estimatedValue: 320000,
        institution: "Scotia iTRADE",
      },
    }),
    prisma.asset.upsert({
      where: { id: "asset-jewelry" },
      update: {},
      create: {
        id: "asset-jewelry",
        clientId: client.id,
        type: "PERSONAL_PROPERTY",
        description: "Diamond engagement ring and antique jewelry collection",
        estimatedValue: 45000,
      },
    }),
    prisma.asset.upsert({
      where: { id: "asset-vehicle" },
      update: {},
      create: {
        id: "asset-vehicle",
        clientId: client.id,
        type: "VEHICLE",
        description: "2022 Toyota Camry",
        estimatedValue: 32000,
      },
    }),
  ]);
  console.log("✅ Assets created: 7 assets (~$3.4M total)");

  // Create debts
  await prisma.debt.upsert({
    where: { id: "debt-loc" },
    update: {},
    create: {
      id: "debt-loc",
      clientId: client.id,
      type: "LINE_OF_CREDIT",
      description: "Home Equity Line of Credit",
      amount: 45000,
      creditor: "TD Bank",
    },
  });
  console.log("✅ Debts created: 1 debt ($45K)");

  console.log("\n" + "=".repeat(50));
  console.log("🎉 Demo data seeded successfully!");
  console.log("=".repeat(50));
  console.log("\n📧 Login credentials:");
  console.log("   Email: demo@willsapp.com");
  console.log("   Password: demo123");
  console.log("\n👤 Demo client: Margaret Elizabeth Thompson");
  console.log("   - 5 family members");
  console.log("   - 7 assets (~$3.4M)");
  console.log("   - Ready to create a will\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
