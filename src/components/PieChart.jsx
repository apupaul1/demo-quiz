import {
  Cell,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

function ScoreTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0].payload;
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-bold text-ink">{entry.name}</p>
      <p className="text-muted">
        {entry.value} question{entry.value === 1 ? "" : "s"}
      </p>
    </div>
  );
}

export default function PieChart({ correct, total, skipped = 0, size = 210 }) {
  const incorrect = Math.max(0, total - correct - skipped);
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const data = [
    { name: "Correct", value: correct, color: "#0E9F6E" },
    { name: "Incorrect", value: incorrect, color: "#E5484D" },
    { name: "Skipped", value: skipped, color: "#F59E0B" },
  ];
  const visibleData = data.filter((entry) => entry.value > 0);
  const hasGap = visibleData.length > 1;

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative w-full"
        style={{ height: size }}
        role="img"
        aria-label={`${correct} correct, ${incorrect} incorrect, ${skipped} skipped out of ${total} questions. ${percent} percent correct.`}
      >
        <div
          className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(42,76,244,0.1),transparent_70%)]"
          aria-hidden="true"
        />
        <ResponsiveContainer width="100%" height={size}>
          <RechartsPieChart>
            <Pie
              data={visibleData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              startAngle={90}
              endAngle={-270}
              innerRadius="68%"
              outerRadius="92%"
              paddingAngle={hasGap ? 3 : 0}
              cornerRadius={6}
              stroke="none"
              isAnimationActive
              animationDuration={700}
            >
              {visibleData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<ScoreTooltip />} />
          </RechartsPieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="bg-linear-to-br from-ink via-cobalt to-[#5b7bff] bg-clip-text font-display text-[2.5rem] font-bold leading-none tabular-nums tracking-tight text-transparent">
            {percent}%
          </span>
          <span className="mt-1.5 text-xs font-semibold tabular-nums tracking-wide text-muted">
            {correct}/{total} correct
          </span>
        </div>
      </div>

      <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-medium">
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-success" aria-hidden="true" />
          <span className="text-muted">
            Correct <strong className="font-bold text-ink">{correct}</strong>
          </span>
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-danger" aria-hidden="true" />
          <span className="text-muted">
            Incorrect <strong className="font-bold text-ink">{incorrect}</strong>
          </span>
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-warn" aria-hidden="true" />
          <span className="text-muted">
            Skipped <strong className="font-bold text-ink">{skipped}</strong>
          </span>
        </li>
      </ul>
    </div>
  );
}
