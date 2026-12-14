"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

type TabKey = "overview" | "classes" | "attendance" | "exams" | "fees" | "people";

interface UserSession {
  name?: string;
  email?: string;
  role?: string;
  schoolId?: string;
  schoolName?: string;
}

interface SchoolClass {
  id: string;
  name: string;
  section: string;
  teacherName: string;
  studentCount: number;
}

interface AttendanceRecord {
  id: string;
  studentName: string;
  className: string;
  date: string;
  status: "Present" | "Absent" | "Late";
}

interface ExamRecord {
  id: string;
  studentName: string;
  subject: string;
  term: string;
  score: number;
  maxScore: number;
}

interface FeeVoucher {
  id: string;
  studentName: string;
  month: string;
  amount: number;
  status: "PAID" | "UNPAID";
}

interface StaffOrStudent {
  id: string;
  name: string;
  email: string;
  role: "TEACHER" | "STUDENT";
  departmentOrClass: string;
}

const DEFAULT_CLASSES: SchoolClass[] = [
  { id: "cls-1", name: "Grade 10", section: "A", teacherName: "Tariq Mahmood", studentCount: 34 },
  { id: "cls-2", name: "Grade 9", section: "B", teacherName: "Sanaullah Khan", studentCount: 31 },
  { id: "cls-3", name: "Grade 8", section: "A", teacherName: "Hina Siddiqui", studentCount: 29 },
];

const DEFAULT_ATTENDANCE: AttendanceRecord[] = [
  { id: "att-1", studentName: "Bilal Ahmed", className: "Grade 10 - A", date: "2026-12-15", status: "Present" },
  { id: "att-2", studentName: "Ayesha Noor", className: "Grade 10 - A", date: "2026-12-15", status: "Present" },
  { id: "att-3", studentName: "Zainab Raza", className: "Grade 9 - B", date: "2026-12-15", status: "Late" },
];

const DEFAULT_EXAMS: ExamRecord[] = [
  { id: "ex-1", studentName: "Bilal Ahmed", subject: "Mathematics", term: "Mid-Term", score: 88, maxScore: 100 },
  { id: "ex-2", studentName: "Ayesha Noor", subject: "Physics", term: "Mid-Term", score: 92, maxScore: 100 },
];

const DEFAULT_FEES: FeeVoucher[] = [
  { id: "fee-1", studentName: "Bilal Ahmed", month: "December 2026", amount: 8500, status: "UNPAID" },
  { id: "fee-2", studentName: "Ayesha Noor", month: "December 2026", amount: 8500, status: "PAID" },
  { id: "fee-3", studentName: "Zainab Raza", month: "December 2026", amount: 7500, status: "UNPAID" },
];

const DEFAULT_PEOPLE: StaffOrStudent[] = [
  { id: "p-1", name: "Tariq Mahmood", email: "tariq@school360.com", role: "TEACHER", departmentOrClass: "Mathematics" },
  { id: "p-2", name: "Bilal Ahmed", email: "bilal.std@school360.com", role: "STUDENT", departmentOrClass: "Grade 10 - A" },
  { id: "p-3", name: "Ayesha Noor", email: "ayesha.std@school360.com", role: "STUDENT", departmentOrClass: "Grade 10 - A" },
];

