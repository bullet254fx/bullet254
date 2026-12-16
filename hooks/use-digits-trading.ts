'use client';
import { useState, useMemo, useCallback } from 'react';
import { useProposal, useBuy } from '@deriv/core';
import type { ActiveSymbol, Tick, ProposalInfo, ProposalParams, DurationLimits, BuyResult } from '@deriv/core';
import { useBaseTrading } from '@/hooks/use-base-trading';
import type { UseBaseTradingParams } from '@/hooks/use-base-trading';
import { computeDigitStats, getLastDigit } from '../lib/digit-stats';
import type { ContractMode, TradeType, DigitStats, OpenPosition, ClosedPosition } from '../lib/types';

const CONTRACT_TYPES = ['DIGITMATCH', 'DIGITDIFF', 'DIGITOVER', 'DIGITUNDER', 'DIGITEVEN', 'DIGITODD'];
interface UseDigitsTradingReturn {
  isConnected: boolean; isLoading: boolean; error: string | null;
  symbols: ActiveSymbol[]; activeSymbol: ActiveSymbol | null; selectSymbol: (symbol: string) => void;
  currentTick: Tick | null; lastDigit: number | null; recentDigits: number[]; digitStats: DigitStats;
  tradeType: TradeType; setTradeType: (type: TradeType) => void;
  contractMode: ContractMode; setContractMode: (mode: ContractMode) => void;
  selectedDigit: number; setSelectedDigit: (digit: number) => void; contractsAvailable: boolean;
  pipSize: number; stake: string; setStake: (value: string) => void;
  duration: number; setDuration: (value: number) => void; durationLimits: DurationLimits; defaultStake: number;
  proposal: ProposalInfo | null; isProposalLoading: boolean; buyContract: () => Promise<void>;
  isBuying: boolean; buyResult: BuyResult | null; buyError: string | null; clearBuyResult: () => void;
  openPositions: OpenPosition[]; closedPositions: ClosedPosition[];
  sellContract: (contractId: number, bidPrice: string) => Promise<void>;
  sellingId: number | null; sellError: string | null; clearSellError: () => void;
}
export type UseDigitsTradingParams = Pick<UseBaseTradingParams, 'ws' | 'isConnected' | 'isExhausted' | 'isAuthenticated' | 'onAuthWSFailed'>;

export function useDigitsTrading({ ws, isConnected, isExhausted, isAuthenticated, onAuthWSFailed }: UseDigitsTradingParams): UseDigitsTradingReturn {
  const { ws: tradingWs, isConnected: tradingIsConnected, isLoading, error, symbols, activeSymbol, selectSymbol, currentTick, prices, pipSize, contractsAvailable, durationLimits, defaultStake, openPositions, closedPositions, sellContract, sellingId, sellError, clearSellError } =
    useBaseTrading({ ws, isConnected, isExhausted, isAuthenticated, onAuthWSFailed, contractTypes: CONTRACT_TYPES });

  const [tradeType, setTradeTypeRaw] = useState<TradeType>('matches-differs');
  const [contractMode, setContractMode] = useState<ContractMode>('DIGITMATCH');
  const [selectedDigit, setSelectedDigit] = useState<number>(5);
  const [stake, setStake] = useState<string>('10');
  const [duration, setDuration] = useState<number>(5);
  const setTradeType = useCallback((type: TradeType) => {
    setTradeTypeRaw(type);
    if (type === 'matches-differs') setContractMode('DIGITMATCH');
    else if (type === 'over-under') setContractMode('DIGITOVER');
    else setContractMode('DIGITEVEN');
  }, []);

  const digitStats = useMemo(() => computeDigitStats(prices, pipSize), [prices, pipSize]);
  const recentDigits = useMemo(() => prices.slice(-500).map((price) => getLastDigit(price, pipSize)), [prices, pipSize]);
  const lastDigit = useMemo(() => currentTick ? getLastDigit(currentTick.quote, pipSize) : prices.length ? getLastDigit(prices[prices.length - 1], pipSize) : null, [currentTick, prices, pipSize]);
  const { buyContract: buyWithProposal, isBuying, buyResult, buyError, clearBuyResult } = useBuy(tradingWs, tradingIsConnected);

  const proposalParams: ProposalParams | null = useMemo(() => {
    if (isBuying || !activeSymbol) return null;
    const stakeNum = parseFloat(stake);
    if (!stakeNum || stakeNum <= 0) return null;
    const needsBarrier = contractMode !== 'DIGITEVEN' && contractMode !== 'DIGITODD';
    return { contractType: contractMode, symbol: activeSymbol.underlying_symbol, amount: stakeNum, duration, durationUnit: 't', basis: 'stake' as const, currency: 'USD', ...(needsBarrier ? { barrier: selectedDigit } : {}) };
  }, [activeSymbol, contractMode, stake, duration, selectedDigit, isBuying]);
  const { proposal } = useProposal(tradingWs, tradingIsConnected, proposalParams);
  const buyContract = useCallback(async () => { if (proposal) await buyWithProposal(proposal); }, [proposal, buyWithProposal]);

  return {
    isConnected, isLoading, error, symbols, activeSymbol, selectSymbol, currentTick, lastDigit, recentDigits, digitStats,
    tradeType, setTradeType, contractMode, setContractMode, selectedDigit, setSelectedDigit, contractsAvailable,
    pipSize, stake, setStake, duration, setDuration, durationLimits, defaultStake, proposal,
    isProposalLoading: isConnected && proposalParams !== null && proposal === null,
    buyContract, isBuying, buyResult, buyError, clearBuyResult, openPositions, closedPositions,
    sellContract, sellingId, sellError, clearSellError,
  };
}
