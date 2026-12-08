import { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";
import { LESSONS, PHASES } from "./curriculum.js";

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
  const [section, setSection] = useState("home");
  const [activeLessonId, setActiveLessonId] = useState("");
  const completionPercent = Math.round((completed.filter((id) => LESSONS.some((lesson) => lesson.id === id)).length / LESSONS.length) * 100);
  const nextLesson = LESSONS.find((lesson) => !completed.includes(lesson.id)) || LESSONS[LESSONS.length - 1];
  const firstName = useMemo(() => user.email.split("@")[0].split(/[._-]/)[0], [user.email]);
  const activeLesson = LESSONS.find((lesson) => lesson.id === activeLessonId);
  const sectionName = { home: "Overview", roadmap: "60-day roadmap", projects: "Portfolio projects", interviews: "Interview preparation" }[section];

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
      <button className={`side-link ${section === "home" ? "active" : ""}`} onClick={() => openSection("home")}><span>⌂</span> My dashboard</button>
      <button className={`side-link ${section === "roadmap" || section === "learn" ? "active" : ""}`} onClick={() => openSection("roadmap")}><span>▤</span> 60-day roadmap</button>
      <button className={`side-link ${section === "projects" ? "active" : ""}`} onClick={() => openSection("projects")}><span>◫</span> Portfolio projects</button>
      <button className={`side-link ${section === "interviews" ? "active" : ""}`} onClick={() => openSection("interviews")}><span>✦</span> Interview prep</button>
      <div className="nav-label nav-label-spaced">YOUR ACCOUNT</div>
      {user.role === "ADMIN" && <button className="side-link" onClick={() => onNavigate("admin")}><span>⚙</span> Admin panel</button>}
      <button className="side-link" onClick={onSignOut}><span>↪</span> Sign out</button>
      <div className="sidebar-bottom"><div className="support-icon">✦</div><strong>Your experience is an advantage.</strong><p>Bring your manufacturing knowledge into every project you build.</p></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">Vamica Academy <span>/</span> <strong>{activeLesson ? `Day ${activeLesson.day}: ${activeLesson.title}` : sectionName}</strong></div><div className="top-user"><div className="user-avatar">{firstName.slice(0, 1).toUpperCase()}</div><div><strong>{firstName}</strong><small>Student account</small></div><button className="logout-icon" aria-label="Sign out" onClick={onSignOut}>↗</button></div></header>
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
          onSelect={openLesson}
          onShowRoadmap={() => openSection("roadmap")}
        /> : <CurriculumPage
          section={section}
          completed={completed}
          onSelect={openLesson}
          onHome={() => openSection("home")}
        />}
      </div>
    </main>
  </div>;
}

