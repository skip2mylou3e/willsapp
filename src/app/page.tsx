import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="text-center space-y-6 px-4">
        <h1 className="text-4xl font-bold text-slate-900">
          Wills Management System
        </h1>
        <p className="text-lg text-slate-600 max-w-md mx-auto">
          Cloud-based wills and estate planning platform for Canadian law firms
        </p>
        <div className="flex gap-4 justify-center mt-8">
          <Link
            href="/auth/login"
            className="px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/auth/register"
            className="px-6 py-3 bg-white text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Register
          </Link>
        </div>
      </div>
    </div>
  );
}
