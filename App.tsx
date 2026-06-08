import React, { useState, useEffect } from 'react';
import { ViewState, IncomeIdea } from './types';
import IdeaGenerator from './components/IdeaGenerator';
import DeepThinker from './components/DeepThinker';
import MindsetCoach from './components/MindsetCoach';
import FinancialVisualizer from './components/FinancialVisualizer';
import PortfolioManager from './components/PortfolioManager';
import ContentMonetizer from './components/ContentMonetizer';
import AuthWidget from './components/AuthWidget';
import KnowledgeMemoryBase from './components/KnowledgeMemoryBase';
import FinancialFreedomPlanner from './components/FinancialFreedomPlanner';
import FastPassiveStreams from './components/FastPassiveStreams';
import NicheSitePlanner from './components/NicheSitePlanner';
import SkillProductizer from './components/SkillProductizer';
import MicroSaaSArchitect from './components/MicroSaaSArchitect';

export interface GeneratorInputs {
  skills: string;
  interests: string;
  capital: string;
  time: string;
}

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.IDEATOR);
  const [selectedIdea, setSelectedIdea] = useState<IncomeIdea | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Lifted state to persist data when navigating
  const [ideas, setIdeas] = useState<IncomeIdea[]>([]);
  const [inputs, setInputs] = useState<GeneratorInputs>({
    skills: '',
    interests: '',
    capital: '',
    time: ''
  });

  // Sync theme with HTML tag for global Tailwind support
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleSelectIdea = (idea: IncomeIdea) => {
    setSelectedIdea(idea);
    setView(ViewState.DEEP_PLANNER);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <div>
      <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-gray-100 font-sans selection:bg-wealth-500 selection:text-black transition-colors duration-300">
        {/* Header */}
        <header className="border-b border-gray-200 dark:border-deep-700 bg-white/80 dark:bg-deep-900/80 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView(ViewState.IDEATOR)}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-wealth-500 to-wealth-700 flex items-center justify-center shadow-[0_0_15px_rgba(34,197,94,0.4)]">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">WealthMind<span className="text-wealth-600 dark:text-wealth-500">.AI</span></h1>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Passive Income Architect</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <nav className="hidden lg:flex space-x-1 overflow-x-auto bg-gray-100 dark:bg-deep-800 p-1 rounded-lg border border-gray-200 dark:border-deep-700 transition-colors max-w-[70vw]">
                {[
                  { id: ViewState.IDEATOR, label: 'Ideation Engine', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
                  { id: ViewState.NICHE_SITE, label: 'Niche Architect', icon: 'M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9' },
                  { id: ViewState.SKILL_PRODUCTIZER, label: 'Skill Productizer', icon: 'M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z' },
                  { id: ViewState.MICRO_SAAS, label: 'SaaS Architect', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' },
                  { id: ViewState.PORTFOLIO, label: 'AI Portfolio', icon: 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055zM20.488 9H15V3.512A9.025 9.025 0 0120.488 9z' },
                  { id: ViewState.MONETIZER, label: 'Content Monetizer', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 4a2 2 0 00-2-2m2 2a2 2 0 002-2V5a2 2 0 00-2-2h-3a2 2 0 00-2 2v3M3 12h18M3 16h18' },
                  { id: ViewState.COACH, label: 'Mindset Coach', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
                  { id: ViewState.DASHBOARD, label: 'Projections', icon: 'M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z' },
                  { id: ViewState.PLANNER, label: 'Freedom Planner', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
                  { id: ViewState.FAST_STREAMS, label: 'Fast Streams', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
                  { id: ViewState.MEMORY, label: 'Knowledge & Memory', icon: 'M5 8h11M5 12h11m-11 4h3m-3 4h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z' }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setView(item.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all shrink-0 ${
                      view === item.id || (view === ViewState.DEEP_PLANNER && item.id === ViewState.IDEATOR)
                        ? 'bg-white dark:bg-wealth-700 text-wealth-700 dark:text-white shadow-sm'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-deep-700'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
                    {item.label}
                  </button>
                ))}
              </nav>

              <AuthWidget />

              <button 
                onClick={toggleTheme}
                className="p-2 rounded-full bg-gray-100 dark:bg-deep-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-deep-700 transition-colors"
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDarkMode ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-4rem)]">
          {view === ViewState.IDEATOR && (
            <IdeaGenerator 
              onSelectIdea={handleSelectIdea}
              ideas={ideas}
              setIdeas={setIdeas}
              inputs={inputs}
              setInputs={setInputs}
            />
          )}
          {view === ViewState.DEEP_PLANNER && selectedIdea && (
            <DeepThinker idea={selectedIdea} onBack={() => setView(ViewState.IDEATOR)} />
          )}
          {view === ViewState.COACH && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
              <div className="lg:col-span-2 h-full min-h-[600px]">
                <MindsetCoach />
              </div>
              <div className="lg:col-span-1 h-full min-h-[300px] bg-white dark:bg-deep-800 rounded-xl border border-gray-200 dark:border-deep-700 p-6 flex flex-col justify-center text-center shadow-lg dark:shadow-none transition-colors">
                <div className="w-20 h-20 bg-gray-100 dark:bg-deep-900 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <svg className="w-10 h-10 text-wealth-600 dark:text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Financial Wellness</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">True wealth starts with a calm mind. Use this coach to separate emotion from logic.</p>
                <div className="bg-gray-50 dark:bg-deep-900/50 p-4 rounded-lg text-left text-xs text-gray-500 space-y-2 border border-transparent">
                  <p>✓ Validate anxiety</p>
                  <p>✓ Reframe obstacles</p>
                  <p>✓ Actionable micro-steps</p>
                </div>
              </div>
            </div>
          )}
          {view === ViewState.DASHBOARD && (
             <div className="h-[600px]">
                <FinancialVisualizer isDarkMode={isDarkMode} />
             </div>
          )}
          {view === ViewState.PORTFOLIO && (
             <PortfolioManager />
          )}
          {view === ViewState.MONETIZER && (
             <ContentMonetizer />
          )}
          {view === ViewState.MEMORY && (
             <KnowledgeMemoryBase />
          )}
          {view === ViewState.PLANNER && (
             <FinancialFreedomPlanner />
          )}
          {view === ViewState.FAST_STREAMS && (
             <FastPassiveStreams />
          )}
          {view === ViewState.NICHE_SITE && (
             <NicheSitePlanner />
          )}
          {view === ViewState.SKILL_PRODUCTIZER && (
             <SkillProductizer />
          )}
          {view === ViewState.MICRO_SAAS && (
             <MicroSaaSArchitect />
          )}
        </main>

        {/* Mobile Nav (Overlay) */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-deep-900 border-t border-gray-200 dark:border-deep-700 p-3 flex justify-around z-50 transition-colors">
          <button onClick={() => setView(ViewState.IDEATOR)} className={`flex flex-col items-center ${view === ViewState.IDEATOR ? 'text-wealth-600 dark:text-wealth-500' : 'text-gray-500'}`}>
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             <span className="text-[9px] mt-0.5 font-semibold">Ideas</span>
          </button>
          <button onClick={() => setView(ViewState.PORTFOLIO)} className={`flex flex-col items-center ${view === ViewState.PORTFOLIO ? 'text-wealth-600 dark:text-wealth-500' : 'text-gray-500'}`}>
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /></svg>
             <span className="text-[9px] mt-0.5 font-semibold">Dividends</span>
          </button>
          <button onClick={() => setView(ViewState.MONETIZER)} className={`flex flex-col items-center ${view === ViewState.MONETIZER ? 'text-wealth-600 dark:text-wealth-500' : 'text-gray-500'}`}>
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2" /></svg>
             <span className="text-[9px] mt-0.5 font-semibold">Content</span>
          </button>
          <button onClick={() => setView(ViewState.COACH)} className={`flex flex-col items-center ${view === ViewState.COACH ? 'text-wealth-600 dark:text-wealth-500' : 'text-gray-500'}`}>
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2" /></svg>
             <span className="text-[9px] mt-0.5 font-semibold">Coach</span>
          </button>
          <button onClick={() => setView(ViewState.PLANNER)} className={`flex flex-col items-center ${view === ViewState.PLANNER ? 'text-wealth-600 dark:text-wealth-500' : 'text-gray-500'}`}>
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
             <span className="text-[9px] mt-0.5 font-semibold">Plan</span>
          </button>
          <button onClick={() => setView(ViewState.FAST_STREAMS)} className={`flex flex-col items-center ${view === ViewState.FAST_STREAMS ? 'text-wealth-600 dark:text-wealth-500' : 'text-gray-500'}`}>
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             <span className="text-[9px] mt-0.5 font-semibold">Fast</span>
          </button>
          <button onClick={() => setView(ViewState.DASHBOARD)} className={`flex flex-col items-center ${view === ViewState.DASHBOARD ? 'text-wealth-600 dark:text-wealth-500' : 'text-gray-500'}`}>
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4" /></svg>
             <span className="text-[9px] mt-0.5 font-semibold">Forecast</span>
          </button>
          <button onClick={() => setView(ViewState.MEMORY)} className={`flex flex-col items-center ${view === ViewState.MEMORY ? 'text-wealth-600 dark:text-wealth-500' : 'text-gray-500'}`}>
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h11M5 12h11m-11 4h3m-3 4h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
             <span className="text-[9px] mt-0.5 font-semibold">Memory</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;