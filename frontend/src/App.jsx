import { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";
import { LESSONS, PHASES } from "./curriculum.js";
import EnglishConversationPage from "./EnglishConversationPage.jsx";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("vamica-token") || "");
  const [theme, setTheme] = useState(() => localStorage.getItem("vamica-theme") || "light");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("vamica-user") || "null"); } catch { return null; }
  });
  const [page, setPage] = useState(() => window.location.pathname.replace("/", "") || (token ? "dashboard" : "login"));
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("vamica-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => current === "light" ? "dark" : "light");
  }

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
    return <ResetPassword resetToken={resetToken} onNavigate={navigate} theme={theme} onToggleTheme={toggleTheme} />;
  }
  if (page === "login" || page === "register" || page === "forgot-password") {
    return <AuthPage page={page} onNavigate={navigate} onSignIn={signIn} theme={theme} onToggleTheme={toggleTheme} />;
  }
  if (!token || !user) return <AuthPage page="login" onNavigate={navigate} onSignIn={signIn} theme={theme} onToggleTheme={toggleTheme} />;
  if (page === "admin") {
    if (user.role !== "ADMIN") return <Dashboard user={user} token={token} onSignOut={signOut} onNavigate={navigate} theme={theme} onToggleTheme={toggleTheme} />;
    return <AdminPanel token={token} user={user} onSignOut={signOut} onNavigate={navigate} theme={theme} onToggleTheme={toggleTheme} />;
  }
  return <Dashboard user={user} token={token} onSignOut={signOut} onNavigate={navigate} theme={theme} onToggleTheme={toggleTheme} />;
}

function ThemeToggle({ theme, onToggleTheme }) {
  const isDark = theme === "dark";
  return <button className="theme-toggle" type="button" onClick={onToggleTheme} aria-label={`Switch to ${isDark ? "light" : "dark"} mode`} title={`Switch to ${isDark ? "light" : "dark"} mode`}>
    <Icon name={isDark ? "sun" : "moon"} size={15} /><span className="theme-toggle-label">{isDark ? "Light mode" : "Dark mode"}</span>
  </button>;
}

const ICONS = {
  home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  roadmap: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  projects: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M3 10h18" /></>,
  spark: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z" /></>,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8z" /></>,
  logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
  moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  flame: <path d="M12 22a7 7 0 0 0 7-7c0-3.6-2.3-5.9-4-7-.2 2-1 3-2 3-1-4-3-7-6-9 0 4-1 6-2 8a7 7 0 0 0 7 12z" />,
  layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><path d="M12 2v2m10 8h-2" /></>,
};

function Icon({ name, size = 16, className = "" }) {
  return <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>;
}

function Brand({ compact = false }) {
  return <div className={`brand ${compact ? "brand-compact" : ""}`}>
    <div className="brand-mark">V</div>
    {!compact && <div><strong>vamica</strong><span>IT ACADEMY</span></div>}
  </div>;
}

