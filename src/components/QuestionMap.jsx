import React from "react";

import questions from "../data/questions";

export default function QuestionMap({
  answers,
  current,
  total,
  answeredCount,
  onJump,
}) {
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

        <div
          className="mt-4 grid grid-cols-5 gap-2"
          aria-label="Jump to question"
        >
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
