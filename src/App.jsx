import { useEffect, useRef, useState } from "react";
import questions from "./data/questions";
import ResultView from "./components/ResultView";
import ShortcutKey from "./components/ShortcutKey";

const LETTERS = ["A", "B", "C", "D"];
// Number keys 1-4 and letter keys a-d both select the corresponding option.
const SELECTION_KEYS = ["1", "2", "3", "4", "a", "b", "c", "d"];

export default function App() {
  const [answers, setAnswers] = useState(() => questions.map(() => null));
  const [current, setCurrent] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const optionRefs = useRef([]);
  const hasMounted = useRef(false);

  const total = questions.length;
  const question = questions[current];
  const selected = answers[current];
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const score = answers.reduce(
    (count, answer, index) =>
      count + (answer === questions[index].answer ? 1 : 0),
    0,
  );

  function selectOption(optionIndex) {
    setAnswers((previous) => {
      const next = [...previous];
      next[current] = optionIndex;
      return next;
    });
  }

  function goTo(index) {
    setCurrent(index);
  }

  function goNext() {
    setCurrent((index) => Math.min(index + 1, total - 1));
  }

  function goPrevious() {
    setCurrent((index) => Math.max(index - 1, 0));
  }

  function restart() {
    setAnswers(questions.map(() => null));
    setCurrent(0);
    setShowResult(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Global keyboard shortcuts while taking the quiz.
  useEffect(() => {
    if (showResult) return undefined;

    function handleKeyDown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      const selectionIndex = SELECTION_KEYS.indexOf(key);
      if (selectionIndex !== -1) {
        event.preventDefault();
        selectOption(selectionIndex % 4);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // Keep the question card in view as you move between questions.
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    if (!showResult) {
      document.getElementById("question-card")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [current, showResult]);

  function handleOptionKeyDown(event, optionIndex) {
    let nextIndex = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (optionIndex + 1) % 4;
    }
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (optionIndex + 3) % 4;
    }
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = 3;
    if (nextIndex === null) return;

    event.preventDefault();
    event.stopPropagation();
    selectOption(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-line/70 bg-porcelain/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink font-display text-lg font-bold text-white">
              Q
            </span>
            <div>
              <p className="font-display text-base font-bold leading-none tracking-tight text-ink md:text-lg">
                Quick Quiz
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-cobalt">
                Exam practice
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-line bg-white px-3 py-1.5 text-xs font-bold text-muted md:block">
              General Knowledge
            </span>
            <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-bold tabular-nums text-white">
              {showResult ? `${score}/${total}` : `${answeredCount}/${total}`}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-14 pt-6 md:px-6 md:pt-8">
        {showResult ? (
          <ResultView
            answers={answers}
            score={score}
            total={total}
            onRestart={restart}
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-[264px_1fr] lg:gap-6">
            <QuestionMap
              answers={answers}
              current={current}
              total={total}
              answeredCount={answeredCount}
              onJump={goTo}
            />

            <div className="min-w-0">
              <section
                id="question-card"
                className="panel animate-pop-in flex min-h-147 scroll-mt-24 flex-col p-5 min-[380px]:min-h-139 md:min-h-112 md:p-7"
                key={current}
              >
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-eyebrow font-bold text-cobalt">
                        Question {String(current + 1).padStart(2, "0")}
                      </p>
                    </div>
                    <span
                      className={[
                        "shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide",
                        selected !== null
                          ? "bg-cobalt-soft text-cobalt"
                          : "bg-[#F3F5FA] text-muted",
                      ].join(" ")}
                    >
                      {selected !== null ? "Answered" : "Unanswered"}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-question text-balance text-ink text-2xl">
                    {question.question}
                  </h2>

                  <div
                    role="radiogroup"
                    aria-label="Answer options"
                    className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3"
                  >
                    {question.options.map((option, index) => {
                      const isSelected = selected === index;
                      return (
                        <button
                          key={option}
                          ref={(element) => {
                            optionRefs.current[index] = element;
                          }}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          tabIndex={
                            isSelected || (selected === null && index === 0)
                              ? 0
                              : -1
                          }
                          onClick={() => selectOption(index)}
                          onKeyDown={(event) => handleOptionKeyDown(event, index)}
                          className={[
                            "relative flex w-full items-center gap-2 rounded-2xl border p-3.5 text-left hover:-translate-y-0.5 flex-row md:items-center md:gap-3 md:p-4",
                            isSelected
                              ? "border-cobalt bg-cobalt-soft shadow-md ring-1 ring-cobalt/30"
                              : "border-line bg-white hover:border-cobalt/40 hover:shadow-md",
                          ].join(" ")}
                        >
                          <span
                            aria-hidden="true"
                            className={[
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold transition",
                              isSelected
                                ? "bg-cobalt text-white"
                                : "bg-[#F2F4FA] text-[#4A5266] group-hover:bg-cobalt-soft group-hover:text-cobalt",
                            ].join(" ")}
                          >
                            {LETTERS[index]}
                          </span>
                          <span className="text-[13px] font-semibold leading-snug text-ink md:pr-8 md:text-sm">
                            {option}
                          </span>
                          {isSelected && (
                            <span
                              className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-cobalt text-[11px] font-bold text-white md:top-1/2 md:-translate-y-1/2"
                              aria-hidden="true"
                            >
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={goPrevious}
                    disabled={current === 0}
                    className="btn-secondary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span aria-hidden="true">←</span> Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      current === total - 1 ? setShowResult(true) : goNext()
                    }
                    className="btn-primary"
                  >
                    {current === total - 1 ? "See results" : "Next"}
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                <p className="mt-4 hidden text-center text-[11px] font-semibold tracking-wide text-muted md:block">
                  Shortcuts: <ShortcutKey>1</ShortcutKey>–
                  <ShortcutKey>4</ShortcutKey> or <ShortcutKey>A</ShortcutKey>–
                  <ShortcutKey>D</ShortcutKey> to choose ·{" "}
                  <ShortcutKey>←</ShortcutKey> <ShortcutKey>→</ShortcutKey> to move
                </p>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function QuestionMap({ answers, current, total, answeredCount, onJump }) {
  const completion = Math.round((answeredCount / total) * 100);

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="panel p-4 md:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-eyebrow font-bold text-cobalt">Question map</p>
          <span className="text-xs font-bold tabular-nums text-muted">
            {answeredCount}/{total}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-5 gap-2" aria-label="Jump to question">
          {questions.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onJump(index)}
              aria-label={`Go to question ${index + 1}${answers[index] !== null ? ", answered" : ", not answered"}`}
              aria-current={index === current ? "step" : undefined}
              className={[
                "focus-ring h-9 rounded-lg text-xs font-bold tabular-nums transition",
                index === current
                  ? "bg-cobalt text-white shadow-md shadow-cobalt/25"
                  : answers[index] !== null
                    ? "bg-cobalt-soft text-cobalt hover:bg-[#DFE5FF]"
                    : "bg-[#F3F5FA] text-muted hover:bg-[#E9EDF7]",
              ].join(" ")}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <div className="mt-5 hidden space-y-2 text-xs font-semibold text-muted lg:block">
          <p className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cobalt" aria-hidden="true" />
            Current question
          </p>
          <p className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cobalt-soft ring-1 ring-cobalt/30" aria-hidden="true" />
            Answered
          </p>
          <p className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E9EDF7]" aria-hidden="true" />
            Not answered
          </p>
        </div>

        <div className="mt-5 border-t border-line pt-4">
          <div className="flex items-center justify-between text-xs font-bold text-muted">
            <span>Completion</span>
            <span className="tabular-nums text-ink">{completion}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF0F7]">
            <div
              className="h-full rounded-full bg-cobalt transition-[width] duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
