"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function School360LandingPage() {
  const router = useRouter();

  const [isLit, setIsLit] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [authMode, setAuthMode] = useState<"LOGIN" | "SIGNUP">("LOGIN");
  const [role, setRole] = useState<"SCHOOL_ADMIN" | "SUPER_ADMIN" | "TEACHER" | "STUDENT">("SCHOOL_ADMIN");

  const [schoolId, setSchoolId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [schoolName, setSchoolName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handlePullCord = () => {
    if (isPulling) return;
    setIsPulling(true);
    setTimeout(() => {
      setIsPulling(false);
      setIsLit((prev) => !prev);
      setError("");
    }, 240);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");

    try {
      if (authMode === "SIGNUP") {
        const res = await fetch("/api/schools/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            schoolName: schoolName.trim(),
            adminName: fullName.trim(),
            email: email.trim(),
            password,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Registration failed.");
        setNotice(
          data.school?.schoolId
            ? `Registered! School ID: ${data.school.schoolId}. Switch to LOGIN.`
            : "Registered! Switch to LOGIN."
        );
        setAuthMode("LOGIN");
        setLoading(false);
        return;
      }

      const payload: { email: string; password: string; schoolId?: string } = {
        email: email.trim(),
        password,
      };

      if (role === "SCHOOL_ADMIN") {
        if (!schoolId.trim()) {
          setError("Please enter School ID (e.g. SCH-785BD926).");
          setLoading(false);
          return;
        }
        payload.schoolId = schoolId.trim();
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Invalid credentials.");

      if (data.accessToken) localStorage.setItem("school360_token", data.accessToken);
      if (data.user) localStorage.setItem("school360_user", JSON.stringify(data.user));

      const resolvedRole = String(data.user?.role || role).toUpperCase();
      router.push(resolvedRole === "SUPER_ADMIN" ? "/super-admin" : "/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Connection error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        backgroundColor: isLit ? "#192432" : "#0c121a",
        backgroundImage: isLit
          ? "radial-gradient(circle at 26% 58%, rgba(252, 211, 138, 0.36) 0%, rgba(227, 174, 92, 0.16) 32%, rgba(25, 36, 50, 0.96) 75%)"
          : "radial-gradient(circle at 26% 58%, rgba(252, 211, 138, 0.08) 0%, rgba(12, 18, 26, 0.98) 65%)",
        color: "#f8fafc",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
        transition: "all 0.65s ease",
      }}
    >
      {/* Top Navigation Bar */}
      <header
        style={{
          position: "relative",
          zIndex: 20,
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          backgroundColor: "rgba(15, 23, 34, 0.78)",
        }}
      >
        <div
          style={{
            maxWidth: "1160px",
            margin: "0 auto",
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f3cf8d" strokeWidth="2">
              <circle cx="12" cy="12" r="4" />
              <path
                d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"
                strokeLinecap="round"
              />
            </svg>
            <span style={{ fontWeight: 800, letterSpacing: "0.14em", fontSize: "15px", color: "#f5ecd9" }}>
              SCHOOL360
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "22px", fontSize: "12px", color: "#cbd5e1" }}>
            <span style={{ color: "#ffffff", fontWeight: 600 }}>Home</span>
            <span onClick={() => setIsLit(true)} style={{ cursor: "pointer" }}>Features</span>
            <span onClick={() => setIsLit(true)} style={{ cursor: "pointer" }}>Pricing</span>
            <span onClick={() => setIsLit(true)} style={{ cursor: "pointer" }}>About</span>
            <button
              type="button"
              onClick={() => {
                setIsLit(true);
                setAuthMode("LOGIN");
              }}
              style={{
                background: "transparent",
                border: "none",
                color: "#e2e8f0",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLit(true);
                setAuthMode("SIGNUP");
              }}
              style={{
                background: "linear-gradient(180deg, #f7dfab 0%, #dfa958 100%)",
                color: "#1a2028",
                border: "none",
                borderRadius: "8px",
                padding: "7px 14px",
                fontWeight: 700,
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              Join Now
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Stage */}
      <main
        style={{
          position: "relative",
          zIndex: 10,
          maxWidth: "1160px",
          margin: "0 auto",
          padding: "28px 24px 48px",
          display: "grid",
          gridTemplateColumns: isLit ? "repeat(auto-fit, minmax(340px, 1fr))" : "1fr",
          gap: "40px",
          alignItems: "center",
          minHeight: "calc(100vh - 68px)",
        }}
      >
        {/* Left: Headline + Realistic Tapered Lamp + Braided Pull Cord + Veined Marble Shelf */}
        <div style={{ maxWidth: "560px", margin: isLit ? "0" : "0 auto", width: "100%" }}>
          <h1
            style={{
              margin: 0,
              fontSize: "40px",
              lineHeight: 1.1,
              fontWeight: 900,
              letterSpacing: "0.04em",
              color: isLit ? "#f5e3be" : "#cbd5e1",
            }}
          >
            ILLUMINATE YOUR WORLD
          </h1>
          <p style={{ marginTop: "8px", fontSize: "15px", color: "#cbd5e1" }}>
            Pull the cord to open the portal and enter.
          </p>

          <div style={{ position: "relative", marginTop: "24px", userSelect: "none" }}>
            {/* Realistic SVG Table Lamp + Volumetric Light Rays + Interactive Pull Cord */}
            <svg
              width="460"
              height="350"
              viewBox="0 0 460 350"
              style={{ maxWidth: "100%", height: "auto", display: "block", overflow: "visible" }}
            >
              <defs>
                {/* Volumetric Light Rays */}
                <linearGradient id="lampRaysGrad" x1="0%" y1="30%" x2="100%" y2="55%">
                  <stop offset="0%" stopColor="#fff3cc" stopOpacity="0.46" />
                  <stop offset="48%" stopColor="#f5c67a" stopOpacity="0.17" />
                  <stop offset="100%" stopColor="#f5c67a" stopOpacity="0" />
                </linearGradient>

                {/* Radial Warm Bulb Halo */}
                <radialGradient id="bulbHaloGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fff9e2" stopOpacity="0.88" />
                  <stop offset="45%" stopColor="#f6c978" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#f6c978" stopOpacity="0" />
                </radialGradient>

                {/* Pleated Shade Gradient (Lit vs Dim) */}
                <linearGradient id="shadeLitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#cbb289" />
                  <stop offset="22%" stopColor="#f7e7c6" />
                  <stop offset="50%" stopColor="#fff7e2" />
                  <stop offset="78%" stopColor="#ecd5ad" />
                  <stop offset="100%" stopColor="#bda176" />
                </linearGradient>
                <linearGradient id="shadeDimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#383e47" />
                  <stop offset="50%" stopColor="#565e6b" />
                  <stop offset="100%" stopColor="#323740" />
                </linearGradient>

                {/* Sculpted Ceramic Vase Gradient */}
                <linearGradient id="vaseLitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#b9ac96" />
                  <stop offset="30%" stopColor="#f5efe2" />
                  <stop offset="62%" stopColor="#e5dac6" />
                  <stop offset="100%" stopColor="#9f917b" />
                </linearGradient>
                <linearGradient id="vaseDimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b4047" />
                  <stop offset="40%" stopColor="#5d646e" />
                  <stop offset="100%" stopColor="#32363d" />
                </linearGradient>

                {/* Brushed Brass Hardware Gradient */}
                <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7c5822" />
                  <stop offset="35%" stopColor="#f2d38c" />
                  <stop offset="68%" stopColor="#c59445" />
                  <stop offset="100%" stopColor="#6c4b1b" />
                </linearGradient>

                {/* Marble Shelf Top & Front Edge */}
                <linearGradient id="marbleTopGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={isLit ? "#d6cfc3" : "#4a5058"} />
                  <stop offset="55%" stopColor={isLit ? "#b8b0a2" : "#3a3f46"} />
                  <stop offset="100%" stopColor={isLit ? "#9d9587" : "#2d3238"} />
                </linearGradient>
                <linearGradient id="marbleEdgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={isLit ? "#a8a093" : "#373c42"} />
                  <stop offset="50%" stopColor={isLit ? "#8e8679" : "#2c3036"} />
                  <stop offset="100%" stopColor={isLit ? "#736c60" : "#22252a"} />
                </linearGradient>
              </defs>

              {/* Warm Directional Light Beam + Bulb Halo When Lit */}
              {isLit && (
                <g>
                  <polygon points="150,36 460,0 460,315 150,175" fill="url(#lampRaysGrad)" />
                  <ellipse cx="145" cy="115" rx="135" ry="105" fill="url(#bulbHaloGrad)" />
                </g>
              )}

              {/* Marble Shelf (3D Perspective Top + Thickness Edge + Shadow) */}
              <g>
                <polygon points="10,295 315,295 332,306 24,306" fill="url(#marbleTopGrad)" />
                <rect x="24" y="306" width="308" height="18" rx="1.5" fill="url(#marbleEdgeGrad)" />
                {/* Subtle Marble Veins */}
                <path
                  d="M48 312 Q95 316 142 310 T245 317"
                  fill="none"
                  stroke={isLit ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.08)"}
                  strokeWidth="1.2"
                />
                {/* Contact Shadow Under Lamp Base */}
                <ellipse cx="145" cy="300" rx="54" ry="5" fill="rgba(0,0,0,0.45)" />
              </g>

              {/* Brass Base Pedestal */}
              <g>
                <rect x="103" y="290" width="84" height="8" rx="3" fill="url(#brassGrad)" />
                <rect x="112" y="284" width="66" height="6" rx="2" fill="url(#brassGrad)" />
              </g>

              {/* Sculpted Amphora Ceramic Vase Body */}
              <g>
                <path
                  d="M 118 284
                     C 103 262, 96 232, 108 205
                     C 116 188, 128 178, 132 166
                     L 158 166
                     C 162 178, 174 188, 182 205
                     C 194 232, 187 262, 172 284 Z"
                  fill={isLit ? "url(#vaseLitGrad)" : "url(#vaseDimGrad)"}
                />
                {/* Ceramic Decorative Band */}
                <path
                  d="M 103 226 Q 145 232 187 226"
                  fill="none"
                  stroke={isLit ? "rgba(182, 148, 92, 0.45)" : "rgba(255,255,255,0.08)"}
                  strokeWidth="3"
                />
                <path
                  d="M 105 236 Q 145 242 185 236"
                  fill="none"
                  stroke={isLit ? "rgba(255, 255, 255, 0.55)" : "rgba(255,255,255,0.06)"}
                  strokeWidth="2"
                />
              </g>

              {/* Brass Socket Neck & Harp */}
              <g>
                <rect x="135" y="156" width="20" height="10" rx="2" fill="url(#brassGrad)" />
                <rect x="139" y="138" width="12" height="18" fill="url(#brassGrad)" />
              </g>

              {/* Warm Under-Shade Glow */}
              {isLit && (
                <ellipse cx="145" cy="144" rx="78" ry="12" fill="rgba(255, 232, 168, 0.72)" />
              )}

              {/* Tapered Trapezoid Pleated Lampshade */}
              <g>
                <polygon
                  points="92,34 198,34 234,142 56,142"
                  fill={isLit ? "url(#shadeLitGrad)" : "url(#shadeDimGrad)"}
                  stroke={isLit ? "rgba(255,244,214,0.65)" : "rgba(255,255,255,0.12)"}
                  strokeWidth="1"
                />
                {/* Realistic Tapered Pleat Lines */}
                {[
                  [101, 34, 71, 142],
                  [110, 34, 86, 142],
                  [119, 34, 101, 142],
                  [128, 34, 116, 142],
                  [137, 34, 131, 142],
                  [145, 34, 145, 142],
                  [153, 34, 159, 142],
                  [162, 34, 174, 142],
                  [171, 34, 189, 142],
                  [180, 34, 204, 142],
                  [189, 34, 219, 142],
                ].map(([x1, y1, x2, y2], idx) => (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isLit ? "rgba(155, 118, 62, 0.28)" : "rgba(15, 20, 28, 0.45)"}
                    strokeWidth="1.2"
                  />
                ))}
                {/* Top & Bottom Brass Trim */}
                <line x1="92" y1="34" x2="198" y2="34" stroke="#e9c882" strokeWidth="2" />
                <line x1="56" y1="142" x2="234" y2="142" stroke="#f3d696" strokeWidth="2.2" />
              </g>

              {/* Interactive Braided Pull Cord + Brass Ring + Label */}
              <g
                onClick={handlePullCord}
                style={{ cursor: "pointer" }}
                role="button"
                aria-label="Pull lamp cord"
              >
                {/* Invisible Wide Hitbox for Easy Clicking */}
                <rect x="192" y="142" width="185" height="145" fill="transparent" />

                {/* Braided Cord */}
                <line
                  x1="210"
                  y1="142"
                  x2="210"
                  y2={isPulling ? 264 : 236}
                  stroke="#e5bd73"
                  strokeWidth="2.8"
                  strokeDasharray="3 1.5"
                />

                {/* Brass Tassel Cap */}
                <rect
                  x="206.5"
                  y={isPulling ? 260 : 232}
                  width="7"
                  height="7"
                  rx="1.5"
                  fill="url(#brassGrad)"
                />

                {/* Brass Pull Ring */}
                <circle
                  cx="210"
                  cy={isPulling ? 278 : 250}
                  r="11"
                  fill="rgba(24, 32, 42, 0.7)"
                  stroke="#ecc376"
                  strokeWidth="2.8"
                />
                <circle
                  cx="210"
                  cy={isPulling ? 278 : 250}
                  r="14"
                  fill="none"
                  stroke="rgba(247, 214, 142, 0.35)"
                  strokeWidth="1.5"
                />

                {/* Pointer Line & "PULL TO ENTER" Label */}
                <circle cx="229" cy="242" r="2" fill="#e7cfa0" />
                <line x1="229" y1="242" x2="262" y2="242" stroke="#e7cfa0" strokeWidth="1" />
                <text
                  x="269"
                  y="246"
                  fill="#f5e3be"
                  fontSize="11"
                  fontWeight="700"
                  letterSpacing="1.8"
                >
                  {isLit ? "PULL TO CLOSE" : "PULL TO ENTER"}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Right: Glass Portal Card (Appears When Cord Is Pulled) */}
        {isLit && (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div
              style={{
                width: "100%",
                maxWidth: "430px",
                borderRadius: "16px",
                border: "1px solid rgba(255,255,255,0.16)",
                backgroundColor: "rgba(35, 45, 59, 0.88)",
                padding: "28px",
                boxShadow: "0 24px 70px rgba(0,0,0,0.55)",
              }}
            >
              <h2
                style={{
                  margin: 0,
                  textAlign: "center",
                  fontSize: "15px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#f3ead8",
                }}
              >
                WELCOME TO THE PORTAL
              </h2>

              <div style={{ marginTop: "18px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("SIGNUP");
                    setError("");
                    setNotice("");
                  }}
                  style={{
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    background:
                      authMode === "SIGNUP"
                        ? "linear-gradient(180deg, #f8e1b0 0%, #dc9f47 100%)"
                        : "#343e4c",
                    color: authMode === "SIGNUP" ? "#1c2129" : "#cbd5e1",
                  }}
                >
                  SIGN UP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("LOGIN");
                    setError("");
                    setNotice("");
                  }}
                  style={{
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    background:
                      authMode === "LOGIN"
                        ? "linear-gradient(180deg, #f8e1b0 0%, #dc9f47 100%)"
                        : "#343e4c",
                    color: authMode === "LOGIN" ? "#1c2129" : "#cbd5e1",
                  }}
                >
                  LOGIN
                </button>
              </div>

              {authMode === "LOGIN" && (
                <div
                  style={{
                    marginTop: "14px",
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "4px",
                    padding: "4px",
                    borderRadius: "8px",
                    backgroundColor: "rgba(25, 34, 45, 0.85)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  {(["SCHOOL_ADMIN", "SUPER_ADMIN", "TEACHER", "STUDENT"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRole(r);
                        setError("");
                      }}
                      style={{
                        padding: "6px 4px",
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "10px",
                        fontWeight: 700,
                        backgroundColor: role === r ? "#e7be72" : "transparent",
                        color: role === r ? "#18202a" : "#cbd5e1",
                      }}
                    >
                      {r === "SCHOOL_ADMIN" ? "Admin" : r === "SUPER_ADMIN" ? "Super" : r === "TEACHER" ? "Teacher" : "Student"}
                    </button>
                  ))}
                </div>
              )}

              {notice && (
                <div
                  style={{
                    marginTop: "12px",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    backgroundColor: "rgba(6, 78, 59, 0.55)",
                    border: "1px solid rgba(52, 211, 153, 0.35)",
                    color: "#a7f3d0",
                    fontSize: "12px",
                  }}
                >
                  {notice}
                </div>
              )}

              {error && (
                <div
                  style={{
                    marginTop: "12px",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    backgroundColor: "rgba(127, 29, 29, 0.55)",
                    border: "1px solid rgba(248, 113, 113, 0.35)",
                    color: "#fecaca",
                    fontSize: "12px",
                  }}
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ marginTop: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
                {authMode === "SIGNUP" && (
                  <>
                    <input
                      type="text"
                      required
                      placeholder="School Name"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "11px 14px",
                        borderRadius: "8px",
                        border: "1px solid rgba(255,255,255,0.12)",
                        backgroundColor: "#364150",
                        color: "#ffffff",
                        fontSize: "13px",
                      }}
                    />
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "11px 14px",
                        borderRadius: "8px",
                        border: "1px solid rgba(255,255,255,0.12)",
                        backgroundColor: "#364150",
                        color: "#ffffff",
                        fontSize: "13px",
                      }}
                    />
                  </>
                )}

                {authMode === "LOGIN" && role === "SCHOOL_ADMIN" && (
                  <input
                    type="text"
                    required
                    placeholder="School ID (e.g. SCH-785BD926)"
                    value={schoolId}
                    onChange={(e) => setSchoolId(e.target.value)}
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "11px 14px",
                      borderRadius: "8px",
                      border: "1px solid rgba(255,255,255,0.12)",
                      backgroundColor: "#364150",
                      color: "#ffffff",
                      fontSize: "13px",
                      fontFamily: "monospace",
                    }}
                  />
                )}

                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "11px 14px",
                    borderRadius: "8px",
                    border: "1px solid rgba(255,255,255,0.12)",
                    backgroundColor: "#364150",
                    color: "#ffffff",
                    fontSize: "13px",
                  }}
                />

                <input
                  type="password"
                  required
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "11px 14px",
                    borderRadius: "8px",
                    border: "1px solid rgba(255,255,255,0.12)",
                    backgroundColor: "#364150",
                    color: "#ffffff",
                    fontSize: "13px",
                  }}
                />

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    marginTop: "4px",
                    width: "100%",
                    padding: "13px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    background: "linear-gradient(180deg, #f8e1b0 0%, #dc9f47 100%)",
                    color: "#1c2129",
                    boxShadow: "0 8px 26px rgba(232, 182, 99, 0.35)",
                  }}
                >
                  {loading ? "PLEASE WAIT..." : "SIGN IN / ENTER PORTAL"}
                </button>
              </form>

              <p style={{ marginTop: "16px", textAlign: "center", fontSize: "12px", color: "#cbd5e1" }}>
                {authMode === "LOGIN" ? (
                  <>
                    Don&apos;t have an account?{" "}
                    <span
                      onClick={() => {
                        setAuthMode("SIGNUP");
                        setError("");
                      }}
                      style={{ color: "#f3cf8d", fontWeight: 600, cursor: "pointer" }}
                    >
                      Sign Up now
                    </span>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <span
                      onClick={() => {
                        setAuthMode("LOGIN");
                        setError("");
                      }}
                      style={{ color: "#f3cf8d", fontWeight: 600, cursor: "pointer" }}
                    >
                      Login now
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
