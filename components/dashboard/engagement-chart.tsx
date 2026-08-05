const data = [
  { label: "Mon", value: 42 },
  { label: "Tue", value: 64 },
  { label: "Wed", value: 51 },
  { label: "Thu", value: 72 },
  { label: "Fri", value: 88 },
  { label: "Sat", value: 66 },
  { label: "Sun", value: 93 }
];

export function EngagementChart() {
  return (
    <div className="mt-8">
      <div className="flex h-52 items-end gap-3 rounded-lg bg-milk p-4">
        {data.map((item) => (
          <div key={item.label} className="flex flex-1 flex-col items-center gap-2">
            <div
              className="w-full rounded-t-md bg-gradient-to-t from-roast to-crema"
              style={{ height: `${item.value}%` }}
              aria-label={`${item.label}: ${item.value} engagement points`}
            />
            <span className="text-xs font-medium text-muted">{item.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        <Metric label="Demo reviews" value="0" />
        <Metric label="Demo saves" value="0" />
        <Metric label="Demo replies" value="0" />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-cream bg-milk px-3 py-3">
      <p className="font-display text-2xl text-espresso">{value}</p>
      <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">{label}</p>
    </div>
  );
}