export default function School360DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserSession>({
    name: "City Admin",
    email: "cityadmin@school360.com",
    role: "SCHOOL_ADMIN",
    schoolId: "SCH-785BD926",
    schoolName: "city school",
  });

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const [classes, setClasses] = useState<SchoolClass[]>(DEFAULT_CLASSES);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(DEFAULT_ATTENDANCE);
  const [exams, setExams] = useState<ExamRecord[]>(DEFAULT_EXAMS);
  const [fees, setFees] = useState<FeeVoucher[]>(DEFAULT_FEES);
  const [people, setPeople] = useState<StaffOrStudent[]>(DEFAULT_PEOPLE);

  // Form states
  const [className, setClassName] = useState("");
  const [classSection, setClassSection] = useState("A");
  const [classTeacher, setClassTeacher] = useState("");

  const [attStudent, setAttStudent] = useState("");
  const [attClass, setAttClass] = useState("Grade 10 - A");
  const [attStatus, setAttStatus] = useState<"Present" | "Absent" | "Late">("Present");

  const [examStudent, setExamStudent] = useState("");
  const [examSubject, setExamSubject] = useState("");
  const [examScore, setExamScore] = useState("85");

  const [feeStudent, setFeeStudent] = useState("");
  const [feeMonth, setFeeMonth] = useState("December 2026");
  const [feeAmount, setFeeAmount] = useState("8500");

  const [personName, setPersonName] = useState("");
  const [personEmail, setPersonEmail] = useState("");
  const [personRole, setPersonRole] = useState<"TEACHER" | "STUDENT">("STUDENT");
  const [personScope, setPersonScope] = useState("");

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("school360_user");
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser((prev) => ({
          ...prev,
          ...parsed,
          schoolName: parsed.schoolName || prev.schoolName || "city school",
          schoolId: parsed.schoolId || prev.schoolId || "SCH-785BD926",
        }));
      }
    } catch {
      // ignore storage parse error
    }
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("school360_token");
    localStorage.removeItem("school360_user");
    router.push("/");
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredClasses = classes.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.section.toLowerCase().includes(q) || c.teacherName.toLowerCase().includes(q)
  );
  const filteredAttendance = attendance.filter(
    (a) => !q || a.studentName.toLowerCase().includes(q) || a.className.toLowerCase().includes(q) || a.status.toLowerCase().includes(q)
  );
  const filteredExams = exams.filter(
    (e) => !q || e.studentName.toLowerCase().includes(q) || e.subject.toLowerCase().includes(q)
  );
  const filteredFees = fees.filter(
    (f) => !q || f.studentName.toLowerCase().includes(q) || f.month.toLowerCase().includes(q) || f.status.toLowerCase().includes(q)
  );
  const filteredPeople = people.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q) || p.role.toLowerCase().includes(q) || p.departmentOrClass.toLowerCase().includes(q)
  );

  const studentCount = people.filter((p) => p.role === "STUDENT").length;
  const teacherCount = people.filter((p) => p.role === "TEACHER").length;
  const unpaidCount = fees.filter((f) => f.status === "UNPAID").length;
  const totalCollected = fees.filter((f) => f.status === "PAID").reduce((sum, f) => sum + f.amount, 0);

  const addClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim()) return;
    setClasses((prev) => [
      {
        id: `cls-${Date.now()}`,
        name: className.trim(),
        section: classSection.trim() || "A",
        teacherName: classTeacher.trim() || "Assigned Faculty",
        studentCount: 25,
      },
      ...prev,
    ]);
    setClassName("");
    setClassTeacher("");
  };

  const addAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attStudent.trim()) return;
    setAttendance((prev) => [
      {
        id: `att-${Date.now()}`,
        studentName: attStudent.trim(),
        className: attClass.trim() || "Grade 10 - A",
        date: "2026-12-15",
        status: attStatus,
      },
      ...prev,
    ]);
    setAttStudent("");
  };

  const addExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examStudent.trim() || !examSubject.trim()) return;
    const numericScore = Math.max(0, Math.min(100, Number(examScore) || 0));
    setExams((prev) => [
      {
        id: `ex-${Date.now()}`,
        studentName: examStudent.trim(),
        subject: examSubject.trim(),
        term: "Mid-Term",
        score: numericScore,
        maxScore: 100,
      },
      ...prev,
    ]);
    setExamStudent("");
    setExamSubject("");
  };

  const addFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feeStudent.trim()) return;
    const amt = Math.max(100, Number(feeAmount) || 5000);
    setFees((prev) => [
      {
        id: `fee-${Date.now()}`,
        studentName: feeStudent.trim(),
        month: feeMonth.trim() || "December 2026",
        amount: amt,
        status: "UNPAID",
      },
      ...prev,
    ]);
    setFeeStudent("");
  };

  const markFeePaid = (id: string) => {
    setFees((prev) => prev.map((f) => (f.id === id ? { ...f, status: "PAID" } : f)));
  };

  const addPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim() || !personEmail.trim()) return;
    setPeople((prev) => [
      {
        id: `p-${Date.now()}`,
        name: personName.trim(),
        email: personEmail.trim(),
        role: personRole,
        departmentOrClass: personScope.trim() || (personRole === "TEACHER" ? "General Studies" : "Grade 10 - A"),
      },
      ...prev,
    ]);
    setPersonName("");
    setPersonEmail("");
    setPersonScope("");
  };

  const navItems: { key: TabKey; label: string; badge?: number }[] = [
    { key: "overview", label: "Overview" },
    { key: "classes", label: "Classes", badge: classes.length },
    { key: "attendance", label: "Attendance", badge: attendance.length },
    { key: "exams", label: "Exams", badge: exams.length },
    { key: "fees", label: "Fees", badge: fees.length },
    { key: "people", label: "Teachers & Students", badge: people.length },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#0e1622",
        backgroundImage:
          "radial-gradient(circle at 15% 12%, rgba(245, 198, 122, 0.14) 0%, rgba(14, 22, 34, 0.98) 55%)",
        color: "#f8fafc",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      }}
    >
      <div style={{ display: "flex", minHeight: "100vh", flexWrap: "wrap" }}>
        {/* Left Sidebar */}
        <aside
          style={{
            width: "260px",
            flexShrink: 0,
            backgroundColor: "#131e2e",
            borderRight: "1px solid rgba(255,255,255,0.08)",
            padding: "24px 18px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            {/* Brand */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px", paddingBottom: "18px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  background: "linear-gradient(135deg, #f8e1b0 0%, #dc9f47 100%)",
                  color: "#161c24",
                  fontWeight: 900,
                  fontSize: "13px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                360
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: "15px", letterSpacing: "0.08em", color: "#f5e3be" }}>
                  SCHOOL360
                </div>
                <div style={{ fontSize: "11px", color: "#94a3b8" }}>
                  {user.schoolName || "city school"}
                </div>
              </div>
            </div>

            {/* Session Badge */}
            <div
              style={{
                marginTop: "16px",
                padding: "12px",
                borderRadius: "12px",
                backgroundColor: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(243, 207, 141, 0.22)",
              }}
            >
              <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: "#f3cf8d", textTransform: "uppercase" }}>
                {user.role || "SCHOOL_ADMIN"}
              </div>
              <div style={{ marginTop: "4px", fontSize: "12px", color: "#e2e8f0", wordBreak: "break-all" }}>
                {user.email || "cityadmin@school360.com"}
              </div>
              <div style={{ marginTop: "6px", fontSize: "11px", fontFamily: "monospace", color: "#94a3b8" }}>
                {user.schoolId || "SCH-785BD926"}
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav style={{ marginTop: "18px", display: "flex", flexDirection: "column", gap: "6px" }}>
              {navItems.map((item) => {
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveTab(item.key)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: active ? "1px solid rgba(243, 207, 141, 0.45)" : "1px solid transparent",
                      background: active
                        ? "linear-gradient(90deg, rgba(247, 223, 171, 0.18) 0%, rgba(223, 169, 88, 0.08) 100%)"
                        : "transparent",
                      color: active ? "#f7dfab" : "#cbd5e1",
                      fontWeight: active ? 700 : 500,
                      fontSize: "13px",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span>{item.label}</span>
                    {typeof item.badge === "number" && (
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: "999px",
                          fontSize: "11px",
                          fontWeight: 700,
                          backgroundColor: active ? "#e7be72" : "rgba(255,255,255,0.08)",
                          color: active ? "#18202a" : "#cbd5e1",
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Actions */}
          <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "8px", paddingTop: "16px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <button
              type="button"
              onClick={() => router.push("/")}
              style={{
                width: "100%",
                padding: "9px 12px",
                borderRadius: "9px",
                border: "1px solid rgba(255,255,255,0.14)",
                backgroundColor: "rgba(255,255,255,0.04)",
                color: "#e2e8f0",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Lamp Landing Page
            </button>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                width: "100%",
                padding: "9px 12px",
                borderRadius: "9px",
                border: "1px solid rgba(248, 113, 113, 0.35)",
                backgroundColor: "rgba(127, 29, 29, 0.35)",
                color: "#fecaca",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main style={{ flex: 1, minWidth: "320px", padding: "28px 32px" }}>
          {/* Top Header & Search */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              paddingBottom: "20px",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div>
              <h1 style={{ margin: 0, fontSize: "26px", fontWeight: 800, color: "#f8fafc", textTransform: "capitalize" }}>
                {activeTab === "people" ? "Teachers & Students" : activeTab}
              </h1>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#94a3b8" }}>
                {user.schoolName || "city school"} • <span style={{ fontFamily: "monospace", color: "#f3cf8d" }}>{user.schoolId || "SCH-785BD926"}</span>
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="Search records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: "240px",
                  padding: "9px 14px",
                  borderRadius: "9px",
                  border: "1px solid rgba(255,255,255,0.14)",
                  backgroundColor: "#172232",
                  color: "#ffffff",
                  fontSize: "13px",
                }}
              />
              <button
                type="button"
                onClick={handleRefresh}
                style={{
                  padding: "9px 16px",
                  borderRadius: "9px",
                  border: "none",
                  background: "linear-gradient(180deg, #f8e1b0 0%, #dc9f47 100%)",
                  color: "#18202a",
                  fontWeight: 700,
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                Refresh {refreshTick > 0 ? `(${refreshTick})` : ""}
              </button>
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* 4 KPI Cards */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "16px" }}>
                {[
                  { label: "Students", value: studentCount, accent: "#f3cf8d", sub: "Active enrolled" },
                  { label: "Teachers", value: teacherCount, accent: "#7dd3fc", sub: "Teaching staff" },
                  { label: "Classes", value: classes.length, accent: "#a7f3d0", sub: "Sections active" },
                  { label: "Unpaid Fees", value: unpaidCount, accent: "#fda4af", sub: `Collected: PKR ${totalCollected.toLocaleString()}` },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    style={{
                      padding: "20px",
                      borderRadius: "14px",
                      backgroundColor: "#152030",
                      border: "1px solid rgba(255,255,255,0.09)",
                      boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
                    }}
                  >
                    <div style={{ fontSize: "12px", fontWeight: 600, color: "#94a3b8" }}>{kpi.label}</div>
                    <div style={{ marginTop: "8px", fontSize: "30px", fontWeight: 900, color: kpi.accent }}>{kpi.value}</div>
                    <div style={{ marginTop: "6px", fontSize: "11px", color: "#64748b" }}>{kpi.sub}</div>
                  </div>
                ))}
              </div>

              {/* Recent Classes & Recent Fee Vouchers */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
                <div style={{ padding: "20px", borderRadius: "14px", backgroundColor: "#152030", border: "1px solid rgba(255,255,255,0.09)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                    <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#f5e3be" }}>Recent Classes</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("classes")}
                      style={{ background: "transparent", border: "none", color: "#f3cf8d", fontSize: "12px", cursor: "pointer", fontWeight: 600 }}
                    >
                      Manage →
                    </button>
                  </div>
                  {filteredClasses.length === 0 ? (
                    <p style={{ color: "#94a3b8", fontSize: "13px" }}>No records found.</p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {filteredClasses.slice(0, 4).map((c) => (
                        <div
                          key={c.id}
                          style={{
                            padding: "12px 14px",
                            borderRadius: "10px",
                            backgroundColor: "#101824",
                            border: "1px solid rgba(255,255,255,0.06)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: "14px" }}>{c.name} — Section {c.section}</div>
                            <div style={{ fontSize: "12px", color: "#94a3b8" }}>Teacher: {c.teacherName}</div>
                          </div>
                          <span style={{ fontSize: "12px", fontWeight: 700, color: "#f3cf8d" }}>{c.studentCount} Students</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ padding: "20px", borderRadius: "14px", backgroundColor: "#152030", border: "1px solid rgba(255,255,255,0.09)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                    <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#f5e3be" }}>Recent Fee Vouchers</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("fees")}
                      style={{ background: "transparent", border: "none", color: "#f3cf8d", fontSize: "12px", cursor: "pointer", fontWeight: 600 }}
                    >
                      Manage →
                    </button>
                  </div>
                  {filteredFees.length === 0 ? (
                    <p style={{ color: "#94a3b8", fontSize: "13px" }}>No records found.</p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {filteredFees.slice(0, 4).map((f) => (
                        <div
                          key={f.id}
                          style={{
                            padding: "12px 14px",
                            borderRadius: "10px",
                            backgroundColor: "#101824",
                            border: "1px solid rgba(255,255,255,0.06)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: "14px" }}>{f.studentName}</div>
                            <div style={{ fontSize: "12px", color: "#94a3b8" }}>{f.month} • PKR {f.amount.toLocaleString()}</div>
                          </div>
                          <span
                            style={{
                              padding: "4px 10px",
                              borderRadius: "999px",
                              fontSize: "11px",
                              fontWeight: 800,
                              backgroundColor: f.status === "PAID" ? "rgba(16, 185, 129, 0.18)" : "rgba(244, 63, 94, 0.18)",
                              color: f.status === "PAID" ? "#6ee7b7" : "#fda4af",
                            }}
                          >
                            {f.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CLASSES TAB */}
          {activeTab === "classes" && (
            <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
              <form
                onSubmit={addClass}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                  gap: "12px",
                  padding: "18px",
                  borderRadius: "14px",
                  backgroundColor: "#152030",
                  border: "1px solid rgba(255,255,255,0.09)",
                }}
              >
                <input
                  type="text"
                  required
                  placeholder="Class Name (e.g. Grade 7)"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <input
                  type="text"
                  placeholder="Section (e.g. A)"
                  value={classSection}
                  onChange={(e) => setClassSection(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <input
                  type="text"
                  placeholder="Class Teacher"
                  value={classTeacher}
                  onChange={(e) => setClassTeacher(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <button
                  type="submit"
                  style={{
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "none",
                    background: "linear-gradient(180deg, #f8e1b0 0%, #dc9f47 100%)",
                    color: "#18202a",
                    fontWeight: 800,
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  + Add Class
                </button>
              </form>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
                {filteredClasses.map((c) => (
                  <div key={c.id} style={{ padding: "18px", borderRadius: "12px", backgroundColor: "#152030", border: "1px solid rgba(255,255,255,0.09)" }}>
                    <div style={{ fontSize: "16px", fontWeight: 800, color: "#f5e3be" }}>{c.name} — Section {c.section}</div>
                    <div style={{ marginTop: "6px", fontSize: "13px", color: "#cbd5e1" }}>Teacher: {c.teacherName}</div>
                    <div style={{ marginTop: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "12px", color: "#94a3b8" }}>{c.studentCount} Students</span>
                      <button
                        type="button"
                        onClick={() => setClasses((prev) => prev.filter((item) => item.id !== c.id))}
                        style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid rgba(248,113,113,0.35)", backgroundColor: "rgba(127,29,29,0.3)", color: "#fecaca", fontSize: "11px", cursor: "pointer" }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ATTENDANCE TAB */}
          {activeTab === "attendance" && (
            <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
              <form
                onSubmit={addAttendance}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                  gap: "12px",
                  padding: "18px",
                  borderRadius: "14px",
                  backgroundColor: "#152030",
                  border: "1px solid rgba(255,255,255,0.09)",
                }}
              >
                <input
                  type="text"
                  required
                  placeholder="Student Name"
                  value={attStudent}
                  onChange={(e) => setAttStudent(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <input
                  type="text"
                  placeholder="Class (e.g. Grade 10 - A)"
                  value={attClass}
                  onChange={(e) => setAttClass(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <select
                  value={attStatus}
                  onChange={(e) => setAttStatus(e.target.value as "Present" | "Absent" | "Late")}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                </select>
                <button
                  type="submit"
                  style={{ padding: "10px 14px", borderRadius: "8px", border: "none", background: "linear-gradient(180deg, #f8e1b0 0%, #dc9f47 100%)", color: "#18202a", fontWeight: 800, fontSize: "12px", cursor: "pointer" }}
                >
                  + Mark Attendance
                </button>
              </form>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {filteredAttendance.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      padding: "14px 18px",
                      borderRadius: "12px",
                      backgroundColor: "#152030",
                      border: "1px solid rgba(255,255,255,0.09)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "14px" }}>{a.studentName}</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>{a.className} • {a.date}</div>
                    </div>
                    <span
                      style={{
                        padding: "4px 12px",
                        borderRadius: "999px",
                        fontSize: "11px",
                        fontWeight: 700,
                        backgroundColor: a.status === "Present" ? "rgba(16,185,129,0.2)" : a.status === "Late" ? "rgba(245,158,11,0.2)" : "rgba(244,63,94,0.2)",
                        color: a.status === "Present" ? "#6ee7b7" : a.status === "Late" ? "#fcd34d" : "#fda4af",
                      }}
                    >
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EXAMS TAB */}
          {activeTab === "exams" && (
            <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
              <form
                onSubmit={addExam}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                  gap: "12px",
                  padding: "18px",
                  borderRadius: "14px",
                  backgroundColor: "#152030",
                  border: "1px solid rgba(255,255,255,0.09)",
                }}
              >
                <input
                  type="text"
                  required
                  placeholder="Student Name"
                  value={examStudent}
                  onChange={(e) => setExamStudent(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <input
                  type="text"
                  required
                  placeholder="Subject (e.g. Chemistry)"
                  value={examSubject}
                  onChange={(e) => setExamSubject(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="Marks / 100"
                  value={examScore}
                  onChange={(e) => setExamScore(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <button
                  type="submit"
                  style={{ padding: "10px 14px", borderRadius: "8px", border: "none", background: "linear-gradient(180deg, #f8e1b0 0%, #dc9f47 100%)", color: "#18202a", fontWeight: 800, fontSize: "12px", cursor: "pointer" }}
                >
                  + Save Marks
                </button>
              </form>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
                {filteredExams.map((ex) => (
                  <div key={ex.id} style={{ padding: "18px", borderRadius: "12px", backgroundColor: "#152030", border: "1px solid rgba(255,255,255,0.09)" }}>
                    <div style={{ fontWeight: 700, fontSize: "15px", color: "#f5e3be" }}>{ex.studentName}</div>
                    <div style={{ marginTop: "4px", fontSize: "13px", color: "#cbd5e1" }}>{ex.subject} • {ex.term}</div>
                    <div style={{ marginTop: "10px", fontSize: "20px", fontWeight: 900, color: "#6ee7b7" }}>{ex.score} / {ex.maxScore}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FEES TAB */}
          {activeTab === "fees" && (
            <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
              <form
                onSubmit={addFee}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                  gap: "12px",
                  padding: "18px",
                  borderRadius: "14px",
                  backgroundColor: "#152030",
                  border: "1px solid rgba(255,255,255,0.09)",
                }}
              >
                <input
                  type="text"
                  required
                  placeholder="Student Name"
                  value={feeStudent}
                  onChange={(e) => setFeeStudent(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <input
                  type="text"
                  placeholder="Month (e.g. December 2026)"
                  value={feeMonth}
                  onChange={(e) => setFeeMonth(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <input
                  type="number"
                  placeholder="Amount (PKR)"
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <button
                  type="submit"
                  style={{ padding: "10px 14px", borderRadius: "8px", border: "none", background: "linear-gradient(180deg, #f8e1b0 0%, #dc9f47 100%)", color: "#18202a", fontWeight: 800, fontSize: "12px", cursor: "pointer" }}
                >
                  + Create Voucher
                </button>
              </form>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {filteredFees.map((f) => (
                  <div
                    key={f.id}
                    style={{
                      padding: "14px 18px",
                      borderRadius: "12px",
                      backgroundColor: "#152030",
                      border: "1px solid rgba(255,255,255,0.09)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "14px" }}>{f.studentName}</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>{f.month} • PKR {f.amount.toLocaleString()}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span
                        style={{
                          padding: "4px 12px",
                          borderRadius: "999px",
                          fontSize: "11px",
                          fontWeight: 800,
                          backgroundColor: f.status === "PAID" ? "rgba(16,185,129,0.2)" : "rgba(244,63,94,0.2)",
                          color: f.status === "PAID" ? "#6ee7b7" : "#fda4af",
                        }}
                      >
                        {f.status}
                      </span>
                      {f.status === "UNPAID" && (
                        <button
                          type="button"
                          onClick={() => markFeePaid(f.id)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "7px",
                            border: "none",
                            backgroundColor: "#10b981",
                            color: "#062016",
                            fontWeight: 800,
                            fontSize: "11px",
                            cursor: "pointer",
                          }}
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEACHERS & STUDENTS TAB */}
          {activeTab === "people" && (
            <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
              <form
                onSubmit={addPerson}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: "12px",
                  padding: "18px",
                  borderRadius: "14px",
                  backgroundColor: "#152030",
                  border: "1px solid rgba(255,255,255,0.09)",
                }}
              >
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={personEmail}
                  onChange={(e) => setPersonEmail(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <select
                  value={personRole}
                  onChange={(e) => setPersonRole(e.target.value as "TEACHER" | "STUDENT")}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                >
                  <option value="STUDENT">Student</option>
                  <option value="TEACHER">Teacher</option>
                </select>
                <input
                  type="text"
                  placeholder="Class or Subject"
                  value={personScope}
                  onChange={(e) => setPersonScope(e.target.value)}
                  style={{ padding: "10px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.14)", backgroundColor: "#0e1622", color: "#fff", fontSize: "13px" }}
                />
                <button
                  type="submit"
                  style={{ padding: "10px 14px", borderRadius: "8px", border: "none", background: "linear-gradient(180deg, #f8e1b0 0%, #dc9f47 100%)", color: "#18202a", fontWeight: 800, fontSize: "12px", cursor: "pointer" }}
                >
                  + Add Member
                </button>
              </form>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "14px" }}>
                {filteredPeople.map((p) => (
                  <div key={p.id} style={{ padding: "16px", borderRadius: "12px", backgroundColor: "#152030", border: "1px solid rgba(255,255,255,0.09)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 700, fontSize: "15px" }}>{p.name}</span>
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: "999px",
                          fontSize: "10px",
                          fontWeight: 800,
                          backgroundColor: p.role === "TEACHER" ? "rgba(125,211,252,0.18)" : "rgba(243,207,141,0.18)",
                          color: p.role === "TEACHER" ? "#7dd3fc" : "#f3cf8d",
                        }}
                      >
                        {p.role}
                      </span>
                    </div>
                    <div style={{ marginTop: "6px", fontSize: "12px", color: "#94a3b8" }}>{p.email}</div>
                    <div style={{ marginTop: "6px", fontSize: "12px", color: "#cbd5e1" }}>{p.departmentOrClass}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
