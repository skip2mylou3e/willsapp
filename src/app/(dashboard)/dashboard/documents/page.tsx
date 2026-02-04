"use client";

import { useState, useEffect } from "react";
import { FolderOpen, Download, FileText } from "lucide-react";

interface Document {
  id: string;
  name: string;
  type: string;
  fileName: string;
  fileSize: number;
  status: string;
  createdAt: string;
  client: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  async function fetchDocuments() {
    try {
      const response = await fetch("/api/documents");
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      }
    } catch (error) {
      console.error("Failed to fetch documents:", error);
    } finally {
      setLoading(false);
    }
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Documents</h1>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : documents.length === 0 ? (
        <div className="text-center py-12">
          <FolderOpen className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">No documents yet</p>
          <p className="text-sm text-slate-400 mt-2">
            Documents will appear here when you generate wills
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Document</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Client</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Type</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Size</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Created</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-slate-400" />
                      <span className="text-slate-900 font-medium">{doc.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {doc.client ? `${doc.client.firstName} ${doc.client.lastName}` : "-"}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{doc.type}</td>
                  <td className="px-6 py-4 text-slate-600">{formatFileSize(doc.fileSize)}</td>
                  <td className="px-6 py-4 text-slate-600">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-slate-600 hover:text-slate-900">
                      <Download className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
