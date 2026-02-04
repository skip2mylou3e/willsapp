"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WillWizard, ClientOption } from "@/components/will-builder/will-wizard";

export default function NewWillPage() {
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClients();
  }, []);

  async function fetchClients() {
    try {
      const response = await fetch("/api/clients?include=family,assets,debts");
      if (response.ok) {
        const data = await response.json();
        // Transform the data to match ClientOption interface
        const transformedClients: ClientOption[] = data.map((client: any) => ({
          id: client.id,
          firstName: client.firstName,
          middleName: client.middleName,
          lastName: client.lastName,
          fileNumber: client.fileNumber,
          province: client.province,
          maritalStatus: client.maritalStatus,
          aliases: client.aliases,
          dateOfBirth: client.dateOfBirth,
          address: client.address,
          city: client.city,
          postalCode: client.postalCode,
          citizenship: client.citizenship,
          occupation: client.occupation,
          email: client.email,
          phone: client.phone,
          spouseName: client.spouseName,
          capacityConfirmed: client.capacityConfirmed,
          familyMembers: (client.familyMembers || []).map((fm: any) => ({
            id: fm.id,
            firstName: fm.firstName,
            lastName: fm.lastName,
            middleName: fm.middleName,
            relationship: fm.relationship,
            isDeceased: fm.isDeceased,
            dateOfBirth: fm.dateOfBirth,
            address: fm.address,
            city: fm.city,
            province: fm.province,
            email: fm.email,
            phone: fm.phone,
          })),
          assets: (client.assets || []).map((a: any) => ({
            id: a.id,
            type: a.type,
            description: a.description,
            estimatedValue: a.estimatedValue,
            location: a.location,
            accountNumber: a.accountNumber,
            institution: a.institution,
            isJointOwned: a.isJointOwned,
            jointOwnerName: a.jointOwnerName,
          })),
          debts: (client.debts || []).map((d: any) => ({
            id: d.id,
            type: d.type,
            description: d.description,
            amount: d.amount,
            creditor: d.creditor,
          })),
        }));
        setClients(transformedClients);
      }
    } catch (error) {
      console.error("Failed to fetch clients:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <Link
          href="/dashboard/wills"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Wills
        </Link>
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <p className="text-slate-500">Loading clients...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/dashboard/wills"
        className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Wills
      </Link>

      <WillWizard clients={clients} />
    </div>
  );
}
