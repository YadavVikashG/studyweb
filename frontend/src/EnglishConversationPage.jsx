import { useMemo, useState } from "react";
import { ENGLISH_CATEGORIES, ENGLISH_CHALLENGE, ENGLISH_PATTERNS, ENGLISH_SCENARIOS } from "./englishConversation.js";

const PRACTICE_TABS = [
  ["sentences", "Daily sentences"],
  ["scenarios", "12 conversations"],
  ["patterns", "Speaking patterns"],
  ["challenge", "15-day challenge"],
  ["speaking-test", "Speaking test"],
];
const SENTENCES_PER_PAGE = 20;

function EnglishConversationPage() {
  const [activeTab, setActiveTab] = useState("sentences");
  const [activeCategoryId, setActiveCategoryId] = useState("all");
  const [activeScenarioIndex, setActiveScenarioIndex] = useState(0);
  const [sentencePage, setSentencePage] = useState(0);
  const [search, setSearch] = useState("");
  const [answer, setAnswer] = useState("");
  const [showSampleAnswer, setShowSampleAnswer] = useState(false);
  const [completedDays, setCompletedDays] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("vamica-english-challenge") || "[]");
      return Array.isArray(saved) ? saved.filter((day) => Number.isInteger(day) && day >= 1 && day <= 15) : [];
    } catch {
      return [];
    }
  });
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
  const challengePercent = Math.round((completedDays.length / ENGLISH_CHALLENGE.length) * 100);
  const activeScenario = ENGLISH_SCENARIOS[activeScenarioIndex];

  function toggleChallengeDay(day) {
    const nextDays = completedDays.includes(day)
      ? completedDays.filter((completedDay) => completedDay !== day)
      : [...completedDays, day].sort((a, b) => a - b);
    localStorage.setItem("vamica-english-challenge", JSON.stringify(nextDays));
    setCompletedDays(nextDays);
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
        <div className="english-sentence-grid">{pageSentences.map((sentence) => <article className="english-sentence-card" key={sentence.number}>
        <span className="english-sentence-number">{String(sentence.number).padStart(3, "0")}</span>
        <p>{sentence.english}</p>
        <details><summary>Hindi meaning</summary><p lang="hi">{sentence.hindi}</p></details>
        </article>)}</div>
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
      </article>
    </section>;
  }

  function renderPatterns() {
    return <>
      <p className="english-learning-note"><strong>How to use a pattern:</strong> Keep the first words and change the ending. One pattern can help you make many new sentences.</p>
      <div className="english-pattern-grid">{ENGLISH_PATTERNS.map(([pattern, example], index) => <article className="english-pattern-card" key={pattern}><span>{String(index + 1).padStart(2, "0")}</span><h2>{pattern}</h2><p>{example}</p><small>Now replace the ending with your own idea.</small></article>)}</div>
    </>;
  }

  function renderChallenge() {
    return <section className="english-challenge">
      <div className="english-challenge-progress"><div><span className="section-kicker">YOUR LEARNING PROGRESS</span><h2>{completedDays.length} of 15 days complete</h2></div><strong>{challengePercent}%</strong><div className="english-progress-track" role="progressbar" aria-label="English challenge progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={challengePercent}><span style={{ width: `${challengePercent}%` }} /></div></div>
      <p className="english-learning-note"><strong>Keep it steady:</strong> Finish one day's practice at a time. Your checklist is saved in this browser, so it does not change your lesson progress.</p>
      <div className="english-challenge-grid">{ENGLISH_CHALLENGE.map((item) => {
        const isComplete = completedDays.includes(item.day);
        return <article className={`english-challenge-card ${isComplete ? "complete" : ""}`} key={item.day}>
          <div className="english-challenge-card-top"><span>DAY {String(item.day).padStart(2, "0")}</span><span>{isComplete ? "DONE" : "PRACTISE"}</span></div>
          <h3>{item.title}</h3>
          <p>{item.task}</p>
          <button type="button" aria-pressed={isComplete} onClick={() => toggleChallengeDay(item.day)}>{isComplete ? "Mark as not done" : "Mark day complete"}</button>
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
      <div className="english-test-actions"><button type="button" disabled={!answer.trim()} onClick={() => setShowSampleAnswer(true)}>Show me a sample reply</button><button type="button" className="english-secondary-action" onClick={() => { setAnswer(""); setShowSampleAnswer(false); }}>Try again</button></div>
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
