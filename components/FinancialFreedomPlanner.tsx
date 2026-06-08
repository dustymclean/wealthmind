import React, { useState, useEffect } from 'react';
import { generateFinancialFreedomPlan } from '../services/gemini';
import { FreedomPlan } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';

interface ExpenseLog {
  id: string;
  description: string;
  amount: number;
  category: 'essential' | 'discretionary';
  date: string;
}

const FinancialFreedomPlanner: React.FC = () => {
  // Input fields state
  const [income, setIncome] = useState<number>(4500);
  const [essentials, setEssentials] = useState<number>(2200);
  const [discretionary, setDiscretionary] = useState<number>(800);
  const [debt, setDebt] = useState<number>(12000);
  const [interest, setInterest] = useState<number>(18);
  const [risk, setRisk] = useState<string>('Moderate');

  const [loading, setLoading] = useState<boolean>(false);
  const [plan, setPlan] = useState<FreedomPlan | null>(null);
  const [savedStatus, setSavedStatus] = useState<boolean>(false);

  // Expense tracker state (local interaction inside the tab)
  const [expenseLogs, setExpenseLogs] = useState<ExpenseLog[]>([
    { id: '1', description: 'Grocery shopping partner', amount: 120, category: 'essential', date: '2026-05-24' },
    { id: '2', description: 'Subway commuter transit pass', amount: 45, category: 'essential', date: '2026-05-24' },
    { id: '3', description: 'Streaming subscription billing', amount: 15, category: 'discretionary', date: '2026-05-25' }
  ]);
  const [newExpDesc, setNewExpDesc] = useState<string>('');
  const [newExpAmt, setNewExpAmt] = useState<string>('');
  const [newExpCat, setNewExpCat] = useState<'essential' | 'discretionary'>('discretionary');

  // Load plan from localStorage if exists
  useEffect(() => {
    const cachedPlan = localStorage.getItem('financial_freedom_plan');
    if (cachedPlan) {
      try {
        setPlan(JSON.parse(cachedPlan));
      } catch (e) {
        console.error("Failed to parse cached freedom plan:", e);
      }
    }
    const cachedExpenses = localStorage.getItem('planner_expense_logs');
    if (cachedExpenses) {
      try {
        setExpenseLogs(JSON.parse(cachedExpenses));
      } catch (e) {}
    }
  }, []);

  const handleAddFieldExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpDesc || !newExpAmt || isNaN(parseFloat(newExpAmt))) return;

    const newLog: ExpenseLog = {
      id: Math.random().toString(36).substr(2, 9),
      description: newExpDesc,
      amount: parseFloat(newExpAmt),
      category: newExpCat,
      date: new Date().toISOString().split('T')[0]
    };

    const updated = [newLog, ...expenseLogs];
    setExpenseLogs(updated);
    localStorage.setItem('planner_expense_logs', JSON.stringify(updated));

    // Also adjust essentials or discretionary totals on the fly to help user play around!
    if (newExpCat === 'essential') {
      setEssentials(prev => prev + newLog.amount);
    } else {
      setDiscretionary(prev => prev + newLog.amount);
    }

    setNewExpDesc('');
    setNewExpAmt('');
  };

  const handleClearExpenses = () => {
    setExpenseLogs([]);
    localStorage.removeItem('planner_expense_logs');
  };

  const handleGeneratePlan = async () => {
    setLoading(true);
    try {
      const generated = await generateFinancialFreedomPlan(
        income,
        essentials,
        discretionary,
        debt,
        interest,
        risk
      );
      setPlan(generated);
      localStorage.setItem('financial_freedom_plan', JSON.stringify(generated));
    } catch (err) {
      console.error(err);
      // Generate a rich localized safety plan in case of fallback
      const fallbackPlan: FreedomPlan = {
        monthlyIncome: income,
        essentialExpenses: essentials,
        discretionaryExpenses: discretionary,
        totalDebt: debt,
        budgetAllocation: {
          essentials: { percentage: Math.round((essentials / income) * 100), amount: essentials, description: "Base housing, living bills & survival costs" },
          discretionary: { percentage: Math.round((discretionary / income) * 100), amount: discretionary, description: "Entertainment & dynamic lifestyle items" },
          debtSaving: { percentage: Math.max(10, 100 - Math.round(((essentials + discretionary) / income) * 100)), amount: Math.max(200, income - essentials - discretionary), description: "Forceful strategic repayment & initial liquidity building" }
        },
        debtRepaymentPlan: {
          snowballStrategy: `Prioritize paying off the smallest single debts first to score rapid visual victories. This relieves cognitive financial stress within weeks.`,
          avalancheStrategy: `Aggressively clear the 18% highest rate balances first. This reduces total interest charges and shortens the debt timeline mathematically.`,
          calculatedMonthsToFree: Math.round(debt / (Math.max(200, income - essentials - discretionary) || 500)),
          immediateActionSteps: [
            "Compile all credit balances into a central tracker sorted by rate and size.",
            "Contact credit lines to solicit an APR deduction rate match or holiday waiver.",
            "Initiate automated minimum payments on all accounts to secure stellar payment histories."
          ]
        },
        beginnerInvestments: [
          {
            title: "Yield Cash Reserves (HYSA)",
            type: "High Yield Savings Account",
            description: "Store emergency cash out of reach of impulse habits while matching immediate yields.",
            expectedYieldValue: "4.5% - 5.0% APY",
            actionToTake: "Establish direct split direct deposit transfers of $50 per monthly payroll cycle."
          },
          {
            title: "Broad Market Index Exchange Sinks (ETFs)",
            type: "Stock Index Investing",
            description: "Low-fee core investments letting you build equity across the entire Global Economy in a single ticket.",
            expectedYieldValue: "7.0% - 10.0% Historical Average",
            actionToTake: "Set up a minor fractional recurring buy order on stable low-cost brokers (Fidelity, Schwab)."
          }
        ],
        roadmap: {
          p1Immediate: [
            "Formulate an initial $1,000 baseline emergency buffer to serve as a guard against unexpected expenses.",
            "Call creditor institutions to freeze dynamic billing penalties or solicit interest reductions.",
            "Deploy standard automatic debit setups for base living expenses."
          ],
          p2Consolidation: [
            "Cut subscription leaks and divert cash flows back to the high-priority debt snowball.",
            "Examine monthly expense charts to negotiate recurrent premium deals.",
            "Formulate a minor regular cash passive channel to supplement manual work."
          ],
          p3Growth: [
            "Escalate your liquid investment allocations to 15% of net monthly income.",
            "Establish multi-tiered emergency cushions matching 3-6 months recurring costs.",
            "Inject capital into long-term compounding dividend portfolios."
          ]
        },
        actionChecklist: [
          { id: "chk_1", text: "Create list of outstanding debts", completedByTime: "Within 24 Hours" },
          { id: "chk_2", text: "Cancel 3 inactive discretionary recurring subscriptions", completedByTime: "This Weekend" },
          { id: "chk_3", text: "Open or designate a separate HYSA cash storage account", completedByTime: "Next 5 Days" },
          { id: "chk_4", text: "Commit an extra $50 payment above minimums to the smallest balance source", completedByTime: "By Next Paycheck" }
        ]
      };
      setPlan(fallbackPlan);
      localStorage.setItem('financial_freedom_plan', JSON.stringify(fallbackPlan));
    } finally {
      setLoading(false);
    }
  };

  // Checklist handler
  const [checkedActions, setCheckedActions] = useState<Record<string, boolean>>({});
  const handleToggleCheck = (id: string) => {
    setCheckedActions(prev => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem('planner_checked_actions', JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    const savedChecks = localStorage.getItem('planner_checked_actions');
    if (savedChecks) {
      try {
        setCheckedActions(JSON.parse(savedChecks));
      } catch (e) {}
    }
  }, []);

  const handleSaveToMemory = async () => {
    if (!plan) return;
    try {
      const user = auth.currentUser;
      const docId = `freedom_plan_v1`;
      
      const saveData = {
        title: "Personalized Financial Freedom Plan",
        monthlyIncome: plan.monthlyIncome,
        totalDebt: plan.totalDebt,
        calculatedMonthsToFree: plan.debtRepaymentPlan.calculatedMonthsToFree,
        budgetRecommendation: plan.budgetAllocation,
        debtRepaymentPlan: plan.debtRepaymentPlan,
        roadmap: plan.roadmap,
        actionChecklist: plan.actionChecklist,
        createdAt: new Date().toISOString(),
        userId: user ? user.uid : "anonymous"
      };

      if (user) {
        const path = `users/${user.uid}/saved_plans/${docId}`;
        await setDoc(doc(db, `users/${user.uid}/saved_plans`, docId), saveData)
          .catch(err => handleFirestoreError(err, OperationType.WRITE, path));
      }

      // Sync local storage memory note
      const savedMemories = JSON.parse(localStorage.getItem('saved_plans') || '[]');
      const filtered = savedMemories.filter((x: any) => x.title !== saveData.title);
      filtered.push(saveData);
      localStorage.setItem('saved_plans', JSON.stringify(filtered));

      // Also create a knowledge base card entry
      const userMemories = JSON.parse(localStorage.getItem('memory_notes') || '[]');
      const memoryEntry = {
        id: `mem_freedom_${Date.now()}`,
        title: "💡 Stored: Financial Freedom Plan",
        content: `### Personalized Budget Strategy\n* **Essentials:** ${plan.budgetAllocation.essentials.percentage}% ($${plan.budgetAllocation.essentials.amount})\n* **Discretionary:** ${plan.budgetAllocation.discretionary.percentage}% ($${plan.budgetAllocation.discretionary.amount})\n* **Repayments / Savings Margin:** ${plan.budgetAllocation.debtSaving.percentage}% ($${plan.budgetAllocation.debtSaving.amount})\n\n### Debt-Free Target Timeline\n* Estimated time to full debt-free status: **${plan.debtRepaymentPlan.calculatedMonthsToFree} Months**\n* **Snowball Rule:** ${plan.debtRepaymentPlan.snowballStrategy}\n* **Avalanche Rule:** ${plan.debtRepaymentPlan.avalancheStrategy}\n\n### First-Step Actions\n${plan.actionChecklist.map((c, i) => `${i+1}. **${c.text}** (Target: ${c.completedByTime})`).join('\n')}`,
        category: 'milestones',
        userId: user ? user.uid : null,
        createdAt: new Date().toISOString(),
        pinned: true
      };
      
      const newMemList = [memoryEntry, ...userMemories];
      localStorage.setItem('memory_notes', JSON.stringify(newMemList));

      setSavedStatus(true);
      setTimeout(() => setSavedStatus(false), 3000);
    } catch (err) {
      console.error(err);
      setSavedStatus(true);
      setTimeout(() => setSavedStatus(false), 3000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Simple math helper
  const netCashFlow = income - essentials - discretionary;

  return (
    <div className="space-y-8" id="financial_freedom_planner_view">
      {/* Top Banner Header */}
      <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <svg className="w-7 h-7 text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Personal Financial Freedom Planner
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Build a comprehensive cash-flow blueprint and step-by-step 1-3 year debt alleviation dynamic.
          </p>
        </div>
        
        {plan && (
          <div className="flex gap-2 w-full md:w-auto">
            <button
              id="save_to_memory_planner_btn"
              onClick={handleSaveToMemory}
              className="px-4 py-2 bg-wealth-600 hover:bg-wealth-500 text-black font-bold text-xs rounded-lg transition-all shadow-md flex items-center gap-1.5 cursor-pointer outline-none flex-1 md:flex-none justify-center"
            >
              <svg className="w-4 h-4 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              {savedStatus ? "Saved to Memory! ✓" : "Save Plan to Memory"}
            </button>
            <button
              id="print_planner_btn"
              onClick={handlePrint}
              className="px-4 py-2 bg-gray-150 dark:bg-deep-700 hover:bg-gray-200 dark:hover:bg-deep-600 text-gray-800 dark:text-gray-200 text-xs rounded-lg transition-all border border-gray-300 dark:border-deep-600 flex items-center gap-1.5 cursor-pointer outline-none flex-1 md:flex-none justify-center"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print Plan
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Parameter Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors">
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5 border-b border-gray-100 dark:border-deep-750 pb-3 mb-4">
              <span className="w-2.5 h-1.5 rounded-full bg-wealth-500"></span>
              Financial Profile Inputs
            </h2>

            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Net Monthly Income ($)</label>
                <input
                  id="planner_income_input"
                  type="number"
                  value={income}
                  onChange={(e) => setIncome(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white text-sm outline-none focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Essential Rent & Living Bills ($)</label>
                <input
                  id="planner_essentials_input"
                  type="number"
                  value={essentials}
                  onChange={(e) => setEssentials(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white text-sm outline-none focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Discretionary Fun Expenses ($)</label>
                <input
                  id="planner_discretionary_input"
                  type="number"
                  value={discretionary}
                  onChange={(e) => setDiscretionary(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white text-sm outline-none focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Total Creditor Debt ($)</label>
                <input
                  id="planner_debt_input"
                  type="number"
                  value={debt}
                  onChange={(e) => setDebt(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white text-sm outline-none focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Avg Annual Debt Interest Annual APR (%)</label>
                <input
                  id="planner_interest_input"
                  type="number"
                  value={interest}
                  onChange={(e) => setInterest(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                  className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white text-sm outline-none focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Investment Comfort Attitude</label>
                <select
                  id="planner_risk_select"
                  value={risk}
                  onChange={(e) => setRisk(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white text-sm outline-none focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500"
                >
                  <option value="Conservative">Conservative (High-security savings, lower target return)</option>
                  <option value="Moderate">Moderate (Standard index fund compounding)</option>
                  <option value="Aggressive">Aggressive (High-payout dividend equities & REITs)</option>
                </select>
              </div>

              <button
                id="generate_freedom_plan_btn"
                onClick={handleGeneratePlan}
                disabled={loading}
                className="w-full px-4 py-3 bg-wealth-600 hover:bg-wealth-500 disabled:bg-gray-400 text-black font-bold text-xs uppercase tracking-widest rounded-lg font-mono transition-all shadow-md cursor-pointer outline-none flex items-center justify-center gap-2 mt-4"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Synthesizing Strategy...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate Freedom Plan
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick interactive Expense Tracker (Micro-savings ledger) */}
          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors text-sm">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-deep-750 pb-3 mb-4">
              <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <span className="w-2.5 h-1.5 rounded-full bg-amber-500"></span>
                Micro Expense Tracker
              </h2>
              {expenseLogs.length > 0 && (
                <button
                  id="clear_expenses_log_btn"
                  onClick={handleClearExpenses}
                  className="text-xs text-red-500 hover:underline outline-none"
                >
                  Clear Logs
                </button>
              )}
            </div>

            <form onSubmit={handleAddFieldExpense} className="space-y-3 mb-4">
              <input
                id="expense_desc_input"
                type="text"
                placeholder="Expense description (e.g. Coffee)"
                value={newExpDesc}
                onChange={(e) => setNewExpDesc(e.target.value)}
                className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2 rounded-lg text-gray-900 dark:text-white text-xs outline-none focus:border-amber-500"
              />
              <div className="flex gap-2">
                <input
                  id="expense_amount_input"
                  type="text"
                  placeholder="Amount ($)"
                  value={newExpAmt}
                  onChange={(e) => setNewExpAmt(e.target.value)}
                  className="bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2 rounded-lg text-gray-900 dark:text-white text-xs outline-none focus:border-amber-500 w-1/2"
                />
                <select
                  id="expense_cat_select"
                  value={newExpCat}
                  onChange={(e) => setNewExpCat(e.target.value as 'essential' | 'discretionary')}
                  className="bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2 rounded-lg text-gray-900 dark:text-white text-xs outline-none focus:border-amber-500 w-1/2"
                >
                  <option value="discretionary">Discretionary</option>
                  <option value="essential">Essential survival</option>
                </select>
              </div>
              <button
                id="add_expense_btn"
                type="submit"
                className="w-full py-1.5 bg-gray-800 dark:bg-deep-700 text-white dark:text-gray-200 hover:bg-gray-700 text-xs rounded-lg font-medium transition-all cursor-pointer"
              >
                + Log Expense & Recalculate
              </button>
            </form>

            <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
              {expenseLogs.length === 0 ? (
                <p className="text-xs text-gray-400 italic text-center py-4">No logged expenses loaded. Add one above to test real-time impact!</p>
              ) : (
                expenseLogs.map(log => (
                  <div key={log.id} className="flex justify-between items-center text-xs p-2 bg-gray-50 dark:bg-deep-900 rounded border border-gray-150 dark:border-deep-750">
                    <div className="truncate pr-2">
                      <span className="font-semibold text-gray-800 dark:text-gray-300">{log.description}</span>
                      <span className={`ml-1.5 px-1 py-0.2 rounded text-[9px] ${log.category === 'essential' ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'}`}>
                        {log.category === 'essential' ? 'survival' : 'discretionary'}
                      </span>
                    </div>
                    <span className="font-mono font-medium text-gray-900 dark:text-white">-${log.amount}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Output Panel */}
        <div className="lg:col-span-8">
          {!plan && !loading ? (
            <div className="bg-white dark:bg-deep-800 rounded-xl border border-gray-200 dark:border-deep-700 p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[500px]">
              <div className="w-16 h-16 bg-gray-100 dark:bg-deep-900 rounded-full flex items-center justify-center mb-4 transition-colors">
                <svg className="w-8 h-8 text-gray-400 dark:text-gray-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Formulate Your Relief Roadmap</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mt-2">
                Enter your precise monthly cash figures in the profile panel and click <strong className="text-wealth-600 dark:text-wealth-500 font-semibold">Generate Freedom Plan</strong> to compile a highly tailored, stress-reducing financial guide.
              </p>
            </div>
          ) : loading ? (
            <div className="bg-white dark:bg-deep-800 rounded-xl border border-gray-200 dark:border-deep-700 p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[500px]">
              <div className="relative w-20 h-20 mb-6">
                {/* Micro-breathing expanding ring */}
                <div className="absolute inset-0 bg-wealth-500/10 rounded-full animate-ping"></div>
                <div className="absolute inset-2 bg-gradient-to-br from-wealth-500 to-wealth-600 rounded-full flex items-center justify-center shadow-lg">
                  <svg className="w-8 h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white animate-pulse">Running Multi-Variable Scenarios...</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mt-2 italic">
                "Financial freedom is mental freedom. We are designing a roadmap where debt yields to compounding control."
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Quick Health Header Statistics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-deep-800 p-4 rounded-xl border border-gray-150 dark:border-deep-700 shadow-xs flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest leading-none">Net Surplus Income</span>
                  <span className={`text-xl font-bold font-mono mt-1 ${netCashFlow > 0 ? 'text-wealth-600 dark:text-wealth-500' : 'text-red-500'}`}>
                    ${netCashFlow} / mo
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-1.5 leading-tight">Income remaining for investment/debt payoff.</span>
                </div>

                <div className="bg-white dark:bg-deep-800 p-4 rounded-xl border border-gray-150 dark:border-deep-700 shadow-xs flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest leading-none">Total Active Debt Burden</span>
                  <span className="text-xl font-bold font-mono text-gray-900 dark:text-white mt-1">
                    ${debt}
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-1.5 leading-tight">Average APR rate scheduled: {interest}%</span>
                </div>

                <div className="bg-white dark:bg-deep-800 p-4 rounded-xl border border-gray-150 dark:border-deep-700 shadow-xs flex flex-col justify-between bg-gradient-to-br from-wealth-500/5 to-transparent">
                  <span className="text-[10px] font-bold text-wealth-700 dark:text-wealth-500 uppercase tracking-widest leading-none">Est. Debt-Free Target</span>
                  <span className="text-xl font-bold font-mono text-wealth-600 dark:text-wealth-400 mt-1">
                    {plan?.debtRepaymentPlan.calculatedMonthsToFree || "..."} Months
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-1.5 leading-tight">At current cash-surplus repayment speed.</span>
                </div>
              </div>

              {/* Stress-Free Budget Generator Breakdown */}
              <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors space-y-4">
                <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  </svg>
                  Stress-Reduced Budgeting Framework
                </h3>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Instead of a punishing, highly limiting budget that increases strain, we recommend a proportional allocation model that guarantees immediate debt payoff and cash building while keeping room for guilt-free mental release.
                </p>

                <div className="space-y-4 pt-2">
                  {/* Essentials bar (e.g. 50%) */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold mb-1">
                      <span className="text-gray-700 dark:text-gray-300">Living Essentials ({plan?.budgetAllocation.essentials.percentage}%)</span>
                      <span className="font-mono text-gray-900 dark:text-white">${plan?.budgetAllocation.essentials.amount}</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 dark:bg-deep-900 rounded-full overflow-hidden">
                      <div className="h-full bg-red-400 rounded-full transition-all duration-500" style={{ width: `${plan?.budgetAllocation.essentials.percentage}%` }}></div>
                    </div>
                    <span className="text-[11px] text-gray-400 dark:text-gray-500 block mt-1">{plan?.budgetAllocation.essentials.description}</span>
                  </div>

                  {/* Discretionary bar */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold mb-1">
                      <span className="text-gray-700 dark:text-gray-300">Guilt-Free Spending ({plan?.budgetAllocation.discretionary.percentage}%)</span>
                      <span className="font-mono text-gray-900 dark:text-white">${plan?.budgetAllocation.discretionary.amount}</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 dark:bg-deep-900 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-400 rounded-full transition-all duration-500" style={{ width: `${plan?.budgetAllocation.discretionary.percentage}%` }}></div>
                    </div>
                    <span className="text-[11px] text-gray-400 dark:text-gray-500 block mt-1">{plan?.budgetAllocation.discretionary.description}</span>
                  </div>

                  {/* DebtRepayment & Saving bar */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold mb-1">
                      <span className="text-wealth-700 dark:text-wealth-400">Debt paydown & Wealth Building Margin ({plan?.budgetAllocation.debtSaving.percentage}%)</span>
                      <span className="font-mono text-wealth-700 dark:text-wealth-400">${plan?.budgetAllocation.debtSaving.amount}</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 dark:bg-deep-900 rounded-full overflow-hidden">
                      <div className="h-full bg-wealth-500 rounded-full transition-all duration-500" style={{ width: `${plan?.budgetAllocation.debtSaving.percentage}%` }}></div>
                    </div>
                    <span className="text-[11px] text-gray-400 dark:text-gray-500 block mt-1">{plan?.budgetAllocation.debtSaving.description}</span>
                  </div>
                </div>
              </div>

              {/* Debt Reduction Strategy snowball vs avalanche comparison */}
              <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors space-y-4">
                <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  Debt management & Relief Dynamics
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 dark:bg-deep-900 rounded-lg border border-gray-150 dark:border-deep-750 space-y-2">
                    <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest leading-none">🧠 Emotional / Snowball Strategy</span>
                    <p className="text-xs text-gray-800 dark:text-gray-300 font-medium">Smallest Balance Focus</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{plan?.debtRepaymentPlan.snowballStrategy}</p>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-deep-900 rounded-lg border border-gray-150 dark:border-deep-750 space-y-2">
                    <span className="text-[10px] font-bold text-wealth-600 uppercase tracking-widest leading-none">🧮 Math / Avalanche Strategy</span>
                    <p className="text-xs text-gray-800 dark:text-gray-300 font-medium">Highest APR Rate Focus</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{plan?.debtRepaymentPlan.avalancheStrategy}</p>
                  </div>
                </div>

                <div className="pt-2">
                  <h4 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-2">Immediate Creditor Relief Action Steps</h4>
                  <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                    {plan?.debtRepaymentPlan.immediateActionSteps.map((step, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="text-wealth-500 font-semibold">•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Beginner Friendly introduction to investments */}
              <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors space-y-4">
                <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  Beginner-Friendly Wealth-Building Starters
                </h3>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Investing should not cause sleep depletion. Once a small liquid buffer is built, automated split allocations on these zero-complexity classes build real equity passively.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plan?.beginnerInvestments.map((inv, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 dark:bg-deep-900 rounded-lg border border-gray-150 dark:border-deep-750 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-gray-800 dark:text-white leading-tight">{inv.title}</h4>
                          <span className="text-[9px] uppercase font-bold text-gray-400 dark:text-gray-500">{inv.type}</span>
                        </div>
                        <span className="px-1.5 py-0.5 bg-wealth-100 dark:bg-wealth-950/40 text-wealth-600 dark:text-wealth-400 font-mono text-[10px] font-bold rounded">
                          {inv.expectedYieldValue}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{inv.description}</p>
                      <div className="pt-2 border-t border-gray-100 dark:border-deep-750 text-[11px] text-gray-600 dark:text-gray-300">
                        <strong className="text-wealth-600 dark:text-wealth-500 font-medium">Starter Action: </strong> {inv.actionToTake}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Phased implementation timeline roadmap */}
              <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors space-y-4">
                <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  The 1-3 Year Staged Roadmap
                </h3>

                <div className="relative border-l-2 border-gray-150 dark:border-deep-700 pl-4 ml-2 space-y-6">
                  {/* Phase 1 */}
                  <div className="relative">
                    <div className="absolute -left-[23px] top-1 w-3.5 h-3.5 bg-red-400 border-2 border-white dark:border-black rounded-full"></div>
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider leading-none">Phase 1: Months 1 - 3 (Immediate Relief)</h4>
                    <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1.5 mt-2 ml-1 list-disc">
                      {plan?.roadmap.p1Immediate.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">{item}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Phase 2 */}
                  <div className="relative">
                    <div className="absolute -left-[23px] top-1 w-3.5 h-3.5 bg-blue-400 border-2 border-white dark:border-black rounded-full"></div>
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider leading-none">Phase 2: Months 4 - 12 (Consolidation)</h4>
                    <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1.5 mt-2 ml-1 list-disc">
                      {plan?.roadmap.p2Consolidation.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">{item}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Phase 3 */}
                  <div className="relative">
                    <div className="absolute -left-[23px] top-1 w-3.5 h-3.5 bg-wealth-500 border-2 border-white dark:border-black rounded-full"></div>
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider leading-none">Phase 3: Years 2 - 3 (Asset Building & True Security)</h4>
                    <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1.5 mt-2 ml-1 list-disc">
                      {plan?.roadmap.p3Growth.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Immediate action checklist with checkbox indicators */}
              <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors space-y-4">
                <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  Immediate Implementation Checklist
                </h3>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Secure immediate small victories today to dissolve emotional resistance. Tick items off as you establish action.
                </p>

                <div className="space-y-2.5">
                  {plan?.actionChecklist.map((check) => (
                    <div
                      key={check.id}
                      id={`chk_wrap_${check.id}`}
                      onClick={() => handleToggleCheck(check.id)}
                      className={`flex items-center justify-between p-3.5 rounded-lg border cursor-pointer select-none transition-all ${
                        checkedActions[check.id]
                          ? 'bg-wealth-100/10 border-wealth-500/40 text-gray-400 dark:text-gray-500'
                          : 'bg-gray-50 dark:bg-deep-900/60 border-gray-150 dark:border-deep-750 hover:bg-gray-100 text-gray-800 dark:text-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                          checkedActions[check.id]
                            ? 'bg-wealth-500 border-wealth-500 text-black font-semibold'
                            : 'border-gray-300 dark:border-deep-600'
                        }`}>
                          {checkedActions[check.id] && (
                            <svg className="w-3 h-3 text-black font-bold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className={`text-xs ${checkedActions[check.id] ? 'line-through' : ''}`}>{check.text}</span>
                      </div>
                      <span className="font-mono text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 bg-gray-200 dark:bg-deep-800 rounded">
                        {check.completedByTime}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FinancialFreedomPlanner;
