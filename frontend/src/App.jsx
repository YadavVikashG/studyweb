import { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const LESSONS = [
  { id: "java-basics", day: 1, title: "Java fundamentals", topic: "JDK, JVM, variables and data types", icon: "01" },
  { id: "java-control-flow", day: 2, title: "Make decisions", topic: "Conditions, loops and logic", icon: "02" },
  { id: "java-methods", day: 3, title: "Reusable methods", topic: "Parameters, return values and scope", icon: "03" },
  { id: "java-arrays", day: 4, title: "Arrays & strings", topic: "Store, search and transform data", icon: "04" },
  { id: "java-oop", day: 5, title: "Object-oriented Java", topic: "Classes, objects and encapsulation", icon: "05" },
  { id: "html-css", day: 9, title: "Build a web page", topic: "HTML structure and responsive CSS", icon: "09" },
  { id: "javascript", day: 12, title: "JavaScript essentials", topic: "Functions, arrays and async code", icon: "12" },
  { id: "react-basics", day: 16, title: "React foundations", topic: "Components, props and state", icon: "16" },
  { id: "sql-basics", day: 22, title: "SQL essentials", topic: "Queries, tables and relationships", icon: "22" },
  { id: "spring-rest", day: 31, title: "Your first REST API", topic: "Spring Boot controllers and endpoints", icon: "31" },
];

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("vamica-token") || "");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("vamica-user") || "null"); } catch { return null; }
  });
  const [page, setPage] = useState(() => window.location.pathname.replace("/", "") || (token ? "dashboard" : "login"));
  const [message, setMessage] = useState("");

  function signIn(data) {
    localStorage.setItem("vamica-token", data.token);
    localStorage.setItem("vamica-user", JSON.stringify({ email: data.email, role: data.role }));
    setToken(data.token);
    setUser({ email: data.email, role: data.role });
    navigate(data.role === "ADMIN" ? "admin" : "dashboard");
  }

  function signOut() {
    localStorage.removeItem("vamica-token");
    localStorage.removeItem("vamica-user");
    setToken("");
    setUser(null);
    navigate("login");
  }

  function navigate(nextPage) {
    window.history.pushState({}, "", `/${nextPage}`);
    setPage(nextPage);
    setMessage("");
  }

  useEffect(() => {
    const onPopState = () => setPage(window.location.pathname.replace("/", "") || "login");
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  if (page === "reset-password") {
    const resetToken = new URLSearchParams(window.location.search).get("token") || "";
    return <ResetPassword resetToken={resetToken} onNavigate={navigate} />;
  }
  if (page === "login" || page === "register" || page === "forgot-password") {
    return <AuthPage page={page} onNavigate={navigate} onSignIn={signIn} />;
  }
  if (!token || !user) return <AuthPage page="login" onNavigate={navigate} onSignIn={signIn} />;
  if (page === "admin") {
    if (user.role !== "ADMIN") return <Dashboard user={user} token={token} onSignOut={signOut} onNavigate={navigate} />;
    return <AdminPanel token={token} user={user} onSignOut={signOut} onNavigate={navigate} />;
  }
  return <Dashboard user={user} token={token} onSignOut={signOut} onNavigate={navigate} />;
}

function Brand({ compact = false }) {
  return <div className={`brand ${compact ? "brand-compact" : ""}`}>
    <div className="brand-mark">V</div>
    {!compact && <div><strong>vamica</strong><span>IT ACADEMY</span></div>}
  </div>;
}

function AuthPage({ page, onNavigate, onSignIn }) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      if (page === "forgot-password") {
        const result = await api("/api/auth/forgot-password", { method: "POST", body: { contact: email } });
        setSuccess(result.message);
      } else {
        const data = await api(`/api/auth/${page}`, {
          method: "POST",
          body: page === "register" ? { email, phone, password } : { email, password },
        });
        onSignIn(data);
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const heading = page === "register" ? "Create your learning account" : page === "forgot-password" ? "Reset your password" : "Welcome back";
  const intro = page === "forgot-password"
    ? "Enter the email on your account. An admin will review your request and share a secure reset link."
    : page === "register" ? "Your career switch starts with one small step." : "Pick up where your IT career journey left off.";

  return <main className="auth-layout">
    <section className="auth-aside">
      <Brand />
      <div className="aside-copy">
        <div className="eyebrow"><span className="pulse-dot" /> YOUR NEXT CHAPTER STARTS HERE</div>
        <h1>Build skills.<br /><em>Build your future.</em></h1>
        <p>A focused learning space to help you move from manufacturing into a rewarding career in software.</p>
        <div className="aside-stat"><div className="avatar-stack"><span>J</span><span>R</span><span>A</span><span>+</span></div><div><strong>One lesson at a time</strong><small>Progress saved to your account</small></div></div>
      </div>
      <div className="aside-footer">A practical path to your first IT role <span>✦</span></div>
    </section>
    <section className="auth-main">
      <div className="auth-mobile-brand"><Brand /></div>
      <div className="auth-card">
        <div className="auth-step">{page === "register" ? "GET STARTED" : page === "forgot-password" ? "ACCOUNT RECOVERY" : "YOUR LEARNING SPACE"}</div>
        <h2>{heading}</h2>
        <p className="muted">{intro}</p>
        <form onSubmit={submit} className="form-stack">
          <label>{page === "forgot-password" ? "Email address or phone number" : "Email address"}<input type={page === "forgot-password" ? "text" : "email"} autoComplete={page === "forgot-password" ? "username" : "email"} placeholder={page === "forgot-password" ? "you@example.com or +91 98765 43210" : "you@example.com"} value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          {page === "register" && <label>Phone number <span className="optional">(optional)</span><input type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>}
          {page !== "forgot-password" && <label>Password<div className="input-wrap"><input type="password" autoComplete={page === "register" ? "new-password" : "current-password"} placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required /><span className="input-lock">⌑</span></div></label>}
          {page === "login" && <div className="forgot-row"><span>Secure sign-in</span><button type="button" className="text-button" onClick={() => onNavigate("forgot-password")}>Forgot password?</button></div>}
          {error && <div className="notice error-notice" role="alert">{error}</div>}
          {success && <div className="notice success-notice" role="status">{success}</div>}
          <button className="primary-button" disabled={busy}>{busy ? "Please wait…" : page === "login" ? "Sign in to your account" : page === "register" ? "Create account" : "Send recovery request"} <span>→</span></button>
        </form>
        <div className="auth-switch">
          {page === "login" && <>New to Vamica? <button onClick={() => onNavigate("register")}>Create an account</button></>}
          {page === "register" && <>Already have an account? <button onClick={() => onNavigate("login")}>Sign in</button></>}
          {page === "forgot-password" && <button onClick={() => onNavigate("login")}>← Back to sign in</button>}
        </div>
        <div className="privacy-note"><span>◈</span> Your password is encrypted and never visible to admins.</div>
      </div>
      <div className="auth-copyright">© 2026 Vamica IT Academy <span>•</span> Learn at your own pace</div>
    </section>
  </main>;
}

function ResetPassword({ resetToken, onNavigate }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!resetToken) return setError("This reset link is incomplete. Ask an admin for a new one.");
    if (password !== confirm) return setError("The passwords do not match.");
    setBusy(true);
    try {
      const result = await api("/api/auth/reset-password", { method: "POST", body: { token: resetToken, password } });
      setSuccess(result.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="reset-page">
    <div className="reset-card"><Brand />
      <div className="auth-step">ACCOUNT RECOVERY</div><h2>Choose a new password</h2>
      <p className="muted">Use at least 8 characters. Your link can only be used once.</p>
      <form className="form-stack" onSubmit={submit}>
        <label>New password<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        <label>Confirm password<input type="password" autoComplete="new-password" minLength={8} value={confirm} onChange={(event) => setConfirm(event.target.value)} required /></label>
        {error && <div className="notice error-notice" role="alert">{error}</div>}
        {success && <div className="notice success-notice" role="status">{success}</div>}
        {success ? <button type="button" className="primary-button" onClick={() => onNavigate("login")}>Go to sign in <span>→</span></button>
          : <button className="primary-button" disabled={busy}>{busy ? "Updating…" : "Update password"} <span>→</span></button>}
      </form>
    </div>
  </main>;
}

function Dashboard({ user, token, onSignOut, onNavigate }) {
  const [completed, setCompleted] = useState([]);
  const [streak, setStreak] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const completionPercent = Math.round((completed.length / LESSONS.length) * 100);
  const nextLesson = LESSONS.find((lesson) => !completed.includes(lesson.id)) || LESSONS[LESSONS.length - 1];
  const firstName = useMemo(() => user.email.split("@")[0].split(/[._-]/)[0], [user.email]);

  useEffect(() => {
    api("/api/progress", { token })
      .then((data) => { setCompleted(data.completedLessons || []); setStreak(data.streak || 0); })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function completeLesson(id) {
    setError("");
    try {
      const data = await api(`/api/progress/${id}/complete`, { method: "POST", token });
      setCompleted(data.completedLessons || []);
      setStreak(data.streak || 0);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <Brand />
      <div className="nav-label">LEARNING</div>
      <button className="side-link active"><span>⌂</span> My dashboard</button>
      <button className="side-link" onClick={() => document.getElementById("roadmap")?.scrollIntoView({ behavior: "smooth" })}><span>▤</span> 60-day roadmap</button>
      <button className="side-link" onClick={() => document.getElementById("roadmap")?.scrollIntoView({ behavior: "smooth" })}><span>⌘</span> Learning path</button>
      <div className="nav-label nav-label-spaced">YOUR ACCOUNT</div>
      {user.role === "ADMIN" && <button className="side-link" onClick={() => onNavigate("admin")}><span>⚙</span> Admin panel</button>}
      <button className="side-link" onClick={onSignOut}><span>↪</span> Sign out</button>
      <div className="sidebar-bottom"><div className="support-icon">✦</div><strong>Small steps add up.</strong><p>Consistency today creates opportunities tomorrow.</p></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Dashboard</strong></div><div className="top-user"><div className="user-avatar">{firstName.slice(0, 1).toUpperCase()}</div><div><strong>{firstName}</strong><small>Student account</small></div><button className="logout-icon" aria-label="Sign out" onClick={onSignOut}>↗</button></div></header>
      <div className="page-content">
        <div className="welcome-row"><div><div className="eyebrow">YOUR PERSONAL LEARNING SPACE</div><h1>Good to see you, {firstName} <span className="wave">✦</span></h1><p className="muted">A little progress each day adds up to big results.</p></div><div className="date-chip"><span>◷</span> 3 hrs / day goal</div></div>
        {error && <div className="notice error-notice dashboard-notice" role="alert">{error}</div>}
        <section className="stats-grid">
          <article className="stat-card progress-stat"><div className="stat-top"><span>COURSE PROGRESS</span><span className="stat-icon violet">↗</span></div><div className="stat-number">{completionPercent}<small>%</small></div><div className="progress-track"><div style={{ width: `${completionPercent}%` }} /></div><div className="stat-foot">{completed.length} of {LESSONS.length} starter lessons</div></article>
          <article className="stat-card"><div className="stat-top"><span>LESSONS COMPLETED</span><span className="stat-icon green">✓</span></div><div className="stat-number">{completed.length}<small>/{LESSONS.length}</small></div><div className="stat-foot">Keep your momentum going</div></article>
          <article className="stat-card"><div className="stat-top"><span>LEARNING STREAK</span><span className="stat-icon amber">✳</span></div><div className="stat-number">{streak}<small> days</small></div><div className="stat-foot">Your consistency matters</div></article>
        </section>
        <section className="continue-card">
          <div className="continue-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="book-art">⌘</div></div>
          <div className="continue-copy"><div className="eyebrow">YOUR NEXT STEP <span className="lesson-day">DAY {nextLesson.day}</span></div><h2>{loading ? "Loading your progress…" : `Continue with ${nextLesson.title}`}</h2><p>{nextLesson.topic}. Learn it in a focused, practical session.</p><button className="primary-button compact-button" onClick={() => document.getElementById("lesson-next")?.scrollIntoView({ behavior: "smooth", block: "center" })}>Go to lesson <span>→</span></button></div>
          <div className="continue-decoration">✳</div>
        </section>
        <section className="roadmap-section" id="roadmap">
          <div className="section-heading"><div><div className="eyebrow">YOUR CURRICULUM</div><h2>Learning roadmap</h2><p className="muted">A practical foundation for your move into software development.</p></div><span className="roadmap-count">60 DAY PROGRAM</span></div>
          <div className="lesson-list">{LESSONS.map((lesson) => {
            const done = completed.includes(lesson.id);
            return <article className={`lesson-row ${done ? "lesson-done" : ""}`} id={lesson.id === nextLesson.id ? "lesson-next" : undefined} key={lesson.id}>
              <div className={`lesson-number ${done ? "number-done" : ""}`}>{done ? "✓" : lesson.icon}</div>
              <div className="lesson-copy"><div className="lesson-title">Day {lesson.day}: {lesson.title}</div><div className="lesson-topic">{lesson.topic}</div></div>
              {done ? <span className="completed-pill">Completed</span> : <button className="complete-button" onClick={() => completeLesson(lesson.id)}>Mark complete <span>→</span></button>}
            </article>;
          })}</div>
          <div className="roadmap-note"><span>✦</span> This is your starter roadmap. Lessons and assessments can grow as your learning program expands.</div>
        </section>
        <footer className="dashboard-footer">Made for your next chapter <span>✦</span></footer>
      </div>
    </main>
  </div>;
}

function AdminPanel({ token, user, onSignOut, onNavigate }) {
  const [requests, setRequests] = useState([]);
  const [links, setLinks] = useState({});
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [loadingId, setLoadingId] = useState("");

  async function loadRequests() {
    try {
      setRequests(await api("/api/admin/password-reset-requests", { token }));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => { loadRequests(); }, [token]);

  async function generateLink(id) {
    setLoadingId(id);
    setError("");
    try {
      const data = await api(`/api/admin/password-reset-requests/${id}/link`, { method: "POST", token });
      setLinks((current) => ({ ...current, [id]: data.resetUrl }));
      await loadRequests();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingId("");
    }
  }

  async function copyLink(id, link) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(id);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setError("Could not copy the link. Select and copy it manually.");
    }
  }

  return <div className="app-shell">
    <aside className="sidebar"><Brand /><div className="nav-label">ADMINISTRATION</div><button className="side-link active"><span>⚙</span> Admin panel</button><button className="side-link" onClick={() => onNavigate("dashboard")}><span>⌂</span> Student dashboard</button><button className="side-link" onClick={onSignOut}><span>↪</span> Sign out</button><div className="sidebar-bottom"><div className="support-icon">!</div><strong>Verify before sharing</strong><p>Confirm the student's identity through a trusted channel before sending a reset link.</p></div></aside>
    <main className="main-content"><header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Admin panel</strong></div><div className="top-user"><div className="user-avatar admin-avatar">A</div><div><strong>{user.email}</strong><small>Administrator</small></div><button className="logout-icon" aria-label="Sign out" onClick={onSignOut}>↗</button></div></header>
      <div className="page-content admin-content"><div className="welcome-row"><div><div className="eyebrow">ACCOUNT SUPPORT</div><h1>Password recovery requests</h1><p className="muted">Review requests and issue a one-time link only after verifying the person.</p></div><button className="secondary-button" onClick={loadRequests}>↻ Refresh</button></div>
        <div className="admin-warning"><span>ⓘ</span><div><strong>Manually send links by email or SMS</strong><p>Copy the one-time link and send it to the account holder by email or SMS after independently verifying their identity. Links expire in 30 minutes. Never ask a user for their password.</p></div></div>
        {error && <div className="notice error-notice" role="alert">{error}</div>}
        <section className="request-panel"><div className="request-panel-head"><div><h2>Recent requests</h2><p>Requests are private to administrators. The learner's password is never shown.</p></div><span className="request-count">{requests.length} shown</span></div>
          {!requests.length ? <div className="empty-state"><div>✉</div><strong>No recovery requests yet</strong><p>New requests will appear here.</p></div> : <div className="request-list">{requests.map((request) => <article className="request-row" key={request.id}><div className="request-avatar">{request.email.slice(0, 1).toUpperCase()}</div><div className="request-person"><strong>{request.email}</strong><span>{request.phone || "No phone on file"} · {new Date(request.createdAt).toLocaleString()}</span></div><span className={`request-status ${request.status.toLowerCase()}`}>{request.status.replace("_", " ")}</span>{request.status === "COMPLETED" ? <span className="completed-pill">Resolved</span> : <button className="complete-button" disabled={loadingId === request.id} onClick={() => generateLink(request.id)}>{loadingId === request.id ? "Creating…" : "Generate link"} <span>→</span></button>}
            {links[request.id] && <div className="generated-link"><span>{links[request.id]}</span><button onClick={() => copyLink(request.id, links[request.id])}>{copied === request.id ? "Copied ✓" : "Copy link"}</button></div>}
          </article>)}</div>}
        </section>
      </div>
    </main>
  </div>;
}

export default App;
