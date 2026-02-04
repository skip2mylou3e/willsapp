"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Copy, Trash2 } from "lucide-react";

interface Clause {
  id: string;
  name: string;
  category: string;
  province: string | null;
  content: string;
  description: string | null;
  isSystemClause: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function ClauseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [clause, setClause] = useState<Clause | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchClause(params.id as string);
    }
  }, [params.id]);

  async function fetchClause(id: string) {
    try {
      const response = await fetch(`/api/clauses`);
      if (response.ok) {
        const clauses = await response.json();
        const found = clauses.find((c: Clause) => c.id === id);
        if (found) {
          setClause(found);
        } else {
          setError("Clause not found");
        }
      } else {
        setError("Failed to load clause");
      }
    } catch {
      setError("Failed to load clause");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (clause) {
      navigator.clipboard.writeText(clause.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleDelete() {
    if (!clause || clause.isSystemClause) return;

    if (!confirm("Are you sure you want to delete this clause?")) {
      return;
    }

    try {
      const response = await fetch(`/api/clauses/${params.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/dashboard/clauses");
      } else {
        alert("Failed to delete clause");
      }
    } catch {
      alert("Failed to delete clause");
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading...</div>;
  }

  if (error || !clause) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || "Clause not found"}</p>
        <Link href="/dashboard/clauses" className="text-slate-900 hover:underline">
          Back to Clauses
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/dashboard/clauses"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Clauses
        </Link>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
          >
            <Copy className="w-4 h-4" />
            {copied ? "Copied!" : "Copy"}
          </button>
          {!clause.isSystemClause && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">{clause.name}</h1>
          <div className="flex gap-2">
            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded">
              {clause.category}
            </span>
            {clause.province && (
              <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-xs rounded">
                {clause.province.replace("_", " ")}
              </span>
            )}
            {clause.isSystemClause && (
              <span className="px-2 py-0.5 bg-green-100 text-green-600 text-xs rounded">
                System
              </span>
            )}
          </div>
        </div>

        {clause.description && (
          <div className="mb-6">
            <h2 className="text-sm font-medium text-slate-500 mb-1">Description</h2>
            <p className="text-slate-700">{clause.description}</p>
          </div>
        )}

        <div>
          <h2 className="text-sm font-medium text-slate-500 mb-2">Content</h2>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <pre className="whitespace-pre-wrap text-slate-800 font-mono text-sm">
              {clause.content}
            </pre>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-200 text-sm text-slate-500">
          <p>Created: {new Date(clause.createdAt).toLocaleDateString()}</p>
          <p>Last updated: {new Date(clause.updatedAt).toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
}
