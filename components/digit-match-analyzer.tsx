'use client';
import { useEffect, useMemo, useRef, useState } from 'react';

type Row = { digit: number; count: number; rate: number; gap: number; wait: number };

function rankFrom(history: number[]): Row[] {
  const counts = Array.from({ length: 10 }, () => 0);
  const lastSeen = Array.from({ length: 10 }, () => -1);
  history.forEach((digit, index) => {
    if (digit >= 0 && digit <= 9) { counts[digit] += 1; lastSeen[digit] = index; }
  });
  return counts.map((count, digit) => ({
    digit, count, rate: history.length ? count / history.length * 100 : 0,
    gap: lastSeen[digit] < 0 ? history.length : history.length - 1 - lastSeen[digit],
    wait: count ? history.length / count : Infinity,
  })).sort((a, b) => b.rate - a.rate || b.gap - a.gap);
}

function backtest(history: number[]) {
  const start = Math.max(100, history.length - 150);
  let hits = 0; let tests = 0;
  for (let i = start; i < history.length; i += 1) {
    const candidate = rankFrom(history.slice(Math.max(0, i - 100), i))[0];
    if (!candidate) continue;
    tests += 1;
    if (history[i] === candidate.digit) hits += 1;
  }
  return { hits, tests, rate: tests ? hits / tests * 100 : 0 };
}

export function DigitMatchAnalyzer({ recentDigits }: { recentDigits: number[] }) {
  const history = recentDigits.slice(-500);
  const key = history.join(',');
  const rows = useMemo(() => rankFrom(history), [key]);
  const top = rows[0];
  const test = useMemo(() => backtest(history), [key]);
  const [liveHits, setLiveHits] = useState(0);
  const [liveTests, setLiveTests] = useState(0);
  const lastSeen = useRef<number | null>(null);
  const pendingDigit = useRef<number | null>(null);

  useEffect(() => {
    const current = history[history.length - 1];
    if (current === undefined) return;
    if (lastSeen.current !== null && pendingDigit.current !== null) {
      setLiveTests((value) => value + 1);
      if (current === pendingDigit.current) setLiveHits((value) => value + 1);
    }
    lastSeen.current = current;
    pendingDigit.current = top ? top.digit : null;
  }, [key, top?.digit]);

  const liveRate = liveTests ? liveHits / liveTests * 100 : 0;

  return (
    <section className="rounded-xl border bg-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">Digit Matches Analyzer</h2>
          <p className="text-xs text-muted-foreground">500-tick frequency, recency and forward tracking</p>
        </div>
        <span className="rounded-full border px-2.5 py-1 text-[11px] text-muted-foreground">Analysis only · no trades</span>
      </div>
      {history.length < 30 ? (
        <p className="text-sm text-muted-foreground">Collecting ticks: {history.length}/30 minimum before ranking digits.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="rounded-lg bg-muted/50 p-3"><p className="text-[11px] text-muted-foreground">Top historical digit</p><p className="text-2xl font-bold">{top ? top.digit : '—'}</p></div>
            <div className="rounded-lg bg-muted/50 p-3"><p className="text-[11px] text-muted-foreground">Historical frequency</p><p className="text-2xl font-bold">{top ? top.rate.toFixed(1) : '0.0'}%</p></div>
            <div className="rounded-lg bg-muted/50 p-3"><p className="text-[11px] text-muted-foreground">Estimated wait</p><p className="text-2xl font-bold">{top && Number.isFinite(top.wait) ? top.wait.toFixed(1) : '—'} <span className="text-xs font-normal">ticks</span></p></div>
            <div className="rounded-lg bg-muted/50 p-3"><p className="text-[11px] text-muted-foreground">Backtest hit rate</p><p className="text-2xl font-bold">{test.tests ? test.rate.toFixed(1) + '%' : '—'}</p></div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium"><span>Fastest historical matches</span><span className="text-muted-foreground">Ranked by observed frequency</span></div>
            {rows.map((row) => (
              <div key={row.digit} className="grid grid-cols-[24px_1fr_58px_72px] items-center gap-2 text-xs">
                <span className="font-semibold">{row.digit}</span>
                <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: String(row.rate) + '%' }} /></div>
                <span className="text-right tabular-nums">{row.rate.toFixed(1)}%</span>
                <span className="text-right text-muted-foreground tabular-nums">{row.gap} gap</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Live prediction tracker</p><p className="text-lg font-semibold">{liveHits}/{liveTests} hits</p><p className="text-xs text-muted-foreground">{liveTests ? liveRate.toFixed(1) + '% observed hit rate' : 'Waiting for next tick'}</p></div>
            <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Top candidate</p><p className="text-lg font-semibold">{top ? 'Digit ' + top.digit : '—'}</p><p className="text-xs text-muted-foreground">Ranked from the latest tick window</p></div>
          </div>
        </>
      )}
      <p className="text-[11px] leading-relaxed text-muted-foreground">Historical frequency and backtests are descriptive, not reliable forecasts. Deriv tick digits are random; every digit remains possible on the next tick. Estimated wait is a sample average, not a countdown or guarantee.</p>
    </section>
  );
}
