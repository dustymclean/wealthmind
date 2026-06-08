import React, { useState, useEffect } from 'react';
import { DetailedPlan, IncomeIdea } from '../types';
import { createDeepThoughtPlan } from '../services/gemini';
import { db, auth, handleFirestoreError, OperationType } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';

interface Props {
  idea: IncomeIdea;
  onBack: () => void;
}

const DeepThinker: React.FC<Props> = ({ idea, onBack }) => {
  const [plan, setPlan] = useState<DetailedPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [savedStatus, setSavedStatus] = useState(false);

  const handleSavePlan = async () => {
    if (!plan) return;
    try {
      const user = auth.currentUser;
      if (user) {
        const path = `users/${user.uid}/saved_plans/${idea.id}`;
        await setDoc(doc(db, `users/${user.uid}/saved_plans`, idea.id), {
          ideaId: idea.id,
          title: idea.title,
          executiveSummary: plan.executiveSummary,
          stepByStep: plan.stepByStep,
          resourceList: plan.resourceList,
          riskMitigation: plan.riskMitigation,
          scalabilityStrategy: plan.scalabilityStrategy,
          userId: user.uid,
          createdAt: new Date().toISOString()
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, path));
      }

      // Sync local storage fallback
      const cached = JSON.parse(localStorage.getItem('saved_plans') || '[]');
      if (!cached.some((x: any) => x.title === idea.title)) {
        cached.push({
          ideaId: idea.id,
          title: idea.title,
          executiveSummary: plan.executiveSummary,
          stepByStep: plan.stepByStep,
          resourceList: plan.resourceList,
          riskMitigation: plan.riskMitigation,
          scalabilityStrategy: plan.scalabilityStrategy,
        });
        localStorage.setItem('saved_plans', JSON.stringify(cached));
      }

      setSavedStatus(true);
      setTimeout(() => setSavedStatus(false), 3000);
    } catch (err) {
      console.error(err);
      // Fallback
      const cached = JSON.parse(localStorage.getItem('saved_plans') || '[]');
      if (!cached.some((x: any) => x.title === idea.title)) {
        cached.push({
          ideaId: idea.id,
          title: idea.title,
          executiveSummary: plan.executiveSummary,
          stepByStep: plan.stepByStep,
          resourceList: plan.resourceList,
          riskMitigation: plan.riskMitigation,
          scalabilityStrategy: plan.scalabilityStrategy,
        });
        localStorage.setItem('saved_plans', JSON.stringify(cached));
      }
      setSavedStatus(true);
      setTimeout(() => setSavedStatus(false), 3000);
    }
  };

  useEffect(() => {
    let isMounted = true;
    
    const generate = async () => {
      try {
        const context = `
          Description: ${idea.description}
          Investment: ${idea.initialInvestment}
          Income Potential: ${idea.estimatedMonthlyIncome}
          Tags: ${idea.tags.join(', ')}
        `;
        const result = await createDeepThoughtPlan(idea.title, context);
        if (isMounted) setPlan(result);
      } catch (error) {
        console.error(error);
        // Retry logic could go here
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    generate();

    // Simulate "Thinking" process visualization
    const interval = setInterval(() => {
      setThinkingStep(prev => (prev + 1) % 4);
    }, 1500);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [idea]);

  const thinkingMessages = [
    "Analyzing market vectors...",
    "Calculating risk probabilities...",
    "Synthesizing scalability models...",
    "Constructing execution blueprint..."
  ];

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8">
        <div className="relative w-24 h-24 mb-8">
          <div className="absolute inset-0 border-4 border-gray-200 dark:border-deep-700 rounded-full"></div>
          <div className="absolute inset-0 border-t-4 border-wealth-500 rounded-full animate-spin"></div>
          <div className="absolute inset-4 bg-white dark:bg-deep-800 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.3)]">
            <svg className="w-8 h-8 text-wealth-600 dark:text-wealth-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Engaging Deep Thought</h3>
        <p className="text-wealth-600 dark:text-wealth-400 font-mono text-lg min-h-[2rem]">{thinkingMessages[thinkingStep]}</p>
        <p className="text-gray-500 mt-4 max-w-md">Using Gemini 3.0 Pro Reasoning Engine to allocate thinking budget for a robust strategy.</p>
      </div>
    );
  }

  if (!plan) return <div className="p-8 text-red-500">Failed to generate plan. Please try again later.</div>;

  return (
    <div className="h-full flex flex-col" id="printable-plan">
      <div className="flex items-center justify-between mb-6 no-print">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack} 
            className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white flex items-center gap-1 transition-colors px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-deep-800"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Strategic Blueprint</h1>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSavePlan}
            className="bg-wealth-600 hover:bg-wealth-500 text-black font-bold px-4 py-2 rounded-lg flex items-center gap-2 shadow-md hover:scale-[1.01] transition-all"
          >
            <svg className="w-4 h-4 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5h14v14H5z M3 0v4m0 4h8" /></svg>
            {savedStatus ? "Blueprint Saved! ✓" : "Save Plan to Memory"}
          </button>
          
          <button 
            onClick={handlePrint}
            className="bg-gray-100 dark:bg-deep-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-deep-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors border border-gray-200 dark:border-deep-700 animate-pulse"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
            Save as PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-y-auto pr-2 pb-6">
        {/* Executive Summary */}
        <div className="lg:col-span-3 bg-gradient-to-br from-gray-50 to-white dark:from-deep-800 dark:to-deep-900 p-6 rounded-xl border border-gray-200 dark:border-wealth-900/50 shadow-sm dark:shadow-none">
          <h3 className="text-lg font-semibold text-wealth-600 dark:text-wealth-300 mb-2">Executive Summary</h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{plan.executiveSummary}</p>
        </div>

        {/* Step by Step */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="bg-wealth-100 dark:bg-wealth-900 text-wealth-700 dark:text-wealth-400 w-6 h-6 rounded flex items-center justify-center text-xs border border-transparent">1</span>
              Execution Roadmap
            </h3>
            <div className="space-y-4">
              {plan.stepByStep.map((step, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex-shrink-0 mt-1">
                     <div className="w-2 h-2 rounded-full bg-wealth-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]"></div>
                     <div className="h-full w-px bg-gray-200 dark:bg-deep-700 mx-auto mt-1"></div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 pb-4">{step}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none">
             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Scalability & Automation</h3>
             <p className="text-gray-600 dark:text-gray-400 italic border-l-2 border-wealth-500 pl-4">{plan.scalabilityStrategy}</p>
          </div>
        </div>

        {/* Side Panel Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Required Resources</h3>
            <ul className="space-y-2">
              {plan.resourceList.map((res, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <svg className="w-4 h-4 text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  {res}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-red-100 dark:border-red-900/30 shadow-sm dark:shadow-none">
            <h3 className="text-lg font-semibold text-red-500 dark:text-red-400 mb-2">Risk Assessment</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{plan.riskMitigation}</p>
          </div>

          <div className="bg-wealth-50 dark:bg-wealth-900/20 p-6 rounded-xl border border-wealth-200 dark:border-wealth-500/20 text-center shadow-sm dark:shadow-none">
            <p className="text-sm text-wealth-800 dark:text-wealth-200 mb-2">Ready to start?</p>
            <button className="w-full bg-wealth-600 hover:bg-wealth-700 dark:bg-gray-200 dark:text-deep-900 dark:hover:bg-white text-white font-bold py-2 rounded transition-colors">
              Commit to Action
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeepThinker;