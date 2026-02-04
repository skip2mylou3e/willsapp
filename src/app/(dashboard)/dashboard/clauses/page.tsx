"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, BookOpen, Search } from "lucide-react";

interface Clause {
  id: string;
  name: string;
  category: string;
  province: string | null;
  content: string;
  description: string | null;
  isSystemClause: boolean;
}

const categories = [
  "All",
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

export default function ClausesPage() {
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    fetchClauses();
  }, []);

  async function fetchClauses() {
    try {
      const response = await fetch("/api/clauses");
      if (response.ok) {
        const data = await response.json();
        setClauses(data);
      }
    } catch (error) {
      console.error("Failed to fetch clauses:", error);
    } finally {
      setLoading(false);
    }
  }

  const filteredClauses = clauses.filter((clause) => {
    const matchesSearch = clause.name.toLowerCase().includes(search.toLowerCase()) ||
      clause.content.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || clause.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Clause Library</h1>
        <Link
          href="/dashboard/clauses/new"
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Clause
        </Link>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search clauses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "All Categories" : cat}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : filteredClauses.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">
            {search || selectedCategory !== "All" ? "No clauses found" : "No clauses yet"}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredClauses.map((clause) => (
            <div key={clause.id} className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-medium text-slate-900">{clause.name}</h3>
                  <div className="flex gap-2 mt-1">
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
                <Link
                  href={`/dashboard/clauses/${clause.id}`}
                  className="text-slate-600 hover:text-slate-900 text-sm"
                >
                  View
                </Link>
              </div>
              {clause.description && (
                <p className="text-sm text-slate-500 mt-2">{clause.description}</p>
              )}
              <p className="text-sm text-slate-600 mt-2 line-clamp-2">{clause.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
