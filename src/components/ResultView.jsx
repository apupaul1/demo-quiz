import { useEffect, useRef, useState } from "react";
import PieChart from "./PieChart";
import questions from "../data/questions";

const STATUS_STYLES = {
  correct: {
    icon: "bg-[#E7F6EF] text-success",
    badge: "bg-[#E7F6EF] text-success",
    answer: "text-success",
    symbol: "✓",
    label: "Correct",
  },
  incorrect: {
    icon: "bg-[#FDECEC] text-danger",
    badge: "bg-[#FDECEC] text-danger",
    answer: "text-danger",
    symbol: "✕",
    label: "Incorrect",
  },
  skipped: {
    icon: "bg-[#FEF3E2] text-[#B45309]",
    badge: "bg-[#FEF3E2] text-[#B45309]",
    answer: "text-[#B45309]",
    symbol: "–",
    label: "Skipped",
  },
};

const ResultView = ({ answers, score, total, onRestart }) => {
  const [showReview, setShowReview] = useState(false);
  const reviewRef = useRef(null);
  const percent = Math.round((score / total) * 100);
  const skipped = answers.filter((answer) => answer === null).length;
  const incorrect = total - score - skipped;

  useEffect(() => {
    if (showReview) {
      reviewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [showReview]);

  const grade =
    percent >= 80 ? "Outstanding" : percent >= 50 ? "Well done" : "Keep going";
  const message =
    percent >= 80
      ? "You really know your stuff — nicely done!"
      : percent >= 50
        ? "A solid attempt. Check the review to close the gaps."
        : "Every quiz is progress. Review the answers and try again!";

  const stats = [
    { label: "Correct", value: score, dot: "bg-success", valueClass: "text-success" },
    {
      label: "Incorrect",
      value: incorrect,
      dot: "bg-danger",
      valueClass: "text-danger",
    },
    {
      label: "Skipped",
      value: skipped,
      dot: "bg-warn",
      valueClass: "text-[#B45309]",
    },
  ];

  return (
    <section className="panel animate-pop-in p-5 md:p-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-cobalt-soft px-3 py-1.5 text-xs font-bold text-cobalt ring-1 ring-cobalt/20">
          <span aria-hidden="true">✦</span> {grade}
        </span>
        <h2 className="mt-4 bg-linear-to-r from-ink via-cobalt to-[#5b7bff] bg-clip-text font-display text-display text-transparent md:text-[2rem]">
          Quiz complete!
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          {message}
        </p>
      </div>

      <div className="mt-7 grid gap-4 md:grid-cols-2 md:items-center md:gap-6">
        <div className="rounded-3xl border border-line bg-[#FAFBFF] p-4 md:p-5">
          <PieChart correct={score} skipped={skipped} total={total} />
        </div>

        <div className="flex flex-col gap-2.5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3"
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-muted">
                <span className={`h-2.5 w-2.5 rounded-full ${stat.dot}`} aria-hidden="true" />
                {stat.label}
              </span>
              <span
                className={`font-display text-xl font-bold leading-none tabular-nums ${stat.valueClass}`}
              >
                {stat.value}
              </span>
            </div>
          ))}

          <div className="mt-1 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setShowReview((value) => !value)}
              aria-expanded={showReview}
              className="btn-primary w-full"
            >
              {showReview ? "Hide answer review" : "View answer review"}
            </button>
            <button type="button" onClick={onRestart} className="btn-secondary w-full">
              <span aria-hidden="true">↻</span> Try again
            </button>
          </div>
        </div>
      </div>

      {showReview && (
        <div ref={reviewRef} className="animate-pop-in mt-8 scroll-mt-8">
          <h3 className="mb-4 font-display text-xl font-bold tracking-tight text-ink">
            Answer review
          </h3>
          <ol className="space-y-3">
            {questions.map((item, index) => {
              const chosen = answers[index];
              const status =
                chosen === null
                  ? "skipped"
                  : chosen === item.answer
                    ? "correct"
                    : "incorrect";
              const style = STATUS_STYLES[status];
              return (
                <li
                  key={item.id}
                  className="rounded-2xl border border-line bg-white p-4 transition hover:border-cobalt/30 hover:bg-[#FAFBFF]"
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${style.icon}`}
                    >
                      {style.symbol}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                        <p className="text-sm font-semibold leading-relaxed text-ink text-balance">
                          {index + 1}. {item.question}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${style.badge}`}
                        >
                          {style.label}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        Your answer:{" "}
                        <span className={`font-bold ${style.answer}`}>
                          {chosen === null ? "Skipped" : item.options[chosen]}
                        </span>
                      </p>
                      {status !== "correct" && (
                        <p className="mt-1 text-sm leading-relaxed text-muted">
                          Correct answer:{" "}
                          <span className="font-bold text-success">
                            {item.options[item.answer]}
                          </span>
                        </p>
                      )}
                      <p className="mt-2 text-xs leading-relaxed text-muted">
                        {item.explanation}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
};

export default ResultView;
