"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const categories = [
  "REVOCATION",
  "EXECUTOR",
  "BENEFICIARY",
  "GIFT",
  "TRUST",
  "GUARDIAN",
  "FUNERAL",
  "DEBT",
  "GENERAL",
];

const provinces = [
  { value: "", label: "All Provinces" },
  { value: "ONTARIO", label: "Ontario" },
  { value: "BRITISH_COLUMBIA", label: "British Columbia" },
  { value: "ALBERTA", label: "Alberta" },
  { value: "QUEBEC", label: "Quebec" },
  { value: "MANITOBA", label: "Manitoba" },
  { value: "SASKATCHEWAN", label: "Saskatchewan" },
  { value: "NOVA_SCOTIA", label: "Nova Scotia" },
  { value: "NEW_BRUNSWICK", label: "New Brunswick" },
  { value: "NEWFOUNDLAND", label: "Newfoundland" },
  { value: "PEI", label: "Prince Edward Island" },
];

export default function NewClausePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      category: formData.get("category"),
      province: formData.get("province") || null,
      content: formData.get("content"),
      description: formData.get("description") || null,
    };

    try {
      const response = await fetch("/api/clauses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to create clause");
      }

      router.push("/dashboard/clauses");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create clause");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <Link
        href="/dashboard/clauses"
        className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Clauses
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mb-6">New Clause</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Clause Name *
              </label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g., Standard Revocation Clause"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  name="category"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Province (Optional)
                </label>
                <select
                  name="province"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
                >
                  {provinces.map((prov) => (
                    <option key={prov.value} value={prov.value}>
                      {prov.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Description
              </label>
              <input
                type="text"
                name="description"
                placeholder="Brief description of when to use this clause"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Clause Content *
              </label>
              <textarea
                name="content"
                required
                rows={10}
                placeholder="Enter the clause text here. Use [VARIABLE_NAME] for variables that will be replaced."
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 font-mono text-sm"
              />
              <p className="text-sm text-slate-500 mt-1">
                Tip: Use placeholders like [CLIENT_NAME], [EXECUTOR_NAME], etc. for variable content.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Clause"}
          </button>
          <Link
            href="/dashboard/clauses"
            className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
