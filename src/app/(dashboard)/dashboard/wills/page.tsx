"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, FileText, ChevronRight } from "lucide-react";

interface Will {
  id: string;
  type: string;
  status: string;
  province: string;
  title: string | null;
  willDate: string | null;
  updatedAt: string;
  client: {
    id: string;
    firstName: string;
    lastName: string;
    fileNumber: string | null;
  };
  _count: {
    executors: number;
    beneficiaries: number;
    documents: number;
  };
}

export default function WillsPage() {
  const [wills, setWills] = useState<Will[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchWills();
  }, []);

  async function fetchWills() {
    try {
      const response = await fetch("/api/wills");
      if (response.ok) {
        const data = await response.json();
        setWills(data);
      }
    } catch (error) {
      console.error("Failed to fetch wills:", error);
    } finally {
      setLoading(false);
    }
  }

  const filteredWills = wills.filter((will) => {
    const searchLower = search.toLowerCase();
    return (
      will.client.firstName.toLowerCase().includes(searchLower) ||
      will.client.lastName.toLowerCase().includes(searchLower) ||
      will.client.fileNumber?.toLowerCase().includes(searchLower) ||
      will.title?.toLowerCase().includes(searchLower)
    );
  });

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      DRAFT: "bg-yellow-100 text-yellow-800",
      REVIEW: "bg-blue-100 text-blue-800",
      SIGNED: "bg-green-100 text-green-800",
      REVOKED: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-slate-100 text-slate-800";
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Wills</h1>
        <Link
          href="/dashboard/wills/new"
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm sm:text-base"
        >
          <Plus className="w-4 h-4" />
          New Will
        </Link>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search wills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : filteredWills.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">
            {search ? "No wills found matching your search" : "No wills yet"}
          </p>
          {!search && (
            <Link
              href="/dashboard/wills/new"
              className="inline-block mt-4 text-slate-900 font-medium hover:underline"
            >
              Create your first will
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Mobile card view */}
          <div className="lg:hidden space-y-3">
            {filteredWills.map((will) => (
              <Link
                key={will.id}
                href={`/dashboard/wills/${will.id}`}
                className="block bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-slate-900 truncate">
                        {will.client.firstName} {will.client.lastName}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(will.status)}`}>
                        {will.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500">
                      {will.type.replace("_", " ")} • {will.province.replace("_", " ")}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Updated {new Date(will.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 ml-4 flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop table view */}
          <div className="hidden lg:block bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Client</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Type</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Province</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Status</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredWills.map((will) => (
                  <tr key={will.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <Link
                        href={`/dashboard/wills/${will.id}`}
                        className="text-slate-900 font-medium hover:underline"
                      >
                        {will.client.firstName} {will.client.lastName}
                      </Link>
                      {will.client.fileNumber && (
                        <div className="text-sm text-slate-400">{will.client.fileNumber}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {will.type.replace("_", " ")}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {will.province.replace("_", " ")}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(will.status)}`}>
                        {will.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {new Date(will.updatedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
