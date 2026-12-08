import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api.js";
import { ENGLISH_CATEGORIES, ENGLISH_CHALLENGE, ENGLISH_PATTERNS, ENGLISH_SCENARIOS } from "./englishConversation.js";

const PRACTICE_TABS = [
  ["sentences", "Daily sentences"],
  ["scenarios", "12 conversations"],
  ["patterns", "Speaking patterns"],
  ["challenge", "15-day challenge"],
  ["speaking-test", "Speaking test"],
];
const SENTENCES_PER_PAGE = 20;
const EMPTY_ENGLISH_PROGRESS = {
  practicedSentences: [],
  practicedScenarios: [],
  practicedPatterns: [],
  completedChallengeDays: [],
  speakingTestCompleted: false,
};

function validIds(values, maxId) {
  return Array.isArray(values)
    ? [...new Set(values.filter((value) => Number.isInteger(value) && value >= 1 && value <= maxId))]
    : [];
}

function normalizeEnglishProgress(data) {
  return {
    practicedSentences: validIds(data.practicedSentences, 300),
    practicedScenarios: validIds(data.practicedScenarios, 12),
    practicedPatterns: validIds(data.practicedPatterns, 20),
    completedChallengeDays: validIds(data.completedChallengeDays, 15),
    speakingTestCompleted: data.speakingTestCompleted === true,
  };
}

