"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

export default function SchoolsPage() {
  const router = useRouter();
  const [schools, setSchools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    schoolName: "",
    schoolEmail: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
  });

  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem("school360_token");
    localStorage.removeItem("school360_user");
    router.replace("/");
  }, [router]);

  async function parseJsonSafe(response: Response) {
    const text = await response.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch {
      return { message: text || "Server response invalid tha." };
    }
  }

  const loadSchools = useCallback(async () => {
    const token = localStorage.getItem("school360_token");
    if (!token) {
      router.replace("/");
      return;
    }

    setError("");
    try {
      const response = await fetch(`${API_BASE}/schools`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await parseJsonSafe(response);
      if (!response.ok) {
        throw new Error(data.message || "Schools load nahi ho sakein.");
      }

      setSchools(Array.isArray(data) ? data : data.schools || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Loading failed");
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized, router]);

  useEffect(() => {
    loadSchools();
  }, [loadSchools]);

  async function createSchool(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const token = localStorage.getItem("school360_token");
      if (!token) {
        handleUnauthorized();
        return;
      }

      const payload = {
        ...form,
        schoolEmail: form.schoolEmail.trim() || undefined,
      };

      const response = await fetch(`${API_BASE}/schools`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await parseJsonSafe(response);
      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "School create nahi hua."
        );
      }

      setMessage("School successfully registered!");
      setForm({
        schoolName: "",
        schoolEmail: "",
        adminName: "",
        adminEmail: "",
        adminPassword: "",
      });

      await loadSchools();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900 md:p-10">
      <div className="mx-auto max-w-6xl">
        <button
          onClick={() => router.push("/super-admin")}
          className="mb-6 font-semibold text-blue-700"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold">Schools Management</h1>
        <p className="mt-2 text-slate-600">Register and manage schools in School360.</p>

        <section className="mt-8 rounded-2xl bg-white p-6 shadow">
          <h2 className="mb-5 text-xl font-bold">Register New School</h2>

          <form onSubmit={createSchool} className="grid gap-4 md:grid-cols-2">
            <input
              required
              minLength={2}
              placeholder="School Name"
              className="rounded-lg border p-3"
              value={form.schoolName}
              onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
            />

            <input
              type="email"
              placeholder="School Email (optional)"
              className="rounded-lg border p-3"
              value={form.schoolEmail}
              onChange={(e) => setForm({ ...form, schoolEmail: e.target.value })}
            />

            <input
              required
              minLength={2}
              placeholder="Admin Full Name"
              className="rounded-lg border p-3"
              value={form.adminName}
              onChange={(e) => setForm({ ...form, adminName: e.target.value })}
            />

            <input
              required
              type="email"
              placeholder="Admin Email"
              className="rounded-lg border p-3"
              value={form.adminEmail}
              onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
            />

            <input
              required
              minLength={12}
              type="password"
              placeholder="Admin Password (minimum 12 characters)"
              className="rounded-lg border p-3 md:col-span-2"
              value={form.adminPassword}
              onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
            />

            <button
              disabled={saving}
              type="submit"
              className="rounded-lg bg-blue-700 p-3 font-semibold text-white disabled:opacity-50 md:col-span-2"
            >
              {saving ? "Registering..." : "Register School"}
            </button>
          </form>

          {message && <p className="mt-4 text-green-700">{message}</p>}
          {error && <p className="mt-4 text-red-600">{error}</p>}
        </section>

        <section className="mt-8 rounded-2xl bg-white p-6 shadow">
          <h2 className="mb-5 text-xl font-bold">Registered Schools</h2>

          {loading ? (
            <p>Loading schools...</p>
          ) : schools.length === 0 ? (
            <p className="text-slate-500">No schools found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-3">School Name</th>
                    <th className="p-3">School ID</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {schools.map((school, index) => (
                    <tr key={school.id || index} className="border-b">
                      <td className="p-3 font-semibold">
                        {school.name || school.schoolName}
                      </td>
                      <td className="p-3">{school.schoolId || "-"}</td>
                      <td className="p-3">
                        {school.email || school.schoolEmail || "-"}
                      </td>
                      <td className="p-3">
                        {school.isActive ? "Active" : "Inactive"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
