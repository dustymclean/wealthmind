import React, { useState, useMemo } from 'react';
import { generateAIPortfolio } from '../services/gemini';
import { AIInvestmentPortfolio, PortfolioAsset } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { db, auth, handleFirestoreError, OperationType } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';

const defaultPortfolio: AIInvestmentPortfolio = {
  riskProfile: "Balanced",
  allocatedCapital: 10000,
  expectedAnnualYield: 6.2,
  expectedMonthlyIncome: 51.67,
  assets: [
    { symbol: "SCHD", name: "Schwab US Dividend Equity ETF", type: "ETF", yield: 3.4, allocation: 30, description: "High-quality US dividend stocks focusing on sustainable yield and growth.", payoutFrequency: "Quarterly", riskRating: "Low" },
    { symbol: "O", name: "Realty Income Corp", type: "REIT", yield: 5.8, allocation: 25, description: "Premier retail real estate investment trust paying recurring monthly cash flows.", payoutFrequency: "Monthly", riskRating: "Medium" },
    { symbol: "JEPQ", name: "JPMorgan Nasdaq Equity Premium Income ETF", type: "ETF", yield: 9.4, allocation: 20, description: "Covered call writing strategy on Nasdaq-100 generating enhanced premiums.", payoutFrequency: "Monthly", riskRating: "High" },
    { symbol: "BND", name: "Vanguard Total Bond Market ETF", type: "Bond", yield: 4.5, allocation: 15, description: "Broad corporate and government bond exposures with stable yields.", payoutFrequency: "Monthly", riskRating: "Low" },
    { symbol: "JPIE", name: "JPMorgan Income ETF", type: "ETF", yield: 6.1, allocation: 10, description: "Opportunistic debt management ETF with yields from multiple credit fields.", payoutFrequency: "Monthly", riskRating: "Medium" }
  ],
  riskAssessment: "This portfolio balances higher-yielding option ETFs like JEPQ with sturdy dividend giants (SCHD) and cash-rich real estate assets (O). Systemic stock market risks are mitigated by the 15% bond shield (BND). This reliable stream of passive growth acts as a powerful buffer against everyday financial stress, letting your capital work for you.",
  rebalancingStrategy: "Review this portfolio quarterly. Buy additional shares of lagging positions to hit target allocations. Use cumulative dividends to execute buy orders rather than selling, which minimizes taxable events."
};

