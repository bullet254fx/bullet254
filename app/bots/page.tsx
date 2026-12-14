'use client';

import { useState } from 'react';
import { Header } from '@/components/custom/header';
import { ThemeToggle } from '@/components/custom/theme-toggle';
import { useDerivWSContext } from '@/components/custom/deriv-ws-provider';
import { useLogoSrc } from '@/components/custom/logo-src-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function BotsPage() {
  const logoSrc = useLogoSrc();
  const { auth } = useDerivWSContext();
  const { authState, accounts, activeAccount, login, signUp, logout, switchAccount } = auth;
  const [market, setMarket] = useState('1HZ100V');
  const [analysisTicks, setAnalysisTicks] = useState('500');
  const [barrier, setBarrier] = useState('5');
  const [stake, setStake] = useState('1');
  const [saved, setSaved] = useState(false);

  const isDemo = activeAccount?.account_type === 'demo';

  return (
    <main className="min-h-dvh bg-background">
      <Header
        authState={authState}
        accounts={accounts}
        activeAccount={activeAccount}
        onLogin={login}
        onSignUp={signUp}
        onLogout={logout}
        onSwitchAccount={switchAccount}
        logoSrc={logoSrc}
        actions={<ThemeToggle />}
      />
      <div className={authState === 'authenticated' ? 'h-[76px]' : 'h-[66px]'} />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 pb-12">
        <div>
          <p className="text-sm font-medium text-primary">BULLET254 AUTOMATION</p>
          <h1 className="mt-1 text-3xl font-bold">Bots</h1>
          <p className="mt-2 text-sm text-muted-foreground">Configure signal and automated strategies. Bot execution is currently disabled while the secure demo trading connection is being completed.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Execution account</p><p className="mt-1 text-lg font-semibold">{activeAccount ? (isDemo ? 'Demo' : 'Real account selected') : 'Not connected'}</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Bot status</p><p className="mt-1 text-lg font-semibold text-amber-600">Paused</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Trade safety</p><p className="mt-1 text-lg font-semibold">Demo only</p></CardContent></Card>
        </div>

        {activeAccount && !isDemo && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            A real account is selected. Bot execution will remain disabled. Switch to a Deriv demo account before testing bots.
          </div>
        )}

        <Card>
          <CardHeader><CardTitle>Matches bot configuration</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">Market
              <select value={market} onChange={(e) => { setMarket(e.target.value); setSaved(false); }} className="h-10 rounded-md border bg-background px-3">
                <option value="1HZ100V">Volatility 100 (1s) Index</option>
                <option value="R_100">Volatility 100 Index</option>
                <option value="1HZ50V">Volatility 50 (1s) Index</option>
                <option value="1HZ75V">Volatility 75 (1s) Index</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm">Analysis window (ticks)
              <input type="number" min="100" max="1000" step="50" value={analysisTicks} onChange={(e) => { setAnalysisTicks(e.target.value); setSaved(false); }} className="h-10 rounded-md border bg-background px-3" />
            </label>
            <label className="grid gap-1 text-sm">Matches digit (0–9)
              <input type="number" min="0" max="9" value={barrier} onChange={(e) => { setBarrier(e.target.value); setSaved(false); }} className="h-10 rounded-md border bg-background px-3" />
            </label>
            <label className="grid gap-1 text-sm">Stake (account currency)
              <input type="number" min="0.35" step="0.01" value={stake} onChange={(e) => { setStake(e.target.value); setSaved(false); }} className="h-10 rounded-md border bg-background px-3" />
            </label>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <Button onClick={() => setSaved(true)}>Save configuration</Button>
              {saved && <span className="text-sm text-emerald-600">Configuration saved for this session.</span>}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Signal bot</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">Analyses the selected market and highlights potential Matches signals without placing trades.</p>
              <div className="flex items-center justify-between text-sm"><span>Strategy</span><span className="font-medium">Digit Matches</span></div>
              <div className="flex items-center justify-between text-sm"><span>Analysis window</span><span className="font-medium">{analysisTicks} ticks</span></div>
              <div className="rounded-md bg-muted p-3 text-sm">Signal feed will appear here when the live tick-analysis service is connected.</div>
              <Button variant="outline" className="w-full" disabled>Start signal monitoring</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Auto bot</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">Designed to execute Matches contracts on a demo account after signal, risk and price checks.</p>
              <div className="flex items-center justify-between text-sm"><span>Execution</span><span className="font-medium">Demo only</span></div>
              <div className="flex items-center justify-between text-sm"><span>Stake per trade</span><span className="font-medium">{stake}</span></div>
              <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm">Auto trading is locked until secure server-side OAuth, demo-account enforcement and trade safeguards are implemented.</div>
              <Button className="w-full" disabled>Start auto bot</Button>
            </CardContent>
          </Card>
        </div>
        <p className="text-xs text-muted-foreground">No contracts are purchased from this page. Live/real-account bot execution is not enabled.</p>
      </div>
    </main>
  );
}
