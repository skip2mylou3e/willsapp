"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Edit, Trash2, FileText } from "lucide-react";

interface Will {
  id: string;
  type: string;
  status: string;
  province: string;
  willDate: string | null;
  createdAt: string;
  updatedAt: string;
  client: {
    id: string;
    firstName: string;
    lastName: string;
    fileNumber: string | null;
  };
  executors: Array<{
    id: string;
    firstName: string | null;
    lastName: string | null;
    type: string;
    relationship: string | null;
  }>;
  beneficiaries: Array<{
    id: string;
    firstName: string | null;
    lastName: string | null;
    organizationName: string | null;
    isOrganization: boolean;
    type: string;
    relationship: string | null;
  }>;
  guardians: Array<{
    id: string;
    firstName: string | null;
    lastName: string | null;
    type: string;
  }>;
  documents: Array<{
    id: string;
    name: string;
    fileName: string;
    createdAt: string;
  }>;
}

export default function WillDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [will, setWill] = useState<Will | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      fetchWill(params.id as string);
    }
  }, [params.id]);

  async function fetchWill(id: string) {
    try {
      const response = await fetch(`/api/wills/${id}`);
      if (response.ok) {
        const data = await response.json();
        setWill(data);
      } else {
        setError("Will not found");
      }
    } catch (err) {
      setError("Failed to load will");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleGeneratePDF() {
    setGenerating(true);
    try {
      const response = await fetch(`/api/wills/${params.id}/generate`, {
        method: "POST",
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `will_${will?.client.lastName.toLowerCase()}_${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        // Refresh to show new document
        fetchWill(params.id as string);
      } else {
        alert("Failed to generate PDF");
      }
    } catch {
      alert("Failed to generate PDF");
    } finally {
      setGenerating(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this will? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/wills/${params.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/dashboard/wills");
      } else {
        alert("Failed to delete will");
      }
    } catch {
      alert("Failed to delete will");
    }
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      DRAFT: "bg-yellow-100 text-yellow-800",
      REVIEW: "bg-blue-100 text-blue-800",
      SIGNED: "bg-green-100 text-green-800",
      REVOKED: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-slate-100 text-slate-800";
  };

  const getExecutorLabel = (province: string) => {
    if (province === "ONTARIO") return "Estate Trustee";
    if (province === "QUEBEC") return "Liquidator";
    return "Executor";
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading...</div>;
  }

  if (error || !will) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || "Will not found"}</p>
        <Link href="/dashboard/wills" className="text-slate-900 hover:underline">
          Back to Wills
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/wills" className="text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Will for {will.client.firstName} {will.client.lastName}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(will.status)}`}>
                {will.status}
              </span>
              <span className="text-slate-500 text-sm">
                {will.type.replace("_", " ")} - {will.province.replace("_", " ")}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleGeneratePDF}
            disabled={generating}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {generating ? "Generating..." : "Generate PDF"}
          </button>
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
        <div className="lg:col-span-2 space-y-6">
          {/* Client Info */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Testator</h2>
            <Link
              href={`/dashboard/clients/${will.client.id}`}
              className="text-slate-900 hover:underline font-medium"
            >
              {will.client.firstName} {will.client.lastName}
            </Link>
            {will.client.fileNumber && (
              <p className="text-slate-500 text-sm">File: {will.client.fileNumber}</p>
            )}
          </div>

          {/* Executors */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              {getExecutorLabel(will.province)}s
            </h2>
            {will.executors.length === 0 ? (
              <p className="text-slate-500">No {getExecutorLabel(will.province).toLowerCase()}s designated</p>
            ) : (
              <ul className="space-y-3">
                {will.executors.map((exec) => (
                  <li key={exec.id} className="flex justify-between items-center">
                    <div>
                      <span className="text-slate-900 font-medium">
                        {exec.firstName} {exec.lastName}
                      </span>
                      {exec.relationship && (
                        <span className="text-slate-500 text-sm ml-2">({exec.relationship})</span>
                      )}
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      exec.type === "PRIMARY" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
                    }`}>
                      {exec.type}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Beneficiaries */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Beneficiaries</h2>
            {will.beneficiaries.length === 0 ? (
              <p className="text-slate-500">No beneficiaries designated</p>
            ) : (
              <ul className="space-y-3">
                {will.beneficiaries.map((ben) => (
                  <li key={ben.id} className="flex justify-between items-center">
                    <div>
                      <span className="text-slate-900 font-medium">
                        {ben.isOrganization ? ben.organizationName : `${ben.firstName} ${ben.lastName}`}
                      </span>
                      {ben.relationship && (
                        <span className="text-slate-500 text-sm ml-2">({ben.relationship})</span>
                      )}
                    </div>
                    <span className="px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-600">
                      {ben.type}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Guardians */}
          {will.guardians.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Guardians</h2>
              <ul className="space-y-3">
                {will.guardians.map((guardian) => (
                  <li key={guardian.id} className="flex justify-between items-center">
                    <span className="text-slate-900 font-medium">
                      {guardian.firstName} {guardian.lastName}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      guardian.type === "PRIMARY" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
                    }`}>
                      {guardian.type}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Will Details */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Details</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-slate-500">Type</dt>
                <dd className="text-slate-900">{will.type.replace("_", " ")}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Province</dt>
                <dd className="text-slate-900">{will.province.replace("_", " ")}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Will Date</dt>
                <dd className="text-slate-900">
                  {will.willDate ? new Date(will.willDate).toLocaleDateString() : "Not set"}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Created</dt>
                <dd className="text-slate-900">{new Date(will.createdAt).toLocaleDateString()}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Last Updated</dt>
                <dd className="text-slate-900">{new Date(will.updatedAt).toLocaleDateString()}</dd>
              </div>
            </dl>
          </div>

          {/* Generated Documents */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Documents</h2>
            {will.documents.length === 0 ? (
              <p className="text-slate-500 text-sm">No documents generated yet</p>
            ) : (
              <ul className="space-y-2">
                {will.documents.map((doc) => (
                  <li key={doc.id}>
                    <div className="flex items-center gap-2 p-2 rounded hover:bg-slate-50">
                      <FileText className="w-4 h-4 text-slate-400" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-slate-900 truncate">{doc.name}</div>
                        <div className="text-xs text-slate-500">
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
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