const PortfolioManager: React.FC = () => {
  const [capital, setCapital] = useState<string>("10000");
  const [risk, setRisk] = useState<string>("Balanced");
  const [loading, setLoading] = useState<boolean>(false);
  const [portfolio, setPortfolio] = useState<AIInvestmentPortfolio>(defaultPortfolio);
  const [savedStatus, setSavedStatus] = useState<boolean>(false);

  const handleSavePortfolio = async () => {
    try {
      const user = auth.currentUser;
      const portId = `portfolio_${portfolio.riskProfile.toLowerCase()}`;
      if (user) {
        const path = `users/${user.uid}/saved_portfolios/${portId}`;
        await setDoc(doc(db, `users/${user.uid}/saved_portfolios`, portId), {
          riskProfile: portfolio.riskProfile,
          allocatedCapital: portfolio.allocatedCapital,
          expectedAnnualYield: portfolio.expectedAnnualYield,
          expectedMonthlyIncome: portfolio.expectedMonthlyIncome,
          assets: portfolio.assets,
          riskAssessment: portfolio.riskAssessment,
          rebalancingStrategy: portfolio.rebalancingStrategy,
          userId: user.uid,
          createdAt: new Date().toISOString()
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, path));
      }

      // Sync local storage fallback
      const cached = JSON.parse(localStorage.getItem('saved_portfolios') || '[]');
      const filtered = cached.filter((x: any) => x.riskProfile !== portfolio.riskProfile);
      filtered.push({
        riskProfile: portfolio.riskProfile,
        allocatedCapital: portfolio.allocatedCapital,
        expectedAnnualYield: portfolio.expectedAnnualYield,
        expectedMonthlyIncome: portfolio.expectedMonthlyIncome,
        assets: portfolio.assets,
        riskAssessment: portfolio.riskAssessment,
        rebalancingStrategy: portfolio.rebalancingStrategy,
      });
      localStorage.setItem('saved_portfolios', JSON.stringify(filtered));

      setSavedStatus(true);
      setTimeout(() => setSavedStatus(false), 3000);
    } catch (err) {
      console.error(err);
      // Fallback local storage
      const cached = JSON.parse(localStorage.getItem('saved_portfolios') || '[]');
      const filtered = cached.filter((x: any) => x.riskProfile !== portfolio.riskProfile);
      filtered.push({
        riskProfile: portfolio.riskProfile,
        allocatedCapital: portfolio.allocatedCapital,
        expectedAnnualYield: portfolio.expectedAnnualYield,
        expectedMonthlyIncome: portfolio.expectedMonthlyIncome,
        assets: portfolio.assets,
        riskAssessment: portfolio.riskAssessment,
        rebalancingStrategy: portfolio.rebalancingStrategy,
      });
      localStorage.setItem('saved_portfolios', JSON.stringify(filtered));
      setSavedStatus(true);
      setTimeout(() => setSavedStatus(false), 3000);
    }
  };
  
  // Real-time market ticker simulation state
  const [tickers, setTickers] = useState([
    { symbol: 'SCHD', price: 82.45, change: 0.35, isUp: true },
    { symbol: 'O', price: 57.12, change: -0.18, isUp: false },
    { symbol: 'JEPQ', price: 54.22, change: 0.12, isUp: true },
    { symbol: 'BND', price: 71.85, change: -0.05, isUp: false },
    { symbol: 'SPY', price: 512.44, change: 2.15, isUp: true }
  ]);

  // Rebalancing calculator user holdings state
  const [holdings, setHoldings] = useState<string[]>(
    defaultPortfolio.assets.map(() => "0")
  );
  const [rebalanceResult, setRebalanceResult] = useState<any[] | null>(null);

  // Performance simulation parameters
  const [compoundYears, setCompoundYears] = useState<number>(10);
  const [monthlyContribution, setMonthlyContribution] = useState<string>("200");

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];

  const handleBuildPortfolio = async () => {
    const numCapital = parseFloat(capital) || 1000;
    setLoading(true);
    setRebalanceResult(null);
    try {
      const generated = await generateAIPortfolio(numCapital.toString(), risk);
      setPortfolio(generated);
      setHoldings(generated.assets.map(() => "0"));
    } catch (err) {
      console.error(err);
      // Fallback with user configured capital
      const customFallback = {
        ...defaultPortfolio,
        allocatedCapital: numCapital,
        expectedMonthlyIncome: Math.round(((numCapital * (defaultPortfolio.expectedAnnualYield / 100)) / 12) * 100) / 100,
        riskProfile: risk
      };
      setPortfolio(customFallback);
      setHoldings(customFallback.assets.map(() => "0"));
    } finally {
      setLoading(false);
    }
  };

  // Rebalance calculation
  const handleCalculateRebalance = () => {
    const values = holdings.map(val => parseFloat(val) || 0);
    const totalHoldingValue = values.reduce((sum, v) => sum + v, 0);

    if (totalHoldingValue <= 0) {
      alert("Please enter current balances for your holdings to calculate rebalancing.");
      return;
    }

    const calculations = portfolio.assets.map((asset, index) => {
      const targetVal = (asset.allocation / 100) * totalHoldingValue;
      const currentVal = values[index];
      const difference = targetVal - currentVal;
      
      return {
        symbol: asset.symbol,
        allocation: asset.allocation,
        currentValue: currentVal,
        targetValue: Math.round(targetVal),
        difference: Math.round(difference),
        action: difference > 0 ? 'BUY' : difference < 0 ? 'SELL' : 'HOLD',
        amount: Math.abs(Math.round(difference))
      };
    });

    setRebalanceResult(calculations);
  };

  // Chart dataset for projected simulation over years
  const projectionData = useMemo(() => {
    const result = [];
    let principal = portfolio.allocatedCapital;
    const monthlyAdd = parseFloat(monthlyContribution) || 0;
    const annualYield = portfolio.expectedAnnualYield / 100;
    
    // Initial starting value
    result.push({
      year: "Start",
      capital: Math.round(principal),
      totalDividends: 0,
      cumulativePayouts: 0
    });

    let accumDividends = 0;
    for (let yr = 1; yr <= compoundYears; yr++) {
      // Direct dividend payouts compounded or added
      // We assume dividends are reinvested annually + monthly capital additions
      const dividendsEarnedThisYear = principal * annualYield;
      accumDividends += dividendsEarnedThisYear;
      principal = principal + dividendsEarnedThisYear + (monthlyAdd * 12);

      result.push({
        year: `Y${yr}`,
        capital: Math.round(principal),
        totalDividends: Math.round(accumDividends),
        cumulativePayouts: Math.round(dividendsEarnedThisYear)
      });
    }
    return result;
  }, [portfolio, compoundYears, monthlyContribution]);

  const pieChartData = useMemo(() => {
    return portfolio.assets.map(a => ({
      name: a.symbol,
      value: a.allocation
    }));
  }, [portfolio]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none transition-colors">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <svg className="w-7 h-7 text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>
            AI Investment Portfolio Architect
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Construct stress-resistant, high-dividend portfolios to command consistent passive income.
          </p>
        </div>
        
        {/* Real-time Ticker Ribbon */}
        <div className="mt-4 md:mt-0 flex gap-4 overflow-x-auto max-w-full pb-1">
          {tickers.map(t => (
            <div key={t.symbol} className="bg-gray-50 dark:bg-deep-900 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-deep-700 flex flex-col justify-center text-xs">
              <span className="font-semibold text-gray-700 dark:text-gray-200">{t.symbol}</span>
              <div className="flex items-center gap-1.5 font-mono">
                <span className="text-gray-900 dark:text-white font-medium">${t.price.toFixed(2)}</span>
                <span className={`text-[10px] font-bold ${t.isUp ? 'text-green-500' : 'text-red-500'}`}>
                  {t.isUp ? '▲' : '▼'} {Math.abs(t.change).toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Control Panel / Inputs */}
        <div className="lg:col-span-1 bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none space-y-6 h-fit transition-colors">
          <h2 className="text-lg font-bold text-wealth-600 dark:text-wealth-400 flex items-center gap-1.5">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
            Builder Parameters
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5">Total Seed Capital ($)</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-400 font-medium">$</span>
                <input 
                  type="number"
                  className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-lg p-3 pl-8 text-gray-900 dark:text-white font-mono focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500 outline-none transition-colors"
                  value={capital}
                  onChange={(e) => setCapital(e.target.value)}
                  placeholder="e.g. 10000"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5">Risk & Income Appetite</label>
              <div className="grid grid-cols-3 gap-2">
                {["Conservative", "Balanced", "Aggressive"].map(profile => (
                  <button
                    key={profile}
                    type="button"
                    onClick={() => setRisk(profile)}
                    className={`p-2.5 rounded-lg border text-xs font-semibold tracking-wide transition-all ${
                      risk === profile
                        ? 'border-wealth-500 bg-wealth-50 dark:bg-wealth-900/30 text-wealth-700 dark:text-wealth-400'
                        : 'border-gray-200 dark:border-deep-700 hover:bg-gray-50 dark:hover:bg-deep-900 text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    {profile}
                    <span className="block text-[8px] font-normal text-gray-400 mt-1">
                      {profile === "Conservative" ? "Stable/Bonds" : profile === "Balanced" ? "Mixed/REITs" : "High Options/ETF"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleBuildPortfolio}
              disabled={loading}
              className="w-full bg-gradient-to-r from-wealth-600 to-wealth-500 hover:from-wealth-500 hover:to-wealth-400 text-white font-bold py-3.5 rounded-lg shadow-md hover:scale-[1.01] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4}></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Allocating Assets...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                  Generate AI Portfolio
                </>
              )}
            </button>
          </div>

          <hr className="border-gray-200 dark:border-deep-700" />

          {/* Quick Stats Summary Indicator */}
          <div className="space-y-3.5 bg-gray-50 dark:bg-deep-900/60 p-4 rounded-xl border border-gray-100 dark:border-deep-700/50">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Model Metrics</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block text-[10px] text-gray-400">Yield Weight</span>
                <span className="text-base font-bold text-wealth-600 dark:text-wealth-400 font-mono">{portfolio.expectedAnnualYield}%</span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">Est. Annual Revenue</span>
                <span className="text-base font-bold text-gray-900 dark:text-white font-mono">
                  ${Math.round(portfolio.allocatedCapital * (portfolio.expectedAnnualYield / 100))}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">Monthly Payout</span>
                <span className="text-base font-bold text-gray-900 dark:text-white font-mono">${portfolio.expectedMonthlyIncome.toFixed(2)}</span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">Position Count</span>
                <span className="text-base font-bold text-gray-900 dark:text-white font-mono">{portfolio.assets.length} Assets</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Dynamic Reports Block */}
        <div className="lg:col-span-2 space-y-6">
          {/* Portfolio Allocation list & Pie Chart */}
          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none grid grid-cols-1 md:grid-cols-2 gap-6 transition-colors">
            {/* Asset Table side */}
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2 gap-2">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-wealth-500 animate-pulse"></span>
                  Allocated Asset Mix
                </h2>
                <button
                  onClick={handleSavePortfolio}
                  className="bg-wealth-600 hover:bg-wealth-500 text-black font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs transition-colors shrink-0 shadow-md"
                >
                  <svg className="w-3.5 h-3.5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5h14v14H5z M3 0v4m0 4h8" /></svg>
                  {savedStatus ? "Saved! ✓" : "Save Portfolio"}
                </button>
              </div>
              <div className="space-y-3.5">
                {portfolio.assets.map((asset, idx) => (
                  <div key={asset.symbol} className="p-3 bg-gray-50 dark:bg-deep-900/80 rounded-lg border border-gray-150 dark:border-deep-700/60">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="inline-block bg-wealth-100 dark:bg-wealth-900/50 text-wealth-700 dark:text-wealth-400 text-xs font-mono font-bold px-1.5 py-0.5 rounded mr-2">
                          {asset.symbol}
                        </span>
                        <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{asset.name}</span>
                      </div>
                      <span className="text-xs font-bold text-wealth-600 dark:text-wealth-400 font-mono">{asset.allocation}%</span>
                    </div>

                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 leading-snug">{asset.description}</p>
                    
                    <div className="flex justify-between text-[10px] text-gray-400 dark:text-gray-500 mt-2 pt-1 border-t border-dashed border-gray-200 dark:border-deep-800">
                      <span>Type: <strong className="text-gray-600 dark:text-gray-300">{asset.type}</strong></span>
                      <span>Yield: <strong className="text-gray-600 dark:text-gray-300 font-mono">{asset.yield}%</strong></span>
                      <span>Cycle: <strong className="text-gray-600 dark:text-gray-300">{asset.payoutFrequency}</strong></span>
                      <span>Risk: <strong className={`${asset.riskRating === 'High' ? 'text-red-500' : asset.riskRating === 'Medium' ? 'text-yellow-500' : 'text-green-500'}`}>{asset.riskRating}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pie Chart / visual panel */}
            <div className="flex flex-col items-center justify-center border-l border-gray-100 dark:border-deep-700 pl-0 md:pl-6">
              <span className="text-xs text-gray-500 font-medium pb-2 uppercase tracking-wide">Target Weight Breakdown</span>
              <div className="w-full h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => `${value}%`}
                      contentStyle={{ backgroundColor: '#171717', border: 'none', borderRadius: '8px', color: '#e5e5e5' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[10px] mt-2">
                {portfolio.assets.map((asset, index) => (
                  <div key={asset.symbol} className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                    <span className="text-gray-600 dark:text-gray-300 font-mono font-semibold">{asset.symbol} ({asset.allocation}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Mindset Relief Assessment */}
          <div className="bg-wealth-50/50 dark:bg-wealth-950/10 p-5 rounded-xl border border-wealth-200 dark:border-wealth-700/30">
            <h3 className="text-sm font-bold text-wealth-700 dark:text-wealth-400 flex items-center gap-1.5 mb-1.5 uppercase tracking-wide">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              AI Risk Shield & Alleviation Report
            </h3>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed font-sans">{portfolio.riskAssessment}</p>
          </div>

          {/* Interactive Rebalance Tool board */}
          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none transition-colors">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5 mb-2">
              <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8M9 9h3H9V6v3z" /></svg>
              Adaptive Portfolio Rebalancer
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Enter your active current holding investments ($) in each asset position below. The engine calculates precise trades to perfectly realign with target weight parameters to avoid drift.
            </p>

            <div className="space-y-3">
              {portfolio.assets.map((asset, index) => {
                const currentHold = holdings[index] || "";
                return (
                  <div key={asset.symbol} className="grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-5 md:col-span-6 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                      <span className="font-bold text-xs text-gray-800 dark:text-gray-200">{asset.symbol}</span>
                      <span className="text-[10px] text-gray-400">({asset.allocation}% target)</span>
                    </div>

                    <div className="col-span-7 md:col-span-6 flex items-center gap-2">
                      <span className="text-xs text-gray-400">$</span>
                      <input
                        type="number"
                        className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-md p-1.5 text-xs text-gray-900 dark:text-white font-mono"
                        value={currentHold}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHoldings(prev => {
                            const clone = [...prev];
                            clone[index] = val;
                            return clone;
                          });
                        }}
                        placeholder="Current valuation..."
                      />
                    </div>
                  </div>
                );
              })}

              <div className="pt-4 flex justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setHoldings(portfolio.assets.map(() => "0"))}
                  className="px-4 py-2 text-xs border border-gray-300 dark:border-deep-700 text-gray-600 dark:text-gray-400 rounded hover:bg-gray-50 dark:hover:bg-deep-900 transition-colors"
                >
                  Clear Fields
                </button>
                <button
                  type="button"
                  onClick={handleCalculateRebalance}
                  className="bg-wealth-600 hover:bg-wealth-500 text-white font-bold px-5 py-2.5 rounded text-xs transition-all"
                >
                  Calculate Rebalancing Actions
                </button>
              </div>

              {/* Action output list */}
              {rebalanceResult && (
                <div className="mt-5 p-4 bg-gray-50 dark:bg-deep-900 rounded-xl border border-gray-200 dark:border-deep-750/30 space-y-3.5">
                  <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-deep-700 text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                    <span>Position Target Realignment Actions</span>
                    <span className="text-[10px] font-normal text-gray-500 capitalize">Formula: (Target % × Total) - Current</span>
                  </div>

                  <div className="space-y-2">
                    {rebalanceResult.map(c => (
                      <div key={c.symbol} className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 dark:text-white">{c.symbol}</span>
                          <span className="text-[10px] text-gray-500">Hold: ${c.currentValue} → Target: ${c.targetValue}</span>
                        </div>

                        <div className="flex items-center gap-2 font-mono">
                          {c.action === 'BUY' ? (
                            <span className="bg-green-150 dark:bg-green-900/40 text-green-700 dark:text-green-400 font-bold px-2 py-0.5 rounded text-[10px]">
                              🟢 BUY ${c.amount}
                            </span>
                          ) : c.action === 'SELL' ? (
                            <span className="bg-red-150 dark:bg-red-900/40 text-red-700 dark:text-red-400 font-bold px-2 py-0.5 rounded text-[10px]">
                              🔴 SELL ${c.amount}
                            </span>
                          ) : (
                            <span className="bg-gray-150 dark:bg-deep-700 text-gray-500 px-2 py-0.5 rounded text-[10px]">
                              ⚪ HOLD / BALANCED
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-[10px] text-gray-500/80 leading-normal pt-2 border-t border-dotted border-gray-200 dark:border-deep-800">
                    💡 <strong>Tip:</strong> {portfolio.rebalancingStrategy}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Performance Tracking Simulator */}
          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none transition-colors">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <svg className="w-5 h-5 text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                  Compound Performance Tracking Simulator
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Model how dividend compounding and regular contributions amplify passive income over time.
                </p>
              </div>

              {/* Parameters mini toggles */}
              <div className="flex gap-2 text-xs">
                <div>
                  <label className="block text-[10px] text-gray-400">Monthly Contribution</label>
                  <input
                    type="number"
                    className="w-20 bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded p-1 text-xs font-mono"
                    value={monthlyContribution}
                    onChange={(e) => setMonthlyContribution(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400">Years</label>
                  <select
                    className="w-16 bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded p-1 text-xs"
                    value={compoundYears}
                    onChange={(e) => setCompoundYears(parseInt(e.target.value) || 10)}
                  >
                    <option value={5}>5 Yrs</option>
                    <option value={10}>10 Yrs</option>
                    <option value={15}>15 Yrs</option>
                    <option value={20}>20 Yrs</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="w-full h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={projectionData}
                  margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorCapital" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="colorTotalDividends" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" opacity={0.2} />
                  <XAxis dataKey="year" stroke="#888888" tickLine={false} fontSize={11} />
                  <YAxis stroke="#888888" tickLine={false} fontSize={11} tickFormatter={(v) => `$${v}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#171717', border: '1px solid #333', borderRadius: '8px', color: '#e5e5e5' }}
                    itemStyle={{ color: '#e5e5e5' }}
                  />
                  <Area type="monotone" dataKey="capital" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorCapital)" name="Total Portfolio Value" />
                  <Area type="monotone" dataKey="totalDividends" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorTotalDividends)" name="Cumulative Dividends" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Note legend */}
            <div className="mt-2.5 flex justify-center gap-4 text-[10px] text-gray-500 text-center">
              <span>● Green Area: Total value under execution with reinvestments and monthly seed inflows.</span>
              <span>● Purple Area: Total passive yields harvested.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioManager;
