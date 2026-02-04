"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Users, FileText, FolderOpen, Plus } from "lucide-react";

interface Stats {
  clients: number;
  wills: number;
  documents: number;
}

interface RecentClient {
  id: string;
  firstName: string;
  lastName: string;
  updatedAt: string;
}

interface RecentWill {
  id: string;
  type: string;
  status: string;
  client: {
    firstName: string;
    lastName: string;
  };
  updatedAt: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ clients: 0, wills: 0, documents: 0 });
  const [recentClients, setRecentClients] = useState<RecentClient[]>([]);
  const [recentWills, setRecentWills] = useState<RecentWill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [clientsRes, willsRes, docsRes] = await Promise.all([
        fetch("/api/clients"),
        fetch("/api/wills"),
        fetch("/api/documents"),
      ]);

      if (clientsRes.ok) {
        const clients = await clientsRes.json();
        setStats((s) => ({ ...s, clients: clients.length }));
        setRecentClients(clients.slice(0, 5));
      }

      if (willsRes.ok) {
        const wills = await willsRes.json();
        setStats((s) => ({ ...s, wills: wills.length }));
        setRecentWills(wills.slice(0, 5));
      }

      if (docsRes.ok) {
        const docs = await docsRes.json();
        setStats((s) => ({ ...s, documents: docs.length }));
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <div className="flex gap-2">
          <Link
            href="/dashboard/clients/new"
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            New Client
          </Link>
          <Link
            href="/dashboard/wills/new"
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
          >
            <Plus className="w-4 h-4" />
            New Will
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.clients}</p>
              <p className="text-slate-500">Clients</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.wills}</p>
              <p className="text-slate-500">Wills</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <FolderOpen className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.documents}</p>
              <p className="text-slate-500">Documents</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Recent Clients</h2>
            <Link href="/dashboard/clients" className="text-sm text-slate-600 hover:text-slate-900">
              View all
            </Link>
          </div>
          {recentClients.length === 0 ? (
            <p className="text-slate-500 text-sm">No clients yet</p>
          ) : (
            <ul className="space-y-3">
              {recentClients.map((client) => (
                <li key={client.id}>
                  <Link
                    href={`/dashboard/clients/${client.id}`}
                    className="flex justify-between items-center hover:bg-slate-50 p-2 rounded"
                  >
                    <span className="text-slate-900">{client.firstName} {client.lastName}</span>
                    <span className="text-sm text-slate-500">
                      {new Date(client.updatedAt).toLocaleDateString()}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Recent Wills</h2>
            <Link href="/dashboard/wills" className="text-sm text-slate-600 hover:text-slate-900">
              View all
            </Link>
          </div>
          {recentWills.length === 0 ? (
            <p className="text-slate-500 text-sm">No wills yet</p>
          ) : (
            <ul className="space-y-3">
              {recentWills.map((will) => (
                <li key={will.id}>
                  <Link
                    href={`/dashboard/wills/${will.id}`}
                    className="flex justify-between items-center hover:bg-slate-50 p-2 rounded"
                  >
                    <div>
                      <span className="text-slate-900">
                        {will.client.firstName} {will.client.lastName}
                      </span>
                      <span className="text-sm text-slate-500 ml-2">({will.type})</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      will.status === "DRAFT" ? "bg-yellow-100 text-yellow-800" :
                      will.status === "SIGNED" ? "bg-green-100 text-green-800" :
                      "bg-slate-100 text-slate-800"
                    }`}>
                      {will.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