function EnglishConversationPage({ token }) {
  const [activeTab, setActiveTab] = useState("sentences");
  const [activeCategoryId, setActiveCategoryId] = useState("all");
  const [activeScenarioIndex, setActiveScenarioIndex] = useState(0);
  const [sentencePage, setSentencePage] = useState(0);
  const [search, setSearch] = useState("");
  const [answer, setAnswer] = useState("");
  const [showSampleAnswer, setShowSampleAnswer] = useState(false);
  const [tracking, setTracking] = useState(EMPTY_ENGLISH_PROGRESS);
  const [trackingLoaded, setTrackingLoaded] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState("loading");
  const [trackingError, setTrackingError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const trackingWriteQueue = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    setTrackingLoaded(false);
    setTrackingStatus("loading");
    setTrackingError("");

    api("/api/progress/english", { token })
      .then(async (data) => {
        if (!active) return;
        const savedProgress = normalizeEnglishProgress(data);
        let migrationFailed = false;
        let legacyDays = [];
        try {
          const legacyValue = JSON.parse(localStorage.getItem("vamica-english-challenge") || "[]");
          legacyDays = validIds(legacyValue, 15);
        } catch {
          legacyDays = [];
        }
        const mergedProgress = {
          ...savedProgress,
          completedChallengeDays: [...new Set([...savedProgress.completedChallengeDays, ...legacyDays])].sort((a, b) => a - b),
        };
        setTracking(mergedProgress);

        if (legacyDays.length) {
          setTrackingStatus("saving");
          try {
            await api("/api/progress/english", { method: "PUT", body: mergedProgress, token });
            localStorage.removeItem("vamica-english-challenge");
          } catch (requestError) {
            migrationFailed = true;
            if (active) {
              setTrackingStatus("save-error");
              setTrackingError(requestError.message);
            }
          }
        }
        if (active) {
          setTrackingLoaded(true);
          if (!migrationFailed) setTrackingStatus("saved");
        }
      })
      .catch((requestError) => {
        if (active) {
          setTrackingStatus("load-error");
          setTrackingError(requestError.message);
        }
      });

    return () => { active = false; };
  }, [token, loadAttempt]);

  const allSentences = useMemo(() => {
    let number = 0;
    return ENGLISH_CATEGORIES.flatMap((category) => category.sentences.map(([english, hindi]) => ({
      number: ++number,
      categoryId: category.id,
      english,
      hindi,
    })));
  }, []);
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const visibleSentences = allSentences.filter((sentence) =>
    (activeCategoryId === "all" || sentence.categoryId === activeCategoryId)
    && (!normalizedSearch || sentence.english.toLocaleLowerCase().includes(normalizedSearch) || sentence.hindi.includes(search.trim())),
  );
  const pageCount = Math.max(1, Math.ceil(visibleSentences.length / SENTENCES_PER_PAGE));
  const pageSentences = visibleSentences.slice(sentencePage * SENTENCES_PER_PAGE, (sentencePage + 1) * SENTENCES_PER_PAGE);
  const challengePercent = Math.round((tracking.completedChallengeDays.length / ENGLISH_CHALLENGE.length) * 100);
  const activeScenario = ENGLISH_SCENARIOS[activeScenarioIndex];

  function saveTracking(nextTracking) {
    setTracking(nextTracking);
    setTrackingStatus("saving");
    setTrackingError("");
    trackingWriteQueue.current = trackingWriteQueue.current
      .then(() => api("/api/progress/english", { method: "PUT", body: nextTracking, token }))
      .then(() => {
        setTrackingStatus("saved");
      })
      .catch((requestError) => {
        setTrackingStatus("save-error");
        setTrackingError(requestError.message);
      });
  }

  function toggleTrackedItem(key, itemId) {
    if (!trackingLoaded) return;
    const currentItems = tracking[key];
    const nextItems = currentItems.includes(itemId)
      ? currentItems.filter((id) => id !== itemId)
      : [...currentItems, itemId].sort((a, b) => a - b);
    saveTracking({ ...tracking, [key]: nextItems });
  }

  function toggleChallengeDay(day) {
    toggleTrackedItem("completedChallengeDays", day);
  }

  function toggleSpeakingTest() {
    if (!trackingLoaded) return;
    saveTracking({ ...tracking, speakingTestCompleted: !tracking.speakingTestCompleted });
  }

  function renderProgressSummary() {
    const metrics = [
      ["Sentences practised", tracking.practicedSentences.length, 300],
      ["Conversations practised", tracking.practicedScenarios.length, 12],
      ["Patterns practised", tracking.practicedPatterns.length, 20],
      ["Challenge days", tracking.completedChallengeDays.length, 15],
      ["Speaking test", Number(tracking.speakingTestCompleted), 1],
    ];
    const statusText = {
      loading: "Loading your saved progress…",
      saved: "Progress saved to your learner account.",
      saving: "Saving your progress…",
      "load-error": "Could not load your saved progress.",
      "save-error": "Could not save your latest change.",
    }[trackingStatus];

    return <section className="english-progress-dashboard" aria-labelledby="english-progress-title">
      <div className="english-tracker-heading"><span className="section-kicker">YOUR PRACTICE</span><h2 id="english-progress-title">English progress tracker</h2><p>Mark each activity as you practise. Your progress is saved to your account and follows you when you sign in on another device.</p></div>
      <div className={`english-tracker-status ${trackingError ? "has-error" : ""}`} role={trackingError ? "alert" : "status"} aria-live="polite">
        <span>{statusText}{trackingError && ` ${trackingError}`}</span>
        {trackingStatus === "load-error" && <button type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>Retry loading</button>}
        {trackingStatus === "save-error" && <button type="button" onClick={() => saveTracking(tracking)}>Retry saving</button>}
      </div>
      <div className="english-tracker-metrics">{metrics.map(([label, count, total]) => {
        const percent = Math.round((count / total) * 100);
        return <div className="english-tracker-metric" key={label}>
          <div><span>{label}</span><strong>{count}<small> / {total}</small></strong></div>
          <div className="english-tracker-track" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax={total} aria-valuenow={count}><span style={{ width: `${percent}%` }} /></div>
        </div>;
      })}</div>
    </section>;
  }

  function filterByCategory(categoryId) {
    setActiveCategoryId(categoryId);
    setSentencePage(0);
  }

  function searchSentences(value) {
    setSearch(value);
    setSentencePage(0);
  }

  function renderSentences() {
    return <>
      <div className="english-learning-note"><strong>Today's target:</strong> Learn 20 sentences, say each one aloud three times, practise one conversation, and try to use five sentences in real life. Tap “Hindi meaning” if you need help.</div>
      <label className="english-search"><span>Find a sentence</span><input type="search" value={search} onChange={(event) => searchSentences(event.target.value)} placeholder="Search in English or Hindi" /></label>
      <nav className="english-category-tabs" aria-label="Filter sentences by topic">
        <button type="button" className={activeCategoryId === "all" ? "active" : ""} aria-pressed={activeCategoryId === "all"} onClick={() => filterByCategory("all")}>All topics <small>{allSentences.length}</small></button>
        {ENGLISH_CATEGORIES.map((category) => <button key={category.id} type="button" className={activeCategoryId === category.id ? "active" : ""} aria-pressed={activeCategoryId === category.id} onClick={() => filterByCategory(category.id)}>{category.name}<small>{category.sentences.length}</small></button>)}
      </nav>
      <p className="english-results-count" aria-live="polite">{visibleSentences.length ? `Showing ${sentencePage * SENTENCES_PER_PAGE + 1}–${Math.min((sentencePage + 1) * SENTENCES_PER_PAGE, visibleSentences.length)} of ${visibleSentences.length} matching sentences` : "No matching sentences"}</p>
      {visibleSentences.length ? <>
        <div className="english-sentence-grid">{pageSentences.map((sentence) => {
          const isPracticed = tracking.practicedSentences.includes(sentence.number);
          return <article className={`english-sentence-card ${isPracticed ? "is-practiced" : ""}`} key={sentence.number}>
            <span className="english-sentence-number">{String(sentence.number).padStart(3, "0")}</span>
            <p>{sentence.english}</p>
            <details><summary>Hindi meaning</summary><p lang="hi">{sentence.hindi}</p></details>
            <button type="button" className="english-mark-practiced" disabled={!trackingLoaded} aria-pressed={isPracticed} onClick={() => toggleTrackedItem("practicedSentences", sentence.number)}>{isPracticed ? "Practised" : "Mark practised"}</button>
          </article>;
        })}</div>
        <nav className="english-pagination" aria-label="Sentence pages">
          <button type="button" disabled={sentencePage === 0} onClick={() => setSentencePage((page) => page - 1)}>Previous</button>
          <span aria-live="polite">Page {sentencePage + 1} of {pageCount}</span>
          <button type="button" disabled={sentencePage + 1 >= pageCount} onClick={() => setSentencePage((page) => page + 1)}>Next</button>
        </nav>
      </> : <div className="english-empty-state">No sentences match that search. Try another word or choose “All topics.”</div>}
    </>;
  }

  function renderScenarios() {
    return <section className="english-scenarios-section">
      <p className="english-learning-note"><strong>How to practise:</strong> Read both roles aloud. Then cover the other person's lines and answer in your own words. Change names, places, and details to match your real life.</p>
      <div className="english-scenario-controls">
        <label htmlFor="english-scenario-select">Choose a conversation<select id="english-scenario-select" value={activeScenarioIndex} onChange={(event) => setActiveScenarioIndex(Number(event.target.value))}>
          {ENGLISH_SCENARIOS.map((scenario, index) => <option key={scenario.title} value={index}>{String(index + 1).padStart(2, "0")} · {scenario.title}</option>)}
        </select></label>
        <div className="english-scenario-pagination"><button type="button" disabled={activeScenarioIndex === 0} onClick={() => setActiveScenarioIndex((index) => index - 1)}>Previous</button><span aria-live="polite">Scenario {activeScenarioIndex + 1} of {ENGLISH_SCENARIOS.length}</span><button type="button" disabled={activeScenarioIndex === ENGLISH_SCENARIOS.length - 1} onClick={() => setActiveScenarioIndex((index) => index + 1)}>Next</button></div>
      </div>
      <article className="english-dialogue-card" aria-live="polite" aria-atomic="true">
        <div className="english-dialogue-heading"><span className="section-kicker">{activeScenario.setting}</span><h2>{activeScenario.title}</h2></div>
        <div className="english-dialogue-lines">{activeScenario.lines.map(([speaker, text], index) => <div className={`english-dialogue-line ${speaker === "You" ? "your-line" : ""}`} key={`${speaker}-${index}`}><strong>{speaker}</strong><p>{text}</p></div>)}</div>
        <p className="english-dialogue-tip">Read slowly first. Then try again without looking at the words.</p>
        <button type="button" className="english-mark-practiced" disabled={!trackingLoaded} aria-pressed={tracking.practicedScenarios.includes(activeScenarioIndex + 1)} onClick={() => toggleTrackedItem("practicedScenarios", activeScenarioIndex + 1)}>{tracking.practicedScenarios.includes(activeScenarioIndex + 1) ? "Conversation practised" : "Mark conversation practised"}</button>
      </article>
    </section>;
  }

  function renderPatterns() {
    return <>
      <p className="english-learning-note"><strong>How to use a pattern:</strong> Keep the first words and change the ending. One pattern can help you make many new sentences.</p>
      <div className="english-pattern-grid">{ENGLISH_PATTERNS.map(([pattern, example], index) => {
        const patternId = index + 1;
        const isPracticed = tracking.practicedPatterns.includes(patternId);
        return <article className={`english-pattern-card ${isPracticed ? "is-practiced" : ""}`} key={pattern}>
          <span>{String(patternId).padStart(2, "0")}</span><h2>{pattern}</h2><p>{example}</p><small>Now replace the ending with your own idea.</small>
          <button type="button" className="english-mark-practiced" disabled={!trackingLoaded} aria-pressed={isPracticed} onClick={() => toggleTrackedItem("practicedPatterns", patternId)}>{isPracticed ? "Practised" : "Mark practised"}</button>
        </article>;
      })}</div>
    </>;
  }

  function renderChallenge() {
    return <section className="english-challenge">
      <div className="english-challenge-progress"><div><span className="section-kicker">YOUR LEARNING PROGRESS</span><h2>{tracking.completedChallengeDays.length} of 15 days complete</h2></div><strong>{challengePercent}%</strong><div className="english-progress-track" role="progressbar" aria-label="English challenge progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={challengePercent}><span style={{ width: `${challengePercent}%` }} /></div></div>
      <p className="english-learning-note"><strong>Keep it steady:</strong> Finish one day's practice at a time. Your checklist is saved to your learner account.</p>
      <div className="english-challenge-grid">{ENGLISH_CHALLENGE.map((item) => {
        const isComplete = tracking.completedChallengeDays.includes(item.day);
        return <article className={`english-challenge-card ${isComplete ? "complete" : ""}`} key={item.day}>
          <div className="english-challenge-card-top"><span>DAY {String(item.day).padStart(2, "0")}</span><span>{isComplete ? "DONE" : "PRACTISE"}</span></div>
          <h3>{item.title}</h3>
          <p>{item.task}</p>
          <button type="button" disabled={!trackingLoaded} aria-pressed={isComplete} onClick={() => toggleChallengeDay(item.day)}>{isComplete ? "Mark as not done" : "Mark day complete"}</button>
        </article>;
      })}</div>
    </section>;
  }

  function renderSpeakingTest() {
    return <section className="english-speaking-test">
      <div className="english-test-intro"><span className="section-kicker">YOUR FIRST SPEAKING TEST</span><h2>At a market: buying a T-shirt</h2><p>Imagine you are the customer and I am the shopkeeper. Read the shopkeeper's question, then type or say your reply aloud.</p></div>
      <div className="english-shopkeeper-prompt"><span>SHOPKEEPER</span><p>Hello! Welcome to our shop. What are you looking for today?</p></div>
      <label className="english-answer-label" htmlFor="english-speaking-answer">YOUR REPLY</label>
      <textarea id="english-speaking-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="For example: I am looking for a T-shirt. Do you have a medium size?" rows={4} />
      <div className="english-test-actions"><button type="button" disabled={!answer.trim()} onClick={() => setShowSampleAnswer(true)}>Show me a sample reply</button><button type="button" className="english-secondary-action" onClick={() => { setAnswer(""); setShowSampleAnswer(false); }}>Try again</button><button type="button" className="english-secondary-action" disabled={!trackingLoaded || (!answer.trim() && !tracking.speakingTestCompleted)} aria-pressed={tracking.speakingTestCompleted} onClick={toggleSpeakingTest}>{tracking.speakingTestCompleted ? "Speaking test complete" : "Mark practice complete"}</button></div>
      {showSampleAnswer && <div className="english-sample-answer"><strong>One possible reply</strong><p>I'm looking for a T-shirt. Do you have a medium size? Could I see it in blue, please?</p><small>Your answer can be different. Check that you answered what you are looking for and used a polite question.</small></div>}
      <div className="english-feedback-note"><strong>Self-check:</strong> Did you answer the question? Did you use a complete sentence? Could you add “please” or “thank you”? This practice does not automatically grade your grammar.</div>
    </section>;
  }

  return <section className="english-conversation-page">
    <header className="english-conversation-hero">
      <span className="section-kicker">EVERYDAY ENGLISH, ONE STEP AT A TIME</span>
      <h1>English Conversation Practice</h1>
      <p>Build confidence with daily sentences, Hindi meanings, real-life dialogues, useful speaking patterns, and a 15-day practice plan.</p>
      <div className="english-hero-stats"><span><strong>{allSentences.length}</strong> daily sentences</span><span><strong>{ENGLISH_SCENARIOS.length}</strong> conversations</span><span><strong>{ENGLISH_PATTERNS.length}</strong> speaking patterns</span></div>
    </header>
    {renderProgressSummary()}
    <nav className="english-practice-tabs" aria-label="English practice sections">
      {PRACTICE_TABS.map(([id, label]) => <button key={id} type="button" className={activeTab === id ? "active" : ""} aria-pressed={activeTab === id} onClick={() => setActiveTab(id)}>{label}</button>)}
    </nav>
    {activeTab === "sentences" ? renderSentences()
      : activeTab === "scenarios" ? renderScenarios()
      : activeTab === "patterns" ? renderPatterns()
      : activeTab === "challenge" ? renderChallenge()
      : renderSpeakingTest()}
  </section>;
}

export default EnglishConversationPage;
