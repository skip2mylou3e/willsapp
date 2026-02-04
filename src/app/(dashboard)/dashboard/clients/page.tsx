"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, User, ChevronRight } from "lucide-react";

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  fileNumber: string | null;
  city: string | null;
  province: string;
  updatedAt: string;
  _count: {
    wills: number;
    documents: number;
  };
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchClients();
  }, []);

  async function fetchClients() {
    try {
      const response = await fetch("/api/clients");
      if (response.ok) {
        const data = await response.json();
        setClients(data);
      }
    } catch (error) {
      console.error("Failed to fetch clients:", error);
    } finally {
      setLoading(false);
    }
  }

  const filteredClients = clients.filter((client) => {
    const searchLower = search.toLowerCase();
    return (
      client.firstName.toLowerCase().includes(searchLower) ||
      client.lastName.toLowerCase().includes(searchLower) ||
      client.email?.toLowerCase().includes(searchLower) ||
      client.fileNumber?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Clients</h1>
        <Link
          href="/dashboard/clients/new"
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm sm:text-base"
        >
          <Plus className="w-4 h-4" />
          New Client
        </Link>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : filteredClients.length === 0 ? (
        <div className="text-center py-12">
          <User className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">
            {search ? "No clients found matching your search" : "No clients yet"}
          </p>
          {!search && (
            <Link
              href="/dashboard/clients/new"
              className="inline-block mt-4 text-slate-900 font-medium hover:underline"
            >
              Add your first client
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Mobile card view */}
          <div className="lg:hidden space-y-3">
            {filteredClients.map((client) => (
              <Link
                key={client.id}
                href={`/dashboard/clients/${client.id}`}
                className="block bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-slate-900 truncate">
                      {client.firstName} {client.lastName}
                    </h3>
                    <p className="text-sm text-slate-500 truncate">
                      {client.fileNumber && `#${client.fileNumber} • `}
                      {client.city ? `${client.city}, ${client.province}` : client.province}
                    </p>
                    <p className="text-sm text-slate-400 truncate">
                      {client.email || client.phone || "No contact info"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                      {client._count.wills} will{client._count.wills !== 1 ? "s" : ""}
                    </span>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop table view */}
          <div className="hidden lg:block bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Name</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">File #</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Contact</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Location</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Wills</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <Link
                        href={`/dashboard/clients/${client.id}`}
                        className="text-slate-900 font-medium hover:underline"
                      >
                        {client.firstName} {client.lastName}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {client.fileNumber || "-"}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <div>{client.email || "-"}</div>
                      <div className="text-sm text-slate-400">{client.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {client.city ? `${client.city}, ${client.province}` : client.province}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {client._count.wills}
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
