import { useSyncExternalStore } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { useFormat, State, Badge } from "../shared/preview";
import { Card } from "../ui/card";
const motion = "(prefers-reduced-motion: reduce)";
function subscribe(listener) {
  const media = window.matchMedia(motion);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
function Tip({ active, payload }) {
  const { money, language } = useFormat();
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div
      dir={language === "ar" ? "rtl" : "ltr"}
      className="grid gap-1 rounded-xl border bg-card p-3 text-sm shadow-lg"
    >
      <strong>{point.name}</strong>
      <bdi>{money(point.value)}</bdi>
    </div>
  );
}
function Summary({ data }) {
  const { t, money } = useFormat();
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer py-2 font-semibold text-brand">
        {t.chartData}
      </summary>
      <table className="w-full text-start">
        <thead>
          <tr>
            <th>{t.date}</th>
            <th>{t.amount}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>{d.name}</td>
              <td>{money(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
function Chart({ kind, report, animate }) {
  const { t, date, money, percent, num } = useFormat();
  const pie = kind === "breakdown",
    bar = kind === "comparison";
  const data = (
    pie
      ? report.breakdown.filter((x) => x.value > 0)
      : bar
        ? report.months
        : report.trend
  ).map((x) => ({
    ...x,
    name: pie
      ? (x.name ?? t[x.id])
      : date(
          x.date,
          bar || report.monthly
            ? { month: "short", year: "2-digit" }
            : { day: "numeric", month: "short" },
        ),
  }));
  const ChartType = bar ? BarChart : LineChart;
  const animation = {
    isAnimationActive: animate,
    animationDuration: 300,
    animationBegin: 0,
  };
  const axis = {
    tick: { fill: "var(--muted-foreground)", fontSize: 11 },
    tickLine: false,
    axisLine: false,
  };
  return (
    <Card className="min-w-0">
      <section aria-label={t[kind]}>
        <h2>{t[kind]}</h2>
        <p className="sub">
          {bar ? t.six : date(report.from) + " – " + date(report.to)}
        </p>
        {!data.some((x) => x.value > 0) ? (
          <State kind="emptyAnalytics" />
        ) : (
          <>
            <div className="relative mt-3 h-60 min-w-0" dir="ltr">
              <ResponsiveContainer
                width="100%"
                height="100%"
                minWidth={1}
                initialDimension={{ width: 260, height: 240 }}
              >
                {pie ? (
                  <PieChart title={t[kind]} accessibilityLayer>
                    <Pie
                      {...animation}
                      data={data}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="68%"
                      outerRadius="94%"
                      stroke="var(--card)"
                      strokeWidth={2}
                    />
                    <Tooltip content={<Tip />} />
                  </PieChart>
                ) : (
                  <ChartType
                    data={data}
                    title={t[kind]}
                    accessibilityLayer
                    margin={{ top: 10, right: 18, left: 0, bottom: 2 }}
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--border)"
                      strokeDasharray="4 4"
                    />
                    <XAxis
                      {...axis}
                      dataKey="name"
                      minTickGap={12}
                      padding={bar ? undefined : { left: 12, right: 12 }}
                    />
                    <YAxis
                      {...axis}
                      width={53}
                      tickFormatter={(n) => "₪" + num(n / 100)}
                    />
                    <Tooltip
                      content={<Tip />}
                      cursor={{ fill: "var(--muted)", stroke: "var(--border)" }}
                    />
                    {bar ? (
                      <Bar
                        {...animation}
                        dataKey="value"
                        fill="var(--primary)"
                        maxBarSize={46}
                        radius={[6, 6, 0, 0]}
                      />
                    ) : (
                      <Line
                        {...animation}
                        type="linear"
                        dataKey="value"
                        stroke="var(--brand)"
                        strokeWidth={3}
                        dot={
                          data.length > 90
                            ? false
                            : { r: 4, fill: "var(--card)" }
                        }
                      />
                    )}
                  </ChartType>
                )}
              </ResponsiveContainer>
              {pie && (
                <div className="pointer-events-none absolute inset-0 grid place-content-center text-center text-sm font-bold">
                  <bdi>{money(report.total)}</bdi>
                </div>
              )}
            </div>
            {pie ? (
              <ul className="mt-3 grid gap-2 text-sm">
                {data.map((x) => (
                  <li key={x.id} className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ background: x.fill }}
                      className="size-3 rounded-full"
                    />
                    {x.name}
                    <bdi className="ms-auto font-semibold">
                      {money(x.value)}
                    </bdi>
                    <span className="min-w-14 text-end text-xs text-muted-foreground">
                      {percent(x.share)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Summary data={data} />
            )}
          </>
        )}
      </section>
    </Card>
  );
}
function Top({ report }) {
  const { t, num, money, percent } = useFormat();
  return (
    <Card>
      <h2>{t.top}</h2>
      {!report.total ? (
        <State kind="emptyAnalytics" />
      ) : (
        <ol className="mt-4 grid gap-4 sm:grid-cols-2">
          {report.top.map((c, i) => (
            <li key={c.id}>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span>{num(i + 1)}</span>
                <Badge category={c} />
                <bdi className="ms-auto font-semibold">{money(c.value)}</bdi>
                <span>{percent(c.share)}</span>
              </div>
              <progress
                className="h-2 w-full"
                style={{ accentColor: c.fill }}
                value={c.share}
                max={1}
                aria-label={c.name ?? t[c.id]}
                aria-valuetext={percent(c.share)}
              />
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
export function Charts({ report, analytics }) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(motion).matches,
    () => true,
  );
  return (
    <>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-5">
          {["trend", "comparison"].map((kind) => (
            <Chart key={kind} kind={kind} report={report} animate={!reduced} />
          ))}
        </div>
        <Chart kind="breakdown" report={report} animate={!reduced} />
      </div>
      {analytics && <Top report={report} />}
    </>
  );
}