function LearningOverview({ firstName, completed, completionPercent, streak, nextLesson, loading, onSelect, onShowRoadmap }) {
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
        <div className="hero-actions"><button className="hero-button" onClick={() => onSelect(nextLesson.id)}>{loading ? "Loading progress…" : completedCount ? "Continue learning" : "Start day one"} <span>→</span></button><span className="hero-time">◷ &nbsp;3 hours a day</span></div>
      </div>
      <div className="hero-visual" aria-hidden="true"><div className="hero-ring ring-a" /><div className="hero-ring ring-b" /><div className="hero-orbit"><span>✦</span></div><div className="hero-number">60<small>DAYS</small></div><div className="hero-mini-card"><span>↗</span><div><strong>{completionPercent}%</strong><small>your progress</small></div></div></div>
      <div className="hero-greeting">Welcome back, {firstName} <span>✳</span></div>
    </section>

    <section className="learning-stats">
      <article className="learning-stat"><div className="learning-stat-icon purple-icon">▤</div><div><span>COURSE PROGRESS</span><strong>{completionPercent}<small>%</small></strong><div className="stat-progress"><i style={{ width: `${completionPercent}%` }} /></div><p>{completedCount} of {LESSONS.length} lessons complete</p></div></article>
      <article className="learning-stat"><div className="learning-stat-icon coral-icon">✓</div><div><span>LEARNING STREAK</span><strong>{streak}<small> days</small></strong><p>Consistency beats cramming.</p></div></article>
      <article className="learning-stat"><div className="learning-stat-icon mint-icon">◈</div><div><span>PHASES STARTED</span><strong>{phasesInProgress}<small> / 8</small></strong><p>Build momentum phase by phase.</p></div></article>
    </section>

    <div className="learning-section-head"><div><span className="section-kicker">THE ROAD AHEAD</span><h2>Your learning path</h2><p>Eight focused phases. One practical step at a time.</p></div><button className="view-all-button" onClick={onShowRoadmap}>Explore all 60 days <span>→</span></button></div>
    <section className="phase-grid">{PHASES.map((phase, index) => {
      const done = phase.lessons.filter((lesson) => completed.includes(lesson.id)).length;
      return <button className={`phase-card ${phase.color}`} key={phase.id} onClick={onShowRoadmap}>
        <div className="phase-card-top"><span className="phase-symbol">{["⌘", "◉", "▣", "⌗", "⌁", "⌬", "▦", "✦"][index]}</span><span className="phase-days">{phase.range}</span></div>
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
    <div className="curriculum-banner"><div className="curriculum-banner-copy"><button className="back-link" onClick={onHome}>← &nbsp;Overview</button><span className="section-kicker">{section === "roadmap" ? "YOUR COMPLETE LEARNING PLAN" : section === "projects" ? "BUILD YOUR PORTFOLIO" : "GET INTERVIEW READY"}</span><h1>{title}</h1><p>{subtitle}</p><div className="curriculum-banner-meta"><span>◷ &nbsp;3 hrs / day</span><span>▤ &nbsp;{lessonCount} guided lessons</span><span>✓ &nbsp;{doneCount} completed</span></div></div><div className="curriculum-banner-art"><span>{section === "projects" ? "⌘" : section === "interviews" ? "✦" : "60"}</span><small>{section === "roadmap" ? "DAYS" : "PRACTICE"}</small></div></div>
    {relevantPhases.map((phase, phaseIndex) => {
      const done = phase.lessons.filter((lesson) => completed.includes(lesson.id)).length;
      return <section className={`curriculum-phase phase-${phase.color}`} key={phase.id}>
        <div className="curriculum-phase-head"><div className="curriculum-phase-index">{String(PHASES.indexOf(phase) + 1).padStart(2, "0")}</div><div className="curriculum-phase-title"><span>{phase.range}</span><h2>{phase.title}</h2><p>{phase.description}</p></div><div className="curriculum-phase-completion"><strong>{done}<small>/{phase.lessons.length}</small></strong><span>complete</span></div></div>
        <div className="curriculum-lessons">{phase.lessons.map((lesson) => {
          const isComplete = completed.includes(lesson.id);
          return <button className={`curriculum-lesson ${isComplete ? "is-complete" : ""}`} key={lesson.id} onClick={() => onSelect(lesson.id)}>
            <span className="curriculum-lesson-day">{String(lesson.day).padStart(2, "0")}</span>
            <span className="curriculum-lesson-main"><strong>{lesson.title}</strong><small>{lesson.topic}</small></span>
            <span className="curriculum-lesson-time">20 min</span>
            <span className="curriculum-lesson-status">{isComplete ? "✓" : "→"}</span>
          </button>;
        })}</div>
      </section>;
    })}
    <div className="curriculum-disclaimer"><span>✦</span><p>This is an intensive foundation program, not a guarantee of mastery or a job offer. Keep building and ask for feedback as you learn.</p></div>
  </section>;
}

function LessonExperience({ lesson, completed, onBack, onComplete, onSelect }) {
  const [draft, setDraft] = useState(() => localStorage.getItem(`vamica-attempt-${lesson.id}`) || "");
  const [saved, setSaved] = useState(() => Boolean(localStorage.getItem(`vamica-attempt-${lesson.id}`)));
  const [draftMessage, setDraftMessage] = useState("");
  const [completionMessage, setCompletionMessage] = useState("");
  const phase = PHASES.find((item) => item.id === lesson.phaseId);
  const nextLesson = LESSONS.find((item) => item.day === lesson.day + 1);
  const previousLesson = LESSONS.find((item) => item.day === lesson.day - 1);

  useEffect(() => {
    const storedAttempt = localStorage.getItem(`vamica-attempt-${lesson.id}`) || "";
    setDraft(storedAttempt);
    setSaved(Boolean(storedAttempt));
    setDraftMessage("");
    setCompletionMessage("");
  }, [lesson.id]);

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
    <div className="lesson-toolbar"><button className="back-link" onClick={onBack}>← &nbsp;Back to roadmap</button><div className="lesson-position"><span>DAY {String(lesson.day).padStart(2, "0")}</span><i>·</i>{phase?.title}</div></div>
    <div className="lesson-progress-bar"><i style={{ width: `${lesson.day / LESSONS.length * 100}%` }} /></div>
    <div className="lesson-workspace">
      <main className="lesson-article">
        <div className={`lesson-phase-label ${lesson.phaseId}`}>{lesson.phaseTitle} <span>·</span> {String(lesson.day).padStart(2, "0")} / 60</div>
        <h1>{lesson.title}</h1><p className="lesson-topic-large">{lesson.topic}</p>
        <div className="lesson-meta"><span>◷ &nbsp;20–30 min</span><span>▣ &nbsp;Concept + practice</span><span>{completed ? "✓ Completed" : "✦ Beginner friendly"}</span></div>

        <article className="lesson-objective"><div className="objective-icon">◎</div><div><span>BY THE END OF THIS LESSON</span><p>{lesson.objective}</p></div></article>

        <section className="lesson-section"><div className="lesson-section-heading"><span className="section-number">01</span><div><span className="section-kicker">UNDERSTAND THE IDEA</span><h2>What you need to know</h2></div></div><p className="lesson-explanation">{lesson.explanation}</p><div className="lesson-insight"><span>IN PRACTICE</span><p>{lesson.topic}. This skill is useful in everyday software work: make the rule clear, test the boundary, and keep the code understandable for the next person.</p></div></section>

        <section className="lesson-section"><div className="lesson-section-heading"><span className="section-number">02</span><div><span className="section-kicker">READ THE CODE</span><h2>A small example</h2></div></div><div className="code-example"><div className="code-toolbar"><span><i /> <i /> <i /></span><span>{lesson.phaseId === "web" || lesson.phaseId === "react" ? "EXAMPLE" : lesson.phaseId === "database" ? "SQL / DATA" : "JAVA / PSEUDOCODE"}</span><button onClick={() => { navigator.clipboard?.writeText(lesson.example); }}>Copy code</button></div><pre><code>{lesson.example}</code></pre></div><p className="code-note">Read each line and predict what it does before moving on. Examples are for learning; this page does not execute submitted code.</p></section>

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
