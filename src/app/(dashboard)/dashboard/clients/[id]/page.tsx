"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit, FileText, Plus, Trash2 } from "lucide-react";

interface Client {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  province: string;
  postalCode: string | null;
  dateOfBirth: string | null;
  maritalStatus: string;
  occupation: string | null;
  fileNumber: string | null;
  notes: string | null;
  createdAt: string;
  wills: Array<{
    id: string;
    type: string;
    status: string;
    province: string;
    updatedAt: string;
  }>;
  familyMembers: Array<{
    id: string;
    firstName: string;
    lastName: string;
    relationship: string;
  }>;
}

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      fetchClient(params.id as string);
    }
  }, [params.id]);

  async function fetchClient(id: string) {
    try {
      const response = await fetch(`/api/clients/${id}`);
      if (response.ok) {
        const data = await response.json();
        setClient(data);
      } else {
        setError("Client not found");
      }
    } catch (err) {
      setError("Failed to load client");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this client? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/clients/${params.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/dashboard/clients");
      } else {
        alert("Failed to delete client");
      }
    } catch {
      alert("Failed to delete client");
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading...</div>;
  }

  if (error || !client) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || "Client not found"}</p>
        <Link href="/dashboard/clients" className="text-slate-900 hover:underline">
          Back to Clients
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/clients"
            className="text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {client.firstName} {client.middleName ? `${client.middleName} ` : ""}{client.lastName}
            </h1>
            {client.fileNumber && (
              <p className="text-slate-500">File: {client.fileNumber}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/clients/${client.id}/edit`}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
          >
            <Edit className="w-4 h-4" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Personal Information</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-slate-500">Full Name</dt>
                <dd className="text-slate-900">
                  {client.firstName} {client.middleName} {client.lastName}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Date of Birth</dt>
                <dd className="text-slate-900">
                  {client.dateOfBirth ? new Date(client.dateOfBirth).toLocaleDateString() : "-"}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Marital Status</dt>
                <dd className="text-slate-900">{client.maritalStatus.replace("_", " ")}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Occupation</dt>
                <dd className="text-slate-900">{client.occupation || "-"}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Contact Information</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-slate-500">Email</dt>
                <dd className="text-slate-900">{client.email || "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Phone</dt>
                <dd className="text-slate-900">{client.phone || "-"}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-sm text-slate-500">Address</dt>
                <dd className="text-slate-900">
                  {client.address ? (
                    <>
                      {client.address}<br />
                      {client.city}, {client.province} {client.postalCode}
                    </>
                  ) : "-"}
                </dd>
              </div>
            </dl>
          </div>

          {client.notes && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Notes</h2>
              <p className="text-slate-600 whitespace-pre-wrap">{client.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Wills */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Wills</h2>
              <Link
                href={`/dashboard/wills/new?clientId=${client.id}`}
                className="text-slate-600 hover:text-slate-900"
              >
                <Plus className="w-5 h-5" />
              </Link>
            </div>
            {client.wills.length === 0 ? (
              <p className="text-slate-500 text-sm">No wills yet</p>
            ) : (
              <ul className="space-y-2">
                {client.wills.map((will) => (
                  <li key={will.id}>
                    <Link
                      href={`/dashboard/wills/${will.id}`}
                      className="flex items-center gap-2 p-2 rounded hover:bg-slate-50"
                    >
                      <FileText className="w-4 h-4 text-slate-400" />
                      <div className="flex-1">
                        <div className="text-sm text-slate-900">{will.type.replace("_", " ")}</div>
                        <div className="text-xs text-slate-500">{will.status}</div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Family Members */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Family Members</h2>
            {client.familyMembers.length === 0 ? (
              <p className="text-slate-500 text-sm">No family members added</p>
            ) : (
              <ul className="space-y-2">
                {client.familyMembers.map((member) => (
                  <li key={member.id} className="text-sm">
                    <span className="text-slate-900">{member.firstName} {member.lastName}</span>
                    <span className="text-slate-500 ml-2">({member.relationship})</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