function AuthPage({ page, onNavigate, onSignIn, theme, onToggleTheme }) {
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
    ? "Enter the email or phone number on your account. An admin will review your request and share a secure reset link."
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
      <div className="auth-theme-control"><ThemeToggle theme={theme} onToggleTheme={onToggleTheme} /></div>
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

function ResetPassword({ resetToken, onNavigate, theme, onToggleTheme }) {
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
    <div className="reset-card"><div className="reset-topline"><Brand /><ThemeToggle theme={theme} onToggleTheme={onToggleTheme} /></div>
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

function Dashboard({ user, token, onSignOut, onNavigate, theme, onToggleTheme }) {
  const [completed, setCompleted] = useState([]);
  const [streak, setStreak] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState("home");
  const [activeLessonId, setActiveLessonId] = useState("");
  const [goalHours, setGoalHours] = useState(() => Number(localStorage.getItem("vamica-study-goal")) || 3);
  const completionPercent = Math.round((completed.filter((id) => LESSONS.some((lesson) => lesson.id === id)).length / LESSONS.length) * 100);
  const nextLesson = LESSONS.find((lesson) => !completed.includes(lesson.id)) || LESSONS[LESSONS.length - 1];
  const firstName = useMemo(() => user.email.split("@")[0].split(/[._-]/)[0], [user.email]);
  const activeLesson = LESSONS.find((lesson) => lesson.id === activeLessonId);
  const sectionName = { home: "Overview", roadmap: "60-day roadmap", math: "Math tricks", projects: "Portfolio projects", interviews: "Interview preparation", communication: "Communication practice", "english-conversation": "English conversation", profile: "My profile", settings: "Settings" }[section];

  useEffect(() => {
    api("/api/progress", { token })
      .then((data) => { setCompleted(data.completedLessons || []); setStreak(data.streak || 0); })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [token]);

  function openLesson(id) {
    setActiveLessonId(id);
    setSection("learn");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openSection(nextSection) {
    setActiveLessonId("");
    setSection(nextSection);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateGoal(hours) {
    setGoalHours(Number(hours));
    localStorage.setItem("vamica-study-goal", String(hours));
  }

  async function completeLesson(id) {
    setError("");
    try {
      const data = await api(`/api/progress/${id}/complete`, { method: "POST", token });
      setCompleted(data.completedLessons || []);
      setStreak(data.streak || 0);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <Brand />
      <div className="nav-label">LEARNING</div>
      <button className={`side-link ${section === "home" ? "active" : ""}`} onClick={() => openSection("home")}><Icon name="home" /> Overview</button>
      <button className={`side-link ${section === "roadmap" || section === "learn" ? "active" : ""}`} onClick={() => openSection("roadmap")}><Icon name="roadmap" /> 60-day roadmap</button>
      <button className={`side-link ${section === "math" ? "active" : ""}`} onClick={() => openSection("math")}><Icon name="target" /> Math tricks</button>
      <button className={`side-link ${section === "projects" ? "active" : ""}`} onClick={() => openSection("projects")}><Icon name="projects" /> Portfolio projects</button>
      <button className={`side-link ${section === "interviews" ? "active" : ""}`} onClick={() => openSection("interviews")}><Icon name="spark" /> Interview prep</button>
      <button className={`side-link ${section === "communication" ? "active" : ""}`} onClick={() => openSection("communication")}><Icon name="spark" /> Speak & communicate</button>
      <button className={`side-link ${section === "english-conversation" ? "active" : ""}`} onClick={() => openSection("english-conversation")}><Icon name="spark" /> English conversation</button>
      <div className="nav-label nav-label-spaced">YOUR ACCOUNT</div>
      <button className={`side-link ${section === "profile" ? "active" : ""}`} onClick={() => openSection("profile")}><Icon name="user" /> My profile</button>
      <button className={`side-link ${section === "settings" ? "active" : ""}`} onClick={() => openSection("settings")}><Icon name="settings" /> Settings</button>
      {user.role === "ADMIN" && <button className="side-link" onClick={() => onNavigate("admin")}><Icon name="settings" /> Admin panel</button>}
      <button className="side-link" onClick={onSignOut}><Icon name="logout" /> Sign out</button>
      <div className="sidebar-bottom"><div className="support-icon"><Icon name="spark" size={14} /></div><strong>Your experience is an advantage.</strong><p>Bring your manufacturing knowledge into every project you build.</p></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">Vamica Academy <span>/</span> <strong>{activeLesson ? `Day ${activeLesson.day}: ${activeLesson.title}` : sectionName}</strong></div><div className="topbar-actions"><ThemeToggle theme={theme} onToggleTheme={onToggleTheme} /><ProfileMenu firstName={firstName} email={user.email} role={user.role} onSignOut={onSignOut} onSettings={() => openSection("settings")} /></div></header>
      <div className="page-content learning-content">
        {error && <div className="notice error-notice dashboard-notice" role="alert">{error}</div>}
        {activeLesson ? <LessonExperience
          lesson={activeLesson}
          completed={completed.includes(activeLesson.id)}
          onBack={() => openSection("roadmap")}
          onComplete={completeLesson}
          onSelect={openLesson}
        /> : section === "home" ? <LearningOverview
          firstName={firstName}
          completed={completed}
          completionPercent={completionPercent}
          streak={streak}
          nextLesson={nextLesson}
          loading={loading}
          goalHours={goalHours}
          onSelect={openLesson}
          onShowRoadmap={() => openSection("roadmap")}
        /> : section === "settings" ? <SettingsPage
          user={user}
          theme={theme}
          goalHours={goalHours}
          onToggleTheme={onToggleTheme}
          onGoalChange={updateGoal}
        /> : section === "profile" ? <ProfilePage
          user={user}
          completed={completed}
          streak={streak}
          goalHours={goalHours}
        /> : section === "math" ? <MathTricksPage /> : section === "communication" ? <CommunicationPracticePage /> : section === "english-conversation" ? <EnglishConversationPage token={token} /> : <CurriculumPage
          section={section}
          completed={completed}
          onSelect={openLesson}
          onHome={() => openSection("home")}
        />}
      </div>
    </main>
  </div>;
}

function ProfileMenu({ firstName, email, role, onSignOut, onSettings }) {
  function closeMenu(event) {
    const menu = event.currentTarget.closest("details");
    if (menu) menu.open = false;
  }

  return <details className="profile-menu">
    <summary className="profile-trigger" aria-label="Open account menu">
      <span className="user-avatar">{firstName.slice(0, 1).toUpperCase()}</span>
      <span className="profile-trigger-copy"><strong>{firstName}</strong><small>{role === "ADMIN" ? "Administrator" : "Student"}</small></span>
      <span className="profile-chevron" aria-hidden="true">⌄</span>
    </summary>
    <div className="profile-popover">
      <div className="profile-popover-heading"><strong>{firstName}</strong><small>{email}</small></div>
      {onSettings && <button className="profile-menu-item" onClick={(event) => { closeMenu(event); onSettings(); }}><Icon name="settings" /> <span>Settings</span></button>}
      <button className="profile-menu-item signout-item" onClick={(event) => { closeMenu(event); onSignOut(); }}><Icon name="logout" /> <span>Sign out</span></button>
    </div>
  </details>;
}

function SettingsPage({ user, theme, goalHours, onToggleTheme, onGoalChange }) {
  return <section className="account-page">
    <div className="account-page-heading"><span className="section-kicker">MAKE IT YOURS</span><h1>Settings</h1><p>Choose how your learning space looks and set a realistic daily target.</p></div>
    <div className="settings-grid">
      <article className="settings-card"><div className="settings-card-icon"><Icon name="moon" size={18} /></div><div className="settings-card-copy"><h2>Appearance</h2><p>Choose a comfortable theme. This preference is saved on this browser.</p></div><div className="settings-control"><span>{theme === "dark" ? "Dark theme" : "Light theme"}</span><ThemeToggle theme={theme} onToggleTheme={onToggleTheme} /></div></article>
      <article className="settings-card"><div className="settings-card-icon"><Icon name="clock" size={18} /></div><div className="settings-card-copy"><h2>Daily study goal</h2><p>A steady, achievable routine beats occasional long sessions.</p></div><label className="goal-select-label" htmlFor="study-goal">Hours per day<select id="study-goal" value={goalHours} onChange={(event) => onGoalChange(event.target.value)}><option value="1">1 hour</option><option value="2">2 hours</option><option value="3">3 hours</option><option value="4">4 hours</option></select></label></article>
      <article className="settings-card account-settings-card"><div className="settings-card-icon"><Icon name="user" size={18} /></div><div className="settings-card-copy"><h2>Account</h2><p>Your sign-in details are private. Passwords are never shown in this area.</p></div><div className="account-setting-value"><small>REGISTERED EMAIL</small><strong>{user.email}</strong></div></article>
    </div>
  </section>;
}

function ProfilePage({ user, completed, streak, goalHours }) {
  const completedCount = completed.filter((id) => LESSONS.some((lesson) => lesson.id === id)).length;
  return <section className="account-page">
    <div className="account-page-heading"><span className="section-kicker">YOUR LEARNING IDENTITY</span><h1>My profile</h1><p>A snapshot of your progress and account in the Vamica learning program.</p></div>
    <article className="profile-card">
      <div className="profile-card-banner"><div className="profile-large-avatar">{user.email.slice(0, 1).toUpperCase()}</div><div><span className="section-kicker">VAMICA LEARNER</span><h2>{user.email.split("@")[0]}</h2><p>{user.role === "ADMIN" ? "Administrator" : "Career switcher · Software development"}</p></div></div>
      <div className="profile-details"><div><small>EMAIL ADDRESS</small><strong>{user.email}</strong></div><div><small>ACCOUNT TYPE</small><strong>{user.role === "ADMIN" ? "Administrator" : "Learner"}</strong></div></div>
      <div className="profile-metrics"><div><strong>{completedCount}<small> / 60</small></strong><span>LESSONS COMPLETED</span></div><div><strong>{streak}<small> days</small></strong><span>LEARNING STREAK</span></div><div><strong>{goalHours}<small> hr / day</small></strong><span>STUDY GOAL</span></div></div>
    </article>
  </section>;
}

const MATH_TRICK_CATEGORIES = [
  {
    id: "addition",
    label: "Addition",
    symbol: "+",
    intro: "Make friendly numbers, then adjust. Your answer stays the same when you move a little from one number to another.",
    tricks: [
      { title: "Make a ten", explanation: "When two small numbers are close to 10, move just enough to make 10 first.", example: "8 + 7", steps: ["8 needs 2 to become 10.", "Split 7 into 2 and 5.", "10 + 5 = 15."], practice: "9 + 6", answer: "9 needs 1 to become 10. Split 6 into 1 and 5: 10 + 5 = 15." },
      { title: "Make a hundred", explanation: "Move a few units from the second number to turn the first number into 100.", example: "198 + 37", steps: ["198 needs 2 to become 200.", "Take 2 from 37, leaving 35.", "200 + 35 = 235."], practice: "99 + 26", answer: "99 needs 1 to become 100. Take 1 from 26, leaving 25: 100 + 25 = 125." },
      { title: "Add tens and ones separately", explanation: "Break each number into tens and ones. Add the tens together, then add the ones.", example: "46 + 32", steps: ["40 + 30 = 70.", "6 + 2 = 8.", "70 + 8 = 78."], practice: "53 + 24", answer: "50 + 20 = 70, and 3 + 4 = 7. Then 70 + 7 = 77." },
      { title: "Add 9 by adding 10", explanation: "Adding 10 is easy. Add 10, then take 1 back because 9 is one less than 10.", example: "56 + 9", steps: ["56 + 10 = 66.", "Take away 1.", "66 - 1 = 65."], practice: "34 + 9", answer: "34 + 10 = 44, then 44 - 1 = 43." },
      { title: "Use a double for near doubles", explanation: "If the numbers are almost the same, double one number and add or subtract the small difference.", example: "28 + 29", steps: ["28 + 28 = 56.", "29 is 1 more than 28.", "56 + 1 = 57."], practice: "16 + 17", answer: "16 + 16 = 32, then add 1: 33." },
      { title: "Add 99 by adding 100", explanation: "Add 100 first, then take 1 away because 99 is one less than 100.", example: "246 + 99", steps: ["246 + 100 = 346.", "Take away 1.", "346 - 1 = 345."], practice: "58 + 99", answer: "58 + 100 = 158. Take away 1: 157." },
      { title: "Add 8 by adding 10", explanation: "Add 10, then take away 2 because 8 is two less than 10.", example: "45 + 8", steps: ["45 + 10 = 55.", "Take away 2.", "55 - 2 = 53."], practice: "37 + 8", answer: "37 + 10 = 47. Take away 2: 45." },
      { title: "Pair numbers that make tens", explanation: "When adding several numbers, look for pairs that make 10, 20, or another friendly number.", example: "27 + 35 + 13 + 25", steps: ["Pair 27 + 13 = 40.", "Pair 35 + 25 = 60.", "40 + 60 = 100."], practice: "16 + 24 + 32 + 28", answer: "Pair 16 + 24 = 40 and 32 + 28 = 60. Then 40 + 60 = 100." },
    ],
  },
  {
    id: "subtraction",
    label: "Subtraction",
    symbol: "−",
    intro: "Subtract by finding the gap, using a friendly number, or splitting a number into tens and ones.",
    tricks: [
      { title: "Count up to find the gap", explanation: "For close numbers, start at the smaller number and count up to the bigger one.", example: "52 - 48", steps: ["48 to 50 is 2.", "50 to 52 is 2.", "2 + 2 = 4, so the gap is 4."], practice: "73 - 69", answer: "69 to 70 is 1, and 70 to 73 is 3. The gap is 1 + 3 = 4." },
      { title: "Subtract a friendly number", explanation: "Round the number you subtract to a nearby easy number, then fix the small change.", example: "63 - 28", steps: ["28 is 2 less than 30.", "63 - 30 = 33.", "We subtracted 2 too many, so add 2 back: 35."], practice: "81 - 39", answer: "39 is 1 less than 40. 81 - 40 = 41, then add 1 back: 42." },
      { title: "Take away tens and ones", explanation: "Split both numbers into tens and ones, then subtract each part.", example: "87 - 42", steps: ["80 - 40 = 40.", "7 - 2 = 5.", "40 + 5 = 45."], practice: "96 - 53", answer: "90 - 50 = 40, and 6 - 3 = 3. The answer is 43." },
      { title: "Use addition to check", explanation: "Subtraction asks what is left. You can check by adding the answer back to the number you took away.", example: "100 - 67", steps: ["67 to 70 is 3.", "70 to 100 is 30.", "3 + 30 = 33. Check: 67 + 33 = 100."], practice: "90 - 58", answer: "58 to 60 is 2, and 60 to 90 is 30. The answer is 32. Check: 58 + 32 = 90." },
      { title: "Subtract 9 by subtracting 10", explanation: "Take away 10 first, then put 1 back because 9 is one less than 10.", example: "72 - 9", steps: ["72 - 10 = 62.", "Put 1 back.", "62 + 1 = 63."], practice: "46 - 9", answer: "46 - 10 = 36. Put 1 back: 37." },
      { title: "Keep the gap the same", explanation: "Add or subtract the same amount from both numbers. Their distance apart does not change.", example: "83 - 47", steps: ["Subtract 3 from both numbers: 80 - 44.", "80 - 44 = 36.", "So 83 - 47 = 36."], practice: "61 - 28", answer: "Subtract 1 from both numbers: 60 - 27 = 33." },
      { title: "Subtract in friendly chunks", explanation: "Break the number you are taking away into tens and ones, then subtract one chunk at a time.", example: "154 - 68", steps: ["Take away 60: 154 - 60 = 94.", "Take away the remaining 8: 94 - 8 = 86.", "So 154 - 68 = 86."], practice: "127 - 54", answer: "Take away 50 to get 77, then take away 4: 73." },
    ],
  },
  {
    id: "multiplication",
    label: "Multiplication",
    symbol: "×",
    intro: "Multiplication is equal groups. Break a hard number into smaller friendly parts and multiply each part.",
    tricks: [
      { title: "Break apart one number", explanation: "Split a number into tens and ones, multiply each piece, then add the pieces.", example: "23 × 4", steps: ["Split 23 into 20 and 3.", "20 × 4 = 80; 3 × 4 = 12.", "80 + 12 = 92."], practice: "32 × 3", answer: "30 × 3 = 90, and 2 × 3 = 6. 90 + 6 = 96." },
      { title: "Multiply by 5", explanation: "Multiplying by 5 is the same as multiplying by 10 and then sharing the answer into 2 equal parts.", example: "68 × 5", steps: ["68 × 10 = 680.", "Half of 680 is 340.", "So 68 × 5 = 340."], practice: "42 × 5", answer: "42 × 10 = 420. Half of 420 is 210." },
      { title: "Multiply by 9", explanation: "9 is one less than 10, so multiply by 10 and subtract one copy of the number.", example: "47 × 9", steps: ["47 × 10 = 470.", "Take away 47.", "470 - 47 = 423."], practice: "26 × 9", answer: "26 × 10 = 260. Then 260 - 26 = 234." },
      { title: "Multiply by 11", explanation: "11 means 10 groups plus 1 more group. Add those two easy products.", example: "34 × 11", steps: ["34 × 10 = 340.", "Add one more 34.", "340 + 34 = 374."], practice: "21 × 11", answer: "21 × 10 = 210. Add 21: 231." },
      { title: "Double one, halve the other", explanation: "You can double one factor and halve the other; the total product stays the same.", example: "16 × 25", steps: ["Half 16 to get 8, and double 25 to get 50: 8 × 50.", "Half 8 to get 4, and double 50 to get 100: 4 × 100.", "4 × 100 = 400."], practice: "12 × 25", answer: "Half 12 and double 25: 6 × 50. Half 6 and double 50: 3 × 100 = 300." },
      { title: "Square a number ending in 5", explanation: "For a number ending in 5, multiply the part before 5 by the next whole number, then put 25 at the end.", example: "35 × 35", steps: ["The part before 5 is 3; the next number is 4.", "3 × 4 = 12.", "Put 25 after 12: 1,225."], practice: "25 × 25", answer: "2 × 3 = 6. Put 25 after 6: 625." },
      { title: "Use 100 for numbers near 100", explanation: "If a number is just below 100, multiply 100 first, then subtract the extra groups.", example: "98 × 7", steps: ["100 × 7 = 700.", "98 is 2 less than 100, so subtract 2 × 7 = 14.", "700 - 14 = 686."], practice: "99 × 6", answer: "100 × 6 = 600. Subtract 6 because 99 is one less than 100: 594." },
      { title: "Multiply by 2: double it", explanation: "Multiplying by 2 means having two equal groups, so just add the number to itself.", example: "37 × 2", steps: ["37 + 37 means two groups of 37.", "30 + 30 = 60.", "7 + 7 = 14; 60 + 14 = 74."], practice: "46 × 2", answer: "Double 40 to get 80 and double 6 to get 12. 80 + 12 = 92." },
      { title: "Multiply by 4: double twice", explanation: "Four is two groups of two. Double the number, then double that answer.", example: "31 × 4", steps: ["Double 31: 31 × 2 = 62.", "Double 62: 62 × 2 = 124.", "So 31 × 4 = 124."], practice: "17 × 4", answer: "Double 17 to get 34, then double 34 to get 68." },
      { title: "Multiply by 12 as 10 plus 2", explanation: "Split 12 into 10 and 2, multiply both parts, then add the results.", example: "24 × 12", steps: ["24 × 10 = 240.", "24 × 2 = 48.", "240 + 48 = 288."], practice: "15 × 12", answer: "15 × 10 = 150 and 15 × 2 = 30. Add them: 180." },
    ],
  },
  {
    id: "division",
    label: "Division",
    symbol: "÷",
    intro: "Division shares things into equal groups. Multiplication is its partner and can help you check your answer.",
    tricks: [
      { title: "Use the multiplication family", explanation: "Ask which number times the divisor makes the number you are sharing.", example: "84 ÷ 7", steps: ["Think: 7 times what equals 84?", "7 × 12 = 84.", "So 84 ÷ 7 = 12."], practice: "63 ÷ 9", answer: "9 × 7 = 63, so 63 ÷ 9 = 7." },
      { title: "Split into easy pieces", explanation: "Break the number being divided into parts that are easy to divide.", example: "168 ÷ 4", steps: ["Split 168 into 160 and 8.", "160 ÷ 4 = 40; 8 ÷ 4 = 2.", "40 + 2 = 42."], practice: "96 ÷ 3", answer: "Split 96 into 90 and 6. 90 ÷ 3 = 30, 6 ÷ 3 = 2, so the answer is 32." },
      { title: "Divide by 5", explanation: "Dividing by 5 is the same as doubling the number and then dividing by 10.", example: "145 ÷ 5", steps: ["Double 145: 145 × 2 = 290.", "Divide 290 by 10: 29.", "So 145 ÷ 5 = 29."], practice: "85 ÷ 5", answer: "85 × 2 = 170. 170 ÷ 10 = 17." },
      { title: "Divide by 25", explanation: "There are 4 groups of 25 in 100. Multiply by 4, then divide by 100.", example: "600 ÷ 25", steps: ["600 × 4 = 2,400.", "2,400 ÷ 100 = 24.", "So 600 ÷ 25 = 24."], practice: "300 ÷ 25", answer: "300 × 4 = 1,200. 1,200 ÷ 100 = 12." },
      { title: "Divide by 4 by halving twice", explanation: "Dividing by 4 means sharing into 4 equal groups. Half the number, then half it again.", example: "76 ÷ 4", steps: ["Half of 76 is 38.", "Half of 38 is 19.", "So 76 ÷ 4 = 19."], practice: "84 ÷ 4", answer: "Half of 84 is 42. Half of 42 is 21." },
      { title: "Estimate, then check", explanation: "Round to a nearby friendly number to guess the answer, then check with multiplication.", example: "198 ÷ 6", steps: ["198 is close to 200; 200 ÷ 6 is about 33.", "Try 33: 33 × 6 = 198.", "The exact answer is 33."], practice: "144 ÷ 8", answer: "144 is close to 160, and 160 ÷ 8 = 20, so guess near 20. Check: 18 × 8 = 144, so the exact answer is 18." },
      { title: "Divide by 2: find half", explanation: "Sharing into 2 equal groups means finding half. Split the number into easy parts if that helps.", example: "138 ÷ 2", steps: ["Half of 100 is 50.", "Half of 38 is 19.", "50 + 19 = 69."], practice: "94 ÷ 2", answer: "Half of 90 is 45, and half of 4 is 2. 45 + 2 = 47." },
      { title: "Divide by 8: halve three times", explanation: "Eight is 2 × 2 × 2, so divide by 2 three times in a row.", example: "200 ÷ 8", steps: ["Half of 200 is 100.", "Half of 100 is 50; half of 50 is 25.", "So 200 ÷ 8 = 25."], practice: "216 ÷ 8", answer: "Half 216 to get 108, half 108 to get 54, then half 54 to get 27." },
      { title: "Divide using groups of ten", explanation: "For a larger division, take away a big easy group first, then see what is left.", example: "156 ÷ 12", steps: ["12 × 10 = 120, so take 10 groups: 156 - 120 = 36.", "12 × 3 = 36, so 3 more groups fit.", "10 + 3 = 13. So 156 ÷ 12 = 13."], practice: "252 ÷ 12", answer: "12 × 20 = 240, leaving 12. That is one more group: 20 + 1 = 21." },
    ],
  },
];

function MathTricksPage() {
  const [activeCategoryId, setActiveCategoryId] = useState("addition");
  const activeCategory = MATH_TRICK_CATEGORIES.find((category) => category.id === activeCategoryId);

  return <section className="math-page">
    <header className="math-hero">
      <div className="math-hero-orb" aria-hidden="true">× ÷ + −</div>
      <span className="section-kicker">QUICK MATH WORKSHOP</span>
      <h1>Make numbers easier.</h1>
      <p>Friendly ways to add, subtract, multiply, and divide—one small step at a time.</p>
      <div className="math-hero-stats"><span><strong>{MATH_TRICK_CATEGORIES.reduce((total, category) => total + category.tricks.length, 0)}</strong> handy tricks</span><span><strong>4</strong> number skills</span></div>
    </header>
    <div className="math-note"><span>★</span><p><strong>First, understand the idea.</strong> Tricks are shortcuts, not magic. If one feels confusing, use the regular written method and check your answer.</p></div>
    <nav className="math-category-tabs" aria-label="Choose a math skill">
      {MATH_TRICK_CATEGORIES.map((category) => <button key={category.id} type="button" className={activeCategoryId === category.id ? "active" : ""} aria-pressed={activeCategoryId === category.id} onClick={() => setActiveCategoryId(category.id)}>
        <span>{category.symbol}</span>{category.label}<small>{category.tricks.length}</small>
      </button>)}
    </nav>
    <div className="math-category-heading"><div><span className="section-kicker">PICK A SHORTCUT</span><h2>{activeCategory.label} tricks</h2><p>{activeCategory.intro}</p></div></div>
    <div className="math-trick-grid">{activeCategory.tricks.map((trick, index) => <article className="math-trick-card" key={trick.title}>
      <div className="math-trick-top"><span>TRICK {String(index + 1).padStart(2, "0")}</span><span className="math-trick-symbol">{activeCategory.symbol}</span></div>
      <h3>{trick.title}</h3>
      <p className="math-trick-description">{trick.explanation}</p>
      <div className="math-worked-example"><span>LET'S TRY IT</span><strong>{trick.example}</strong><ol>{trick.steps.map((step) => <li key={step}>{step}</li>)}</ol></div>
      <div className="math-practice"><span>YOUR TURN</span><strong>{trick.practice}</strong><details><summary>Show the answer</summary><p>{trick.answer}</p></details></div>
    </article>)}</div>
    <footer className="math-footer">A good trick should make the steps clearer. Practice slowly first; speed comes later.</footer>
  </section>;
}

const COMMUNICATION_SCENARIOS = [
  {
    id: "start",
    label: "Start speaking",
    intro: "You do not need perfect English to begin. A greeting, a little context, and one simple question are enough.",
    scenes: [
      { title: "Introduce yourself", setting: "Meeting someone new", goal: "Say your name and give the other person an easy question to answer.", lines: [{ speaker: "You", text: "Hi, I'm [your name]. It's nice to meet you." }, { speaker: "Other person", text: "Nice to meet you too. What do you do?" }, { speaker: "You", text: "I work in manufacturing, and I'm learning software development. How about you?" }], practice: "Say it again with your name and your real job or goal." },
      { title: "Start a friendly chat", setting: "Before a class or meeting", goal: "Begin with a simple question about the shared situation.", lines: [{ speaker: "You", text: "Hi! Is this your first time at this class?" }, { speaker: "Other person", text: "Yes, it is. I'm a little nervous." }, { speaker: "You", text: "I understand. I'm new too. What are you hoping to learn?" }], practice: "Change the last question to one that fits where you are." },
      { title: "Join a conversation politely", setting: "A group conversation", goal: "Check that it is okay to join, then listen and ask one follow-up question.", lines: [{ speaker: "You", text: "Excuse me, may I join you?" }, { speaker: "Other person", text: "Of course. We were talking about our weekend." }, { speaker: "You", text: "That sounds nice. What did you enjoy most?" }], practice: "Try a follow-up that starts with 'What', 'Where', or 'How'." },
    ],
  },
  {
    id: "office",
    label: "At work",
    intro: "Short, clear updates help coworkers know what you need and what you are doing next.",
    scenes: [
      { title: "Greet a coworker", setting: "Arriving at work", goal: "Use a friendly greeting and give the other person time to respond.", lines: [{ speaker: "You", text: "Good morning! How are you today?" }, { speaker: "Coworker", text: "I'm doing well, thanks. How about you?" }, { speaker: "You", text: "I'm good, thank you. I hope your day goes well." }], practice: "Say the conversation with a relaxed voice. A short greeting is enough." },
      { title: "Ask a coworker for help", setting: "When a task is unclear", goal: "Name the task and ask for one specific kind of help.", lines: [{ speaker: "You", text: "Hi, could you help me understand this task?" }, { speaker: "Coworker", text: "Sure. Which part is unclear?" }, { speaker: "You", text: "Could you show me one example of how you would do it?" }, { speaker: "Coworker", text: "Of course. Let's look at it together." }], practice: "Replace 'this task' with a real task you need help with." },
      { title: "Give a clear work update", setting: "Daily check-in", goal: "Say what is done, what comes next, and whether you are blocked.", lines: [{ speaker: "You", text: "Quick update: I finished [task]. Next, I'll work on [next task]." }, { speaker: "Coworker", text: "Is anything blocking you?" }, { speaker: "You", text: "I need [information or help] before I can continue. Could you help me with that?" }], practice: "Fill in the brackets using a real or pretend practice task." },
      { title: "Confirm instructions", setting: "After receiving a new request", goal: "Repeat the important detail so you can catch a misunderstanding early.", lines: [{ speaker: "You", text: "Let me make sure I understood. You need the report by 3 p.m., right?" }, { speaker: "Coworker", text: "Yes, that's right." }, { speaker: "You", text: "Thanks for confirming. I'll send it before then." }], practice: "Practise confirming a task, deadline, or next step." },
    ],
  },
  {
    id: "home",
    label: "At home",
    intro: "Everyday conversations are good practice: listen, answer simply, and ask a kind question back.",
    scenes: [
      { title: "Ask about someone's day", setting: "Talking with family", goal: "Show interest and give the other person room to share.", lines: [{ speaker: "You", text: "Hi! How was your day?" }, { speaker: "Family member", text: "It was busy, but everything went well." }, { speaker: "You", text: "I'm glad. What was the best part?" }], practice: "Try this with a family member or practise both parts aloud." },
      { title: "Ask for help at home", setting: "Sharing a household task", goal: "Make a polite, specific request.", lines: [{ speaker: "You", text: "Could you help me with the dishes after dinner?" }, { speaker: "Family member", text: "Sure. I can help in about ten minutes." }, { speaker: "You", text: "Thank you. That would be a big help." }], practice: "Change the request to something you genuinely need help with." },
      { title: "Apologize and fix a mix-up", setting: "When you make a small mistake", goal: "Take responsibility and say what you will do next.", lines: [{ speaker: "You", text: "I'm sorry. I misunderstood what you asked me to do." }, { speaker: "Family member", text: "That's okay. I meant the blue bag." }, { speaker: "You", text: "Thanks for explaining. I'll get the blue bag now." }], practice: "Practise the apology calmly; you do not need a long explanation." },
    ],
  },
  {
    id: "travel",
    label: "Train & travel",
    intro: "When asking for directions, say where you need to go and ask one clear question. If you are unsure, ask station staff.",
    scenes: [
      { title: "Find the right platform", setting: "At a train station", goal: "Ask staff to confirm your platform and train.", lines: [{ speaker: "You", text: "Excuse me, could you tell me which platform the train to [place] leaves from?" }, { speaker: "Station staff", text: "It leaves from platform 2." }, { speaker: "You", text: "Thank you. Is this the next train to [place]?" }, { speaker: "Station staff", text: "Yes, it is." }], practice: "Replace [place] with a destination you know." },
      { title: "Ask a stranger for directions", setting: "In a public place", goal: "Open politely, ask for a direction, and thank the person.", lines: [{ speaker: "You", text: "Excuse me, I'm trying to find the bus stop. Could you point me in the right direction?" }, { speaker: "Stranger", text: "Go straight and turn left at the crossing." }, { speaker: "You", text: "Go straight, then turn left. Is that right?" }, { speaker: "Stranger", text: "Yes, that's right." }, { speaker: "You", text: "Thank you for your help." }], practice: "Swap 'the bus stop' for a place you might need to find." },
      { title: "Check if a seat is free", setting: "On a train or bus", goal: "Ask before sitting and respond politely either way.", lines: [{ speaker: "You", text: "Excuse me, is anyone sitting here?" }, { speaker: "Passenger", text: "No, the seat is free." }, { speaker: "You", text: "Thank you. I'll sit here." }], practice: "Also practise the response: 'No problem. I'll find another seat. Thank you.'" },
      { title: "Ask for help when you feel lost", setting: "In a station or busy place", goal: "Ask an appropriate staff member for help and share only the details needed.", lines: [{ speaker: "You", text: "Hello, I think I'm in the wrong place. Could you help me find the main entrance?" }, { speaker: "Staff member", text: "Certainly. Follow the signs to your right." }, { speaker: "You", text: "Thank you. I'll follow those signs." }], practice: "In an unfamiliar place, look for staff or an information desk when possible." },
    ],
  },
  {
    id: "interview",
    label: "Interview practice",
    intro: "Speak honestly and clearly. These are sample sentence patterns—replace the details with your real experience and skills.",
    scenes: [
      { title: "Answer: “Tell me about yourself”", setting: "The opening interview question", goal: "Connect your background, current learning, and the role you want.", lines: [{ speaker: "Interviewer", text: "Could you tell me about yourself?" }, { speaker: "You", text: "I have a B.Sc. in Computer Science and experience in manufacturing. That experience taught me to follow processes, notice quality issues, and work with a team." }, { speaker: "You", text: "I'm now building my software skills in Java and SQL through study and projects. I'm looking for a junior role where I can keep learning and contribute." }], practice: "Keep it to about 30–45 seconds. Only mention tools and experience you can discuss honestly." },
      { title: "Explain your career change", setting: "Why are you moving into IT?", goal: "Show how your past experience connects to your new direction.", lines: [{ speaker: "Interviewer", text: "Why do you want to move from manufacturing into IT?" }, { speaker: "You", text: "My manufacturing experience helped me understand real processes and the importance of quality. My Computer Science degree gave me a foundation in technology." }, { speaker: "You", text: "I enjoy solving problems, so I'm developing my programming skills and building projects. I want to bring both my work experience and new technical skills into an IT role." }], practice: "Add one true example of a process or problem you understand from manufacturing." },
      { title: "Answer a challenge question with STAR", setting: "A behavioral interview question", goal: "Tell a true story in four parts: Situation, Task, Action, and Result.", lines: [{ speaker: "Interviewer", text: "Tell me about a challenge you handled." }, { speaker: "You", text: "Situation: At work, [describe a real problem]. Task: I needed to [explain your responsibility]." }, { speaker: "You", text: "Action: I [explain the steps you personally took]. Result: [share the real outcome or what you learned]." }], practice: "Fill every bracket with a real story. Do not invent numbers, achievements, or responsibilities." },
      { title: "Respond when you do not know", setting: "A technical question you have not studied yet", goal: "Be honest, explain your thinking, and show how you would learn.", lines: [{ speaker: "Interviewer", text: "Have you used [technology] before?" }, { speaker: "You", text: "I haven't used it yet, so I don't want to overstate my experience." }, { speaker: "You", text: "I would start by understanding the requirement, checking the official documentation, and trying a small example. Could I explain how I would approach it?" }], practice: "Say this calmly. Being honest is better than pretending to know something." },
      { title: "Ask a question and close", setting: "At the end of an interview", goal: "Show interest and end the conversation politely.", lines: [{ speaker: "Interviewer", text: "Do you have any questions for me?" }, { speaker: "You", text: "Yes, please. What would success look like for someone in this role during the first three months?" }, { speaker: "Interviewer", text: "They should learn the team's process and contribute to a small project." }, { speaker: "You", text: "Thank you. That helps me understand the role. I appreciate your time today." }], practice: "Prepare one question about the team, learning, or the work—not only salary." },
    ],
  },
];

const DAILY_COMMUNICATION_PHRASES = [
  "Hi, do you have a moment?",
  "Could you please help me with this?",
  "Sorry, I didn't catch that. Could you say it again slowly?",
  "Let me make sure I understood.",
  "Could you show me one example?",
  "Thank you, that was helpful.",
  "I'll take care of it and update you.",
  "It was nice talking with you. Have a good day!",
];

function CommunicationPracticePage() {
  const [activeGroupId, setActiveGroupId] = useState("start");
  const activeGroup = COMMUNICATION_SCENARIOS.find((group) => group.id === activeGroupId);
  const scenarioCount = COMMUNICATION_SCENARIOS.reduce((total, group) => total + group.scenes.length, 0);

  return <section className="communication-page">
    <header className="communication-hero">
      <div className="communication-hero-orb" aria-hidden="true">Hello<br />How can I help?</div>
      <span className="section-kicker">SPEAKING & INTERVIEW PRACTICE</span>
      <h1>Find the words. Say them with confidence.</h1>
      <p>Practise simple, useful conversations for interviews, work, home, and travel. Start small—clear communication matters more than perfect English.</p>
      <div className="communication-hero-stats"><span><strong>{scenarioCount}</strong> conversations</span><span><strong>{DAILY_COMMUNICATION_PHRASES.length}</strong> daily phrases</span></div>
    </header>

    <section className="speaking-starter">
      <div className="communication-section-heading"><span className="section-kicker">WHEN YOU DON'T KNOW WHAT TO SAY</span><h2>Start with three small steps</h2><p>You can use this pattern with a coworker, a new person, or someone you need help from.</p></div>
      <div className="speaking-starter-steps">
        <article><span>01</span><strong>Greet</strong><p>“Hello” or “Excuse me”</p></article>
        <article><span>02</span><strong>Give a little context</strong><p>“I'm new here” or “I'm looking for platform 2”</p></article>
        <article><span>03</span><strong>Ask one clear question</strong><p>“Could you please help me?”</p></article>
      </div>
      <div className="speaking-starter-example"><span>PUT IT TOGETHER</span><p>“Excuse me. I'm trying to find platform 2. Could you point me in the right direction?”</p></div>
    </section>

    <section className="star-framework">
      <div className="communication-section-heading"><span className="section-kicker">FOR INTERVIEW STORIES</span><h2>Use STAR to organize your answer</h2><p>Keep your example true and focus especially on what you did.</p></div>
      <div className="star-steps">{[["S", "Situation", "What was happening?"], ["T", "Task", "What needed to be done?"], ["A", "Action", "What did you personally do?"], ["R", "Result", "What happened or what did you learn?"]].map(([letter, title, prompt]) => <article key={letter}><span>{letter}</span><div><strong>{title}</strong><small>{prompt}</small></div></article>)}</div>
    </section>

    <section className="daily-phrase-section">
      <div className="communication-section-heading"><span className="section-kicker">SAY A FEW EVERY DAY</span><h2>Useful sentences for anywhere</h2><p>Read these aloud. Practise them at home, at work, on the train, or before an interview.</p></div>
      <div className="daily-phrase-list">{DAILY_COMMUNICATION_PHRASES.map((phrase, index) => <div key={phrase}><span>{String(index + 1).padStart(2, "0")}</span><p>{phrase}</p></div>)}</div>
    </section>

    <section className="conversation-practice">
      <div className="communication-section-heading"><span className="section-kicker">PRACTISE REAL SCENARIOS</span><h2>Choose a situation</h2><p>Read both parts, then say your lines aloud. Change the details so they are true for you.</p></div>
      <nav className="conversation-tabs" aria-label="Choose a conversation situation">
        {COMMUNICATION_SCENARIOS.map((group) => <button key={group.id} type="button" className={activeGroupId === group.id ? "active" : ""} aria-pressed={activeGroupId === group.id} onClick={() => setActiveGroupId(group.id)}>{group.label}<small>{group.scenes.length}</small></button>)}
      </nav>
      <div className="conversation-group-intro">{activeGroup.intro}</div>
      <div className="conversation-grid">{activeGroup.scenes.map((scene, index) => <article className="conversation-card" key={scene.title}>
        <div className="conversation-card-top"><span>SCENARIO {String(index + 1).padStart(2, "0")}</span><span>{scene.setting}</span></div>
        <h3>{scene.title}</h3>
        <p className="conversation-goal"><strong>Goal:</strong> {scene.goal}</p>
        <div className="conversation-dialogue">{scene.lines.map((line, lineIndex) => <div className={`dialogue-line ${line.speaker === "You" ? "your-line" : ""}`} key={`${line.speaker}-${lineIndex}`}><strong>{line.speaker}</strong><p>{line.text}</p></div>)}</div>
        <div className="conversation-coach"><strong>Practise it</strong><p>{scene.practice}</p></div>
      </article>)}</div>
    </section>

    <section className="daily-speaking-routine">
      <div><span className="section-kicker">A SIMPLE DAILY ROUTINE</span><h2>Practise for 10 minutes</h2><p>Small daily practice helps words feel more familiar. You do not need to memorize every sentence.</p></div>
      <ol><li>Choose one conversation and read it slowly.</li><li>Read it again, then cover the text and try your part.</li><li>Record yourself or practise with someone you trust.</li><li>Use one new sentence in a real conversation when it feels appropriate.</li></ol>
    </section>
    <footer className="communication-footer">These examples are practice tools, not guaranteed interview answers. Be respectful, listen carefully, and always describe your real experience honestly.</footer>
  </section>;
}

function LearningOverview({ firstName, completed, completionPercent, streak, nextLesson, loading, goalHours, onSelect, onShowRoadmap }) {
  const completedCount = completed.filter((id) => LESSONS.some((lesson) => lesson.id === id)).length;
  const phasesInProgress = PHASES.filter((phase) => phase.lessons.some((lesson) => completed.includes(lesson.id))).length;
  const upcoming = LESSONS.filter((lesson) => !completed.includes(lesson.id)).slice(0, 3);

  return <>
    <section className="learning-hero">
      <div className="hero-grid-pattern" />
      <div className="hero-copy">
        <div className="hero-eyebrow"><span className="hero-live-dot" /> YOUR 60-DAY CAREER SPRINT</div>
        <h1>Build your next<br /><em>chapter in tech.</em></h1>
        <p>Real lessons, practical exercises and projects shaped around your manufacturing experience.</p>
        <div className="hero-actions"><button className="hero-button" onClick={() => onSelect(nextLesson.id)}>{loading ? "Loading progress…" : completedCount ? "Continue learning" : "Start day one"} <Icon name="arrow" size={16} /></button><span className="hero-time"><Icon name="clock" size={13} /> {goalHours} {goalHours === 1 ? "hour" : "hours"} a day</span></div>
      </div>
      <div className="hero-visual" aria-hidden="true"><div className="hero-ring ring-a" /><div className="hero-ring ring-b" /><div className="hero-orbit"><Icon name="spark" size={20} /></div><div className="hero-number">60<small>DAYS</small></div><div className="hero-mini-card"><Icon name="arrow" size={15} /><div><strong>{completionPercent}%</strong><small>your progress</small></div></div></div>
      <div className="hero-greeting">Welcome back, {firstName} <Icon name="spark" size={12} /></div>
    </section>

    <section className="learning-stats">
      <article className="learning-stat" aria-busy={loading}><div className="learning-stat-icon purple-icon"><Icon name="book" size={18} /></div><div><span>COURSE PROGRESS</span><strong>{loading ? <i className="skeleton-value" /> : <>{completionPercent}<small>%</small></>}</strong><div className="stat-progress"><i style={{ width: loading ? "30%" : `${completionPercent}%` }} /></div><p>{loading ? "Loading your saved progress…" : `${completedCount} of ${LESSONS.length} lessons complete`}</p></div></article>
      <article className="learning-stat" aria-busy={loading}><div className="learning-stat-icon coral-icon"><Icon name="flame" size={18} /></div><div><span>LEARNING STREAK</span><strong>{loading ? <i className="skeleton-value short" /> : <>{streak}<small> days</small></>}</strong><p>{loading ? " " : "Consistency beats cramming."}</p></div></article>
      <article className="learning-stat" aria-busy={loading}><div className="learning-stat-icon mint-icon"><Icon name="layers" size={18} /></div><div><span>PHASES STARTED</span><strong>{loading ? <i className="skeleton-value short" /> : <>{phasesInProgress}<small> / 8</small></>}</strong><p>{loading ? " " : "Build momentum phase by phase."}</p></div></article>
    </section>

    <div className="learning-section-head"><div><span className="section-kicker">THE ROAD AHEAD</span><h2>Your learning path</h2><p>Eight focused phases. One practical step at a time.</p></div><button className="view-all-button" onClick={onShowRoadmap}>Explore all 60 days <span>→</span></button></div>
    <section className="phase-grid">{PHASES.map((phase, index) => {
      const done = phase.lessons.filter((lesson) => completed.includes(lesson.id)).length;
      return <button className={`phase-card ${phase.color}`} key={phase.id} onClick={onShowRoadmap}>
        <div className="phase-card-top"><span className="phase-symbol"><Icon name={["book", "roadmap", "layers", "projects", "settings", "target", "projects", "spark"][index]} size={17} /></span><span className="phase-days">{phase.range}</span></div>
        <h3>{phase.title}</h3><p>{phase.description}</p>
        <div className="phase-card-bottom"><div className="phase-progress"><i style={{ width: `${Math.round(done / phase.lessons.length * 100)}%` }} /></div><span>{done}/{phase.lessons.length} lessons</span></div>
      </button>;
    })}</section>

    <div className="learning-section-head upcoming-head"><div><span className="section-kicker">KEEP YOUR MOMENTUM</span><h2>Up next</h2></div><span className="small-muted">Your next three lessons</span></div>
    <section className="upcoming-list">{upcoming.map((lesson) => <button className="upcoming-item" key={lesson.id} onClick={() => onSelect(lesson.id)}><span className="upcoming-day">{String(lesson.day).padStart(2, "0")}</span><span className="upcoming-copy"><strong>{lesson.title}</strong><small>{lesson.topic}</small></span><span className="upcoming-duration">20 min</span><span className="upcoming-arrow">↗</span></button>)}</section>
    <footer className="dashboard-footer">Your manufacturing experience is your edge. <span>✦</span></footer>
  </>;
}

function CurriculumPage({ section, completed, onSelect, onHome }) {
  const relevantPhases = section === "projects" ? PHASES.filter((phase) => phase.id === "projects")
    : section === "interviews" ? PHASES.filter((phase) => phase.id === "career")
    : PHASES;
  const title = section === "projects" ? "Projects that prove your skills"
    : section === "interviews" ? "Practice for the interview"
    : "Your 60-day roadmap";
  const subtitle = section === "projects" ? "Build portfolio pieces using problems you already understand."
    : section === "interviews" ? "Practice the technical and communication skills employers ask about."
    : "Explore every day. Open a lesson to learn, practise and save your progress.";
  const lessonCount = relevantPhases.reduce((count, phase) => count + phase.lessons.length, 0);
  const doneCount = relevantPhases.flatMap((phase) => phase.lessons).filter((lesson) => completed.includes(lesson.id)).length;

  return <section className="curriculum-page">
    <div className="curriculum-banner"><div className="curriculum-banner-copy"><button className="back-link" onClick={onHome}>← &nbsp;Overview</button><span className="section-kicker">{section === "roadmap" ? "YOUR COMPLETE LEARNING PLAN" : section === "projects" ? "BUILD YOUR PORTFOLIO" : "GET INTERVIEW READY"}</span><h1>{title}</h1><p>{subtitle}</p><div className="curriculum-banner-meta"><span><Icon name="clock" size={13} /> 3 hrs / day</span><span><Icon name="roadmap" size={13} /> {lessonCount} guided lessons</span><span><Icon name="check" size={13} /> {doneCount} completed</span></div></div><div className="curriculum-banner-art"><span>{section === "roadmap" ? "60" : <Icon name={section === "projects" ? "projects" : "spark"} size={38} />}</span><small>{section === "roadmap" ? "DAYS" : "PRACTICE"}</small></div></div>
    {relevantPhases.map((phase, phaseIndex) => {
      const done = phase.lessons.filter((lesson) => completed.includes(lesson.id)).length;
      return <section className={`curriculum-phase phase-${phase.color}`} key={phase.id}>
        <div className="curriculum-phase-head">        <div className="curriculum-phase-index">{String(PHASES.indexOf(phase) + 1).padStart(2, "0")}</div><div className="curriculum-phase-title"><span>{phase.range}</span><h2>{phase.title}</h2><p>{phase.description}</p></div><div className="curriculum-phase-completion"><strong>{done}<small>/{phase.lessons.length}</small></strong><span>complete</span></div></div>
        <div className="curriculum-lessons">{phase.lessons.map((lesson) => {
          const isComplete = completed.includes(lesson.id);
          return <button className={`curriculum-lesson ${isComplete ? "is-complete" : ""}`} key={lesson.id} onClick={() => onSelect(lesson.id)}>
            <span className="curriculum-lesson-day">{String(lesson.day).padStart(2, "0")}</span>
            <span className="curriculum-lesson-main"><strong>{lesson.title}</strong><small>{lesson.topic}</small></span>
            <span className="curriculum-lesson-time">20 min</span>
            <span className="curriculum-lesson-status"><Icon name={isComplete ? "check" : "arrow"} size={14} /></span>
          </button>;
        })}</div>
      </section>;
    })}
    <div className="curriculum-disclaimer"><Icon name="spark" size={15} /><p>This is an intensive foundation program, not a guarantee of mastery or a job offer. Keep building and ask for feedback as you learn.</p></div>
  </section>;
}

function LessonExperience({ lesson, completed, onBack, onComplete, onSelect }) {
  const [draft, setDraft] = useState(() => localStorage.getItem(`vamica-attempt-${lesson.id}`) || "");
  const [saved, setSaved] = useState(() => Boolean(localStorage.getItem(`vamica-attempt-${lesson.id}`)));
  const [draftMessage, setDraftMessage] = useState("");
  const [completionMessage, setCompletionMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const phase = PHASES.find((item) => item.id === lesson.phaseId);
  const nextLesson = LESSONS.find((item) => item.day === lesson.day + 1);
  const previousLesson = LESSONS.find((item) => item.day === lesson.day - 1);

  useEffect(() => {
    const storedAttempt = localStorage.getItem(`vamica-attempt-${lesson.id}`) || "";
    setDraft(storedAttempt);
    setSaved(Boolean(storedAttempt));
    setDraftMessage("");
    setCompletionMessage("");
    setCopyMessage("");
  }, [lesson.id]);

  async function copyExample() {
    try {
      await navigator.clipboard.writeText(lesson.example);
      setCopyMessage("Copied");
    } catch {
      setCopyMessage("Clipboard unavailable — select the code to copy.");
    }
  }

  function saveAttempt() {
    if (draft.trim().length < 10) {
      setDraftMessage("Write a little more about your solution before saving your attempt.");
      return;
    }
    localStorage.setItem(`vamica-attempt-${lesson.id}`, draft);
    setSaved(true);
    setDraftMessage("Attempt saved on this device. The code is not executed or sent to the server.");
  }

  async function markComplete() {
    if (!saved && !completed) {
      setDraftMessage("Try the exercise and save your attempt before completing this lesson.");
      return;
    }
    const success = await onComplete(lesson.id);
    if (success) setCompletionMessage("Lesson complete. Your course progress is saved to your account.");
  }

  return <section className="lesson-experience">
    <button className="back-link lesson-roadmap-return" onClick={onBack}>← &nbsp;Back to roadmap</button>
    <div className="lesson-toolbar">
      <button className="lesson-toolbar-nav previous" disabled={!previousLesson} onClick={() => previousLesson && onSelect(previousLesson.id)}>
        <span className="lesson-nav-arrow">←</span><span><small>PREVIOUS LESSON</small><strong>{previousLesson ? previousLesson.title : "Course start"}</strong></span>
      </button>
      <div className="lesson-position"><span>DAY {String(lesson.day).padStart(2, "0")}</span><i>·</i>{phase?.title}</div>
      <button className="lesson-toolbar-nav next" disabled={!nextLesson} onClick={() => nextLesson && onSelect(nextLesson.id)}>
        <span><small>NEXT LESSON</small><strong>{nextLesson ? nextLesson.title : "Course complete"}</strong></span><span className="lesson-nav-arrow">→</span>
      </button>
    </div>
    <div className="lesson-progress-bar"><i style={{ width: `${lesson.day / LESSONS.length * 100}%` }} /></div>
    <div className="lesson-workspace">
      <main className="lesson-article">
        <div className={`lesson-phase-label ${lesson.phaseId}`}>{lesson.phaseTitle} <span>·</span> {String(lesson.day).padStart(2, "0")} / 60</div>
        <h1>{lesson.title}</h1><p className="lesson-topic-large">{lesson.topic}</p>
        <div className="lesson-meta"><span><Icon name="clock" size={13} /> 20–30 min</span><span><Icon name="book" size={13} /> Concept + practice</span><span><Icon name={completed ? "check" : "spark"} size={13} /> {completed ? "Completed" : "Beginner friendly"}</span></div>

        <article className="lesson-objective"><div className="objective-icon"><Icon name="target" size={18} /></div><div><span>BY THE END OF THIS LESSON</span><p>{lesson.objective}</p></div></article>

        <section className="lesson-section"><div className="lesson-section-heading"><span className="section-number">01</span><div><span className="section-kicker">UNDERSTAND THE IDEA</span><h2>What you need to know</h2></div></div><div className="lesson-explanation">{lesson.explanation.split(/\n\n+/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div><div className="lesson-insight"><span>LEARNING TIP</span><p>Try explaining this idea in your own words, as if you were teaching a friend. Then change one thing in the example and predict what will happen.</p></div></section>

        <section className="lesson-section"><div className="lesson-section-heading"><span className="section-number">02</span><div><span className="section-kicker">READ THE CODE</span><h2>A small example</h2></div></div><div className="code-example"><div className="code-toolbar"><span><i /> <i /> <i /></span><span>{lesson.phaseId === "web" || lesson.phaseId === "react" ? "EXAMPLE" : lesson.phaseId === "database" ? "SQL / DATA" : "JAVA / PSEUDOCODE"}</span><span className="copy-feedback" aria-live="polite">{copyMessage}</span><button onClick={copyExample}>Copy code</button></div><pre><code>{lesson.example}</code></pre></div><p className="code-note">Read each line and predict what it does before moving on. Examples are for learning; this page does not execute submitted code.</p></section>

        <section className="lesson-section exercise-section"><div className="lesson-section-heading"><span className="section-number">03</span><div><span className="section-kicker">YOUR TURN</span><h2>Practice the concept</h2></div><span className="exercise-badge">PRACTICE</span></div><div className="exercise-prompt"><span>CHALLENGE</span><p>{lesson.exercise}</p></div><label className="attempt-label" htmlFor="lesson-attempt">Write your approach, code or notes</label><textarea id="lesson-attempt" className="attempt-editor" value={draft} onChange={(event) => { setDraft(event.target.value); setSaved(false); setDraftMessage(""); }} placeholder="// Start with the input and expected output..." spellCheck="false" /><div className="attempt-actions"><span className="attempt-saved">{saved ? "✓ Attempt saved on this device" : "Your draft stays in this browser"}</span><button className="secondary-button" onClick={saveAttempt}>Save my attempt</button></div>{draftMessage && <p className={`attempt-message ${saved ? "saved-message" : ""}`} role="status">{draftMessage}</p>}
          <details className="self-check"><summary>Finished trying? Reveal the self-check</summary><p>{lesson.selfCheck}</p></details>
        </section>

        <div className="lesson-finish-card"><div><span className="section-kicker">READY TO MOVE ON?</span><h2>{completed ? "Nice work — this lesson is complete." : "Finish this lesson when you are ready."}</h2><p>Save your practice first. Your progress syncs to your account.</p></div><button className="finish-button" disabled={!saved && !completed} onClick={markComplete}>{completed ? "Completed ✓" : "Mark lesson complete"} <span>→</span></button></div>
        {completionMessage && <div className="notice success-notice lesson-success" role="status">{completionMessage}</div>}
        <div className="lesson-pagination"><button disabled={!previousLesson} onClick={() => previousLesson && onSelect(previousLesson.id)}>← Previous lesson</button>{nextLesson ? <button onClick={() => onSelect(nextLesson.id)}>Next: {nextLesson.title} →</button> : <button onClick={onBack}>Back to roadmap →</button>}</div>
      </main>
      <aside className="lesson-aside"><div className="lesson-aside-card"><span className="section-kicker">YOUR COURSE</span><div className="course-aside-title">60-Day Job Ready Program</div><div className="aside-course-progress"><div><span>Overall progress</span><strong>{Math.round(lesson.day / 60 * 100)}%</strong></div><div className="aside-progress-track"><i style={{ width: `${lesson.day / 60 * 100}%` }} /></div><small>Day {lesson.day} of 60</small></div><div className="aside-current-phase"><span>YOU ARE LEARNING</span><strong>{phase?.title}</strong></div><button className="aside-roadmap-button" onClick={onBack}>View the full roadmap <span>→</span></button></div><div className="study-tip"><span>✦ TODAY'S REMINDER</span><p>Understand the idea, write a small example, then explain it in your own words.</p></div></aside>
    </div>
  </section>;
}

function AdminPanel({ token, user, onSignOut, onNavigate, theme, onToggleTheme }) {
  const [requests, setRequests] = useState([]);
  const [learners, setLearners] = useState([]);
  const [links, setLinks] = useState({});
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [loadingId, setLoadingId] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadAdminData() {
    setLoading(true);
    try {
      const [requestData, learnerData] = await Promise.all([
        api("/api/admin/password-reset-requests", { token }),
        api("/api/admin/users", { token }),
      ]);
      setRequests(requestData);
      setLearners(learnerData);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAdminData(); }, [token]);

  async function generateRequestLink(id) {
    const key = `request-${id}`;
    setLoadingId(key);
    setError("");
    try {
      const data = await api(`/api/admin/password-reset-requests/${id}/link`, { method: "POST", token });
      setLinks((current) => ({ ...current, [key]: data.resetUrl }));
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingId("");
    }
  }

  async function generateLearnerLink(learner) {
    if (!window.confirm(`Have you independently verified ${learner.email}'s identity? A one-time reset link will be created for this account.`)) return;
    const key = `learner-${learner.id}`;
    setLoadingId(key);
    setError("");
    try {
      const data = await api(`/api/admin/users/${encodeURIComponent(learner.id)}/reset-link`, { method: "POST", token });
      setLinks((current) => ({ ...current, [key]: data.resetUrl }));
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingId("");
    }
  }

  async function copyLink(key, link) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setError("Could not copy the link. Select and copy it manually.");
    }
  }

  return <div className="app-shell">
    <aside className="sidebar"><Brand /><div className="nav-label">ADMINISTRATION</div><button className="side-link active"><Icon name="settings" /> Admin panel</button><button className="side-link" onClick={() => onNavigate("dashboard")}><Icon name="home" /> Student dashboard</button><button className="side-link" onClick={onSignOut}><Icon name="logout" /> Sign out</button><div className="sidebar-bottom"><div className="support-icon">!</div><strong>Verify before sharing</strong><p>Confirm the student's identity through a trusted channel before sending a reset link.</p></div></aside>
    <main className="main-content"><header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Admin panel</strong></div><div className="topbar-actions"><ThemeToggle theme={theme} onToggleTheme={onToggleTheme} /><ProfileMenu firstName={user.email.split("@")[0]} email={user.email} role={user.role} onSignOut={onSignOut} /></div></header>
      <div className="page-content admin-content"><div className="welcome-row"><div><div className="eyebrow">ACCOUNT SUPPORT</div><h1>Password recovery</h1><p className="muted">Find a learner account or review a submitted recovery request.</p></div><button className="secondary-button" onClick={loadAdminData} disabled={loading}>↻ {loading ? "Loading…" : "Refresh"}</button></div>
        <div className="admin-warning"><span>ⓘ</span><div><strong>Verify identity before issuing a reset link</strong><p>Links are one-time and expire in 30 minutes. Copy the link and send it manually by email or SMS only after verifying the learner through a trusted channel. No message is sent automatically.</p></div></div>
        {error && <div className="notice error-notice" role="alert">{error}</div>}
        <section className="request-panel"><div className="request-panel-head"><div><h2>Learner accounts</h2><p>All registered learner email addresses. Only administrators can view this list.</p></div><span className="request-count">{learners.length} users</span></div>
          {!learners.length ? <div className="empty-state"><div><Icon name="user" /></div><strong>{loading ? "Loading learner accounts…" : "No learner accounts yet"}</strong><p>{loading ? "Accounts will appear here when loaded." : "Registered users will appear here."}</p></div> : <div className="request-list">{learners.map((learner) => {
            const key = `learner-${learner.id}`;
            return <article className="request-row" key={learner.id}><div className="request-avatar">{learner.email.slice(0, 1).toUpperCase()}</div><div className="request-person"><strong>{learner.email}</strong><span>Learner account</span></div><button className="complete-button" disabled={loadingId === key} onClick={() => generateLearnerLink(learner)}>{loadingId === key ? "Creating…" : "Generate reset link"} <span>→</span></button>
              {links[key] && <div className="generated-link"><span>{links[key]}</span><button onClick={() => copyLink(key, links[key])}>{copied === key ? "Copied ✓" : "Copy link"}</button></div>}
            </article>;
          })}</div>}
        </section>
        <section className="request-panel"><div className="request-panel-head"><div><h2>Recent recovery requests</h2><p>Requests are private to administrators. Learner passwords are never shown.</p></div><span className="request-count">{requests.length} shown</span></div>
          {!requests.length ? <div className="empty-state"><div>✉</div><strong>No recovery requests yet</strong><p>New requests will appear here.</p></div> : <div className="request-list">{requests.map((request) => {
            const key = `request-${request.id}`;
            return <article className="request-row" key={request.id}><div className="request-avatar">{request.email.slice(0, 1).toUpperCase()}</div><div className="request-person"><strong>{request.email}</strong><span>{request.phone || "No phone on file"} · {new Date(request.createdAt).toLocaleString()}</span></div><span className={`request-status ${request.status.toLowerCase()}`}>{request.status.replace("_", " ")}</span>{request.status === "COMPLETED" ? <span className="completed-pill">Resolved</span> : <button className="complete-button" disabled={loadingId === key} onClick={() => generateRequestLink(request.id)}>{loadingId === key ? "Creating…" : "Generate link"} <span>→</span></button>}
              {links[key] && <div className="generated-link"><span>{links[key]}</span><button onClick={() => copyLink(key, links[key])}>{copied === key ? "Copied ✓" : "Copy link"}</button></div>}
            </article>;
          })}</div>}
        </section>
      </div>
    </main>
  </div>;
}

export default App;
