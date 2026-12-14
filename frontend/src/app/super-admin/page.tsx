"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("school360_token");
    const savedUser = localStorage.getItem("school360_user");

    if (!token || !savedUser) {
      router.replace("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      if (parsedUser.role !== "SUPER_ADMIN") {
        router.replace("/dashboard");
        return;
      }

      setUser(parsedUser);
    } catch {
      localStorage.removeItem("school360_token");
      localStorage.removeItem("school360_user");
      router.replace("/");
    }
  }, [router]);

  function logout() {
    localStorage.removeItem("school360_token");
    localStorage.removeItem("school360_user");
    router.replace("/");
  }

  if (!user) {
    return <div className="p-10">Loading dashboard...</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="flex items-center justify-between bg-slate-950 p-6 text-white">
        <h1 className="text-2xl font-bold">School360 Super Admin</h1>
        <button
          onClick={logout}
          className="rounded-lg bg-red-600 px-4 py-2"
        >
          Logout
        </button>
      </header>

      <section className="p-8">
        <h2 className="text-3xl font-bold">
          Welcome, {user.name}
        </h2>
        <p className="mt-2 text-slate-600">
          Super Admin Control Panel
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">

          <button
            onClick={() => router.push("/super-admin/schools")}
            className="rounded-xl bg-white p-6 text-left shadow transition hover:shadow-lg"
          >
            <h3 className="text-lg font-semibold">Schools</h3>
            <p className="mt-2 text-slate-500">
              Register and manage schools
            </p>
            <p className="mt-4 font-semibold text-blue-700">
              Open Schools Management →
            </p>
          </button>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-lg font-semibold">Users</h3>
            <p className="mt-2 text-slate-500">
              Manage system users
            </p>
            <p className="mt-4 text-sm text-slate-400">
              Coming soon
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-lg font-semibold">System Settings</h3>
            <p className="mt-2 text-slate-500">
              Manage School360 settings
            </p>
            <p className="mt-4 text-sm text-slate-400">
              Coming soon
            </p>
          </div>

        </div>
      </section>
    </main>
  );
}
