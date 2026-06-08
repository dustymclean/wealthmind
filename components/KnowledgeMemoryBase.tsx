import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../services/firebase';
import { collection, doc, query, getDocs, deleteDoc, setDoc, orderBy, writeBatch } from 'firebase/firestore';
import { IncomeIdea, DetailedPlan, AIInvestmentPortfolio, MonetizationCampaign } from '../types';

interface KnowledgeNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  source: string;
  createdAt: string;
}

const KnowledgeMemoryBase: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'ideas' | 'blueprints' | 'portfolios' | 'campaigns' | 'notes'>('ideas');
  const [userId, setUserId] = useState<string | null>(auth.currentUser?.uid || null);
  
  // Connection / state loading parameters
  const [loading, setLoading] = useState<boolean>(true);
  const [ideas, setIdeas] = useState<IncomeIdea[]>([]);
  const [plans, setPlans] = useState<DetailedPlan[]>([]);
  const [portfolios, setPortfolios] = useState<AIInvestmentPortfolio[]>([]);
  const [campaigns, setCampaigns] = useState<MonetizationCampaign[]>([]);
  const [notes, setNotes] = useState<KnowledgeNote[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Note editor form state
  const [newNote, setNewNote] = useState({ title: '', content: '', tags: '', source: 'Manual Entry' });
  const [noteEditId, setNoteEditId] = useState<string | null>(null);

  // Sync auth state
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUserId(user ? user.uid : null);
    });
    return unsubscribe;
  }, []);

  // Fetch all saved collections (Local Storage or Firestore)
  useEffect(() => {
    let active = true;
    const loadMemory = async () => {
      setLoading(true);
      if (userId) {
        // Authenticated Online Memory Sync (Firebase Class)
        try {
          const ideasPath = `users/${userId}/saved_ideas`;
          const plansPath = `users/${userId}/saved_plans`;
          const portfoliosPath = `users/${userId}/saved_portfolios`;
          const campaignsPath = `users/${userId}/saved_campaigns`;
          const notesPath = `users/${userId}/knowledge_base`;

          const [ideasSnap, plansSnap, portSnap, campSnap, notesSnap] = await Promise.all([
            getDocs(collection(db, ideasPath)).catch(err => handleFirestoreError(err, OperationType.LIST, ideasPath)),
            getDocs(collection(db, plansPath)).catch(err => handleFirestoreError(err, OperationType.LIST, plansPath)),
            getDocs(collection(db, portfoliosPath)).catch(err => handleFirestoreError(err, OperationType.LIST, portfoliosPath)),
            getDocs(collection(db, campaignsPath)).catch(err => handleFirestoreError(err, OperationType.LIST, campaignsPath)),
            getDocs(collection(db, notesPath)).catch(err => handleFirestoreError(err, OperationType.LIST, notesPath))
          ]);

          if (active) {
            setIdeas(ideasSnap.docs.map(d => d.data() as IncomeIdea));
            setPlans(plansSnap.docs.map(d => d.data() as DetailedPlan));
            setPortfolios(portSnap.docs.map(d => d.data() as AIInvestmentPortfolio));
            setCampaigns(campSnap.docs.map(d => d.data() as MonetizationCampaign));
            setNotes(notesSnap.docs.map(d => d.data() as KnowledgeNote));
          }
        } catch (error) {
          console.error("Online sync failed, falling back to Local Storage:", error);
          loadLocalStorageFallback();
        }
      } else {
        // Local Device Fallback Storage Mode
        loadLocalStorageFallback();
      }
      if (active) setLoading(false);
    };

    const loadLocalStorageFallback = () => {
      setIdeas(JSON.parse(localStorage.getItem('saved_ideas') || '[]'));
      setPlans(JSON.parse(localStorage.getItem('saved_plans') || '[]'));
      setPortfolios(JSON.parse(localStorage.getItem('saved_portfolios') || '[]'));
      setCampaigns(JSON.parse(localStorage.getItem('saved_campaigns') || '[]'));
      setNotes(JSON.parse(localStorage.getItem('saved_notes') || '[]'));
    };

    loadMemory();
    return () => { active = false; };
  }, [userId]);

  // Remove individual items from database and state
  const handleDeleteItem = async (col: 'ideas' | 'blueprints' | 'portfolios' | 'campaigns' | 'notes', id: string) => {
    if (!window.confirm("Are you sure you want to delete this plan from memory?")) return;

    if (userId) {
      const paths = {
        ideas: `users/${userId}/saved_ideas`,
        blueprints: `users/${userId}/saved_plans`,
        portfolios: `users/${userId}/saved_portfolios`,
        campaigns: `users/${userId}/saved_campaigns`,
        notes: `users/${userId}/knowledge_base`,
      };
      try {
        const itemPath = `${paths[col]}/${id}`;
        await deleteDoc(doc(db, paths[col], id)).catch(err => handleFirestoreError(err, OperationType.DELETE, itemPath));
      } catch (err) {
        console.error("Failed to delete online doc:", err);
      }
    }

    // Always update local status
    if (col === 'ideas') {
      const updated = ideas.filter(x => x.id !== id);
      setIdeas(updated);
      localStorage.setItem('saved_ideas', JSON.stringify(updated));
    } else if (col === 'blueprints') {
      const updated = plans.filter(x => x.title !== id); // Blueprint uses title as ID
      setPlans(updated);
      localStorage.setItem('saved_plans', JSON.stringify(updated));
    } else if (col === 'portfolios') {
      const updated = portfolios.filter(x => x.riskProfile !== id); // Profile as ID
      setPortfolios(updated);
      localStorage.setItem('saved_portfolios', JSON.stringify(updated));
    } else if (col === 'campaigns') {
      const updated = campaigns.filter(x => x.id !== id);
      setCampaigns(updated);
      localStorage.setItem('saved_campaigns', JSON.stringify(updated));
    } else if (col === 'notes') {
      const updated = notes.filter(x => x.id !== id);
      setNotes(updated);
      localStorage.setItem('saved_notes', JSON.stringify(updated));
    }
  };

  // Add or edit a personal knowledge note
  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.title || !newNote.content) return;

    const targetId = noteEditId || `note_${Date.now()}`;
    const noteData: KnowledgeNote = {
      id: targetId,
      title: newNote.title,
      content: newNote.content,
      tags: newNote.tags.split(',').map(t => t.trim()).filter(Boolean),
      source: newNote.source,
      createdAt: newNote.createdAt || new Date().toISOString()
    };

    if (userId) {
      const pathStr = `users/${userId}/knowledge_base/${targetId}`;
      try {
        await setDoc(doc(db, `users/${userId}/knowledge_base`, targetId), {
          ...noteData,
          userId
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, pathStr));
      } catch (err) {
        console.error("Failed online storage save:", err);
      }
    }

    // Update Local
    const existingIndex = notes.findIndex(n => n.id === targetId);
    let updatedNotes: KnowledgeNote[] = [];
    if (existingIndex > -1) {
      updatedNotes = [...notes];
      updatedNotes[existingIndex] = noteData;
    } else {
      updatedNotes = [noteData, ...notes];
    }

    setNotes(updatedNotes);
    localStorage.setItem('saved_notes', JSON.stringify(updatedNotes));

    // Reset Form
    setNewNote({ title: '', content: '', tags: '', source: 'Manual Entry' });
    setNoteEditId(null);
  };

  // Populate note inside form to edit
  const handleEditNote = (note: KnowledgeNote) => {
    setNewNote({
      title: note.title,
      content: note.content,
      tags: note.tags.join(', '),
      source: note.source
    });
    setNoteEditId(note.id);
  };

  // Print function
  const handlePrint = (elementId: string) => {
    const printContents = document.getElementById(elementId)?.innerHTML;
    if (!printContents) return;
    const documentTitle = "WealthMind Master Report";
    
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    
    const iframeDoc = iframe.contentWindow?.document;
    if (iframeDoc) {
      iframeDoc.write(`
        <html>
          <head>
            <title>${documentTitle}</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              body { color: black !important; background: white !important; font-family: 'Inter', sans-serif; padding: 20px; }
              hr { border: 1px dashed #ccc; margin: 15px 0; }
              .text-wealth-600, .text-wealth-500 { color: #16a34a !important; }
              .bg-gray-100 { background-color: #f3f4f6 !important; }
              .p-4 { padding: 16px !important; }
              .rounded-lg { border-radius: 8px !important; }
              pre { font-family: monospace; white-space: pre-wrap; font-size: 11px; }
            </style>
          </head>
          <body>
            ${printContents}
            <script>
              window.onload = function() {
                window.print();
                setTimeout(() => {
                  window.frameElement.remove();
                }, 100);
              };
            </script>
          </body>
        </html>
      `);
      iframeDoc.close();
    }
  };

  // Filter entities according to search text
  const filteredIdeas = ideas.filter(x => x.title.toLowerCase().includes(searchQuery.toLowerCase()) || x.description.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredPlans = plans.filter(x => x.title.toLowerCase().includes(searchQuery.toLowerCase()) || x.executiveSummary.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredPortfolios = portfolios.filter(x => x.riskProfile.toLowerCase().includes(searchQuery.toLowerCase()) || x.riskAssessment.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredCampaigns = campaigns.filter(x => x.topic.toLowerCase().includes(searchQuery.toLowerCase()) || x.headline.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredNotes = notes.filter(x => x.title.toLowerCase().includes(searchQuery.toLowerCase()) || x.content.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-8">
      {/* Page header banner description */}
      <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none transition-colors">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <svg className="w-7 h-7 text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h11M5 12h11m-11 4h3m-3 4h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          Unified Database & Knowledge Base
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Store, organize, print, and search generated cashflow models, strategic blueprint roadmaps, visual portfolios, and affiliate ad campaigns.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Side: Navigation Links & Search Widget */}
        <div className="lg:col-span-1 space-y-5">
          <div className="bg-white dark:bg-deep-800 p-5 rounded-xl border border-gray-200 dark:border-deep-700 h-fit space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Universal Search</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search stored memory..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-lg p-2.5 pl-8 text-xs text-gray-900 dark:text-white outline-none focus:border-wealth-500"
                />
                <svg className="w-4 h-4 text-gray-400 absolute left-2.5 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
            </div>

            <hr className="border-gray-200 dark:border-deep-700" />

            <div className="flex flex-col gap-1 text-xs">
              {[
                { id: 'ideas', label: '💡 Saved Ideas', count: filteredIdeas.length },
                { id: 'blueprints', label: '📋 Strategic Blueprints', count: filteredPlans.length },
                { id: 'portfolios', label: '💼 Dividend Portfolios', count: filteredPortfolios.length },
                { id: 'campaigns', label: '📣 Content Campaigns', count: filteredCampaigns.length },
                { id: 'notes', label: '🧠 Knowledge Notes', count: filteredNotes.length },
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubTab(sub.id as any)}
                  className={`p-2.5 rounded-lg flex justify-between items-center font-semibold text-left transition-all ${
                    activeSubTab === sub.id
                      ? 'bg-wealth-500 text-black shadow-md'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-deep-900'
                  }`}
                >
                  <span>{sub.label}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    activeSubTab === sub.id ? 'bg-black/10 text-black' : 'bg-gray-150 dark:bg-deep-700/50 text-gray-500'
                  }`}>
                    {sub.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Notice Widget */}
          <div className="bg-yellow-50/50 dark:bg-yellow-950/10 border border-yellow-200/50 dark:border-yellow-900/30 p-4 rounded-xl text-xs text-yellow-700 dark:text-gray-300 leading-relaxed">
            🌿 <strong>Local & Cloud Syncing Invariant:</strong> Data saved offline persists in local storage, and promotes seamlessly to the Cloud Firestore when linking Google Auth accounts. Use printer templates to download blueprints locally.
          </div>
        </div>

        {/* Right Side: Tab Specific Data List */}
        <div className="lg:col-span-3 space-y-6">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center text-gray-500">
              <svg className="animate-spin h-8 w-8 text-wealth-500 mb-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4}></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              <span>Synchronizing storage archives...</span>
            </div>
          ) : (
            <div className="space-y-4">
              
              {/* SAVED IDEAS PANEL */}
              {activeSubTab === 'ideas' && (
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Generated Strategic Ideas</h2>
                  {filteredIdeas.length === 0 ? (
                    <div className="bg-white dark:bg-deep-800 p-8 rounded-xl border border-gray-200 dark:border-deep-700 text-center text-gray-500 text-xs">
                      No saved passive income ideas found in memory. Return to the generator and save your findings!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4" id="ideas-parent-print">
                      {filteredIdeas.map(idea => (
                        <div key={idea.id} id={`print-idea-${idea.id}`} className="bg-white dark:bg-deep-800 border border-gray-200 dark:border-deep-700 p-5 rounded-xl space-y-3 relative shadow-xs">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-base font-bold text-gray-900 dark:text-white">{idea.title}</h3>
                              <span className="text-[10px] text-gray-400 block mt-0.5">Asset ID: {idea.id}</span>
                            </div>
                            <span className="bg-wealth-100 dark:bg-wealth-900/50 text-wealth-700 dark:text-wealth-400 text-xs font-bold px-2.5 py-0.5 rounded">
                              {idea.difficulty} Entry
                            </span>
                          </div>
                          
                          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{idea.description}</p>
                          
                          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono bg-gray-50 dark:bg-deep-900 p-2.5 rounded-lg">
                            <div>
                              <span className="text-gray-400 block text-[9px] uppercase tracking-wide">Yield Forecast</span>
                              <strong>{idea.estimatedMonthlyIncome}</strong>
                            </div>
                            <div>
                              <span className="text-gray-400 block text-[9px] uppercase tracking-wide">Starting Seed Cash</span>
                              <strong>{idea.initialInvestment}</strong>
                            </div>
                            <div>
                              <span className="text-gray-400 block text-[9px] uppercase tracking-wide">Launch Horizon</span>
                              <strong>{idea.timeToLaunch}</strong>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {idea.tags.map(t => (
                              <span key={t} className="bg-gray-150 dark:bg-deep-700 text-[10px] text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">#{t}</span>
                            ))}
                          </div>

                          <div className="pt-3 border-t border-gray-100 dark:border-deep-700 flex justify-end gap-3.5 no-print">
                            <button
                              onClick={() => handleDeleteItem('ideas', idea.id)}
                              className="text-xs text-red-500 hover:underline font-semibold"
                            >
                              Erase
                            </button>
                            <button
                              onClick={() => handlePrint(`print-idea-${idea.id}`)}
                              className="text-xs text-wealth-700 dark:text-wealth-400 hover:underline font-semibold"
                            >
                              Print Ticket
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STRATEGIC BLUEPRINTS VIEW */}
              {activeSubTab === 'blueprints' && (
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Business Blueprints Execution Roadmap</h2>
                  {filteredPlans.length === 0 ? (
                    <div className="bg-white dark:bg-deep-800 p-8 rounded-xl border border-gray-200 dark:border-deep-700 text-center text-gray-500 text-xs">
                      No saved plans found in memory. Use "Ignite Ideas" and deep think an execution plan to lock it here!
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredPlans.map((plan, index) => (
                        <div key={index} id={`print-plan-${index}`} className="bg-white dark:bg-deep-800 border border-gray-200 dark:border-deep-700 p-6 rounded-xl space-y-4 shadow-sm">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-deep-700 pb-2 flex justify-between items-center">
                            <span>Strategic Plan: {plan.title}</span>
                          </h3>

                          <div>
                            <span className="block text-[11px] font-bold text-wealth-600 dark:text-wealth-400 uppercase tracking-widest mb-1">Executive Summary</span>
                            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-deep-900/45 p-3.5 rounded-lg">{plan.executiveSummary}</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Build Roadmap</span>
                              <div className="space-y-2">
                                {plan.stepByStep.map((s, idx) => (
                                  <div key={idx} className="flex gap-2">
                                    <span className="font-mono text-wealth-500 font-bold">{idx+1}.</span>
                                    <p className="text-gray-600 dark:text-gray-300 leading-snug">{s}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div>
                              <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Required Inputs / Stack</span>
                              <ul className="space-y-1.5 list-disc pl-4 text-gray-600 dark:text-gray-300">
                                {plan.resourceList.map((r, idx) => (
                                  <li key={idx}><strong>{r}</strong></li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-100 dark:border-deep-700 pt-3 text-xs">
                            <div>
                              <strong className="text-red-500 block mb-1">Mitigated Risks:</strong>
                              <p className="text-gray-500 leading-relaxed text-[11px]">{plan.riskMitigation}</p>
                            </div>
                            <div>
                              <strong className="text-wealth-600 dark:text-wealth-400 block mb-1">Scalability & Automation Loops:</strong>
                              <p className="text-gray-500 leading-relaxed text-[11px]">{plan.scalabilityStrategy}</p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-gray-100 dark:border-deep-700 flex justify-end gap-3.5 no-print">
                            <button
                              onClick={() => handleDeleteItem('blueprints', plan.title)}
                              className="text-xs text-red-500 hover:underline font-semibold"
                            >
                              Clear Plan
                            </button>
                            <button
                              onClick={() => handlePrint(`print-plan-${index}`)}
                              className="text-xs text-wealth-700 dark:text-wealth-400 hover:underline font-semibold"
                            >
                              Print Perfectly
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* DIVIDEND PORTFOLIOS */}
              {activeSubTab === 'portfolios' && (
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Active Asset Portfolios</h2>
                  {filteredPortfolios.length === 0 ? (
                    <div className="bg-white dark:bg-deep-800 p-8 rounded-xl border border-gray-200 dark:border-deep-700 text-center text-gray-500 text-xs">
                      No saved investment portfolios found. Go to the portfolio page, seed parameters, and secure your asset sheet!
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredPortfolios.map((port, index) => (
                        <div key={index} id={`print-port-${index}`} className="bg-white dark:bg-deep-800 border border-gray-200 dark:border-deep-700 p-6 rounded-xl space-y-4 shadow-sm">
                          <div className="flex justify-between items-center border-b border-gray-100 dark:border-deep-700 pb-2">
                            <div>
                              <h3 className="text-base font-bold text-gray-900 dark:text-white">Portfolio Shape: {port.riskProfile} Appetite</h3>
                              <span className="text-[10px] text-gray-400 block">Total Seed Invested: <strong>${port.allocatedCapital}</strong></span>
                            </div>
                            <div className="text-right text-xs">
                              <span className="text-wealth-500 font-mono font-bold block">Weighted Yield: {port.expectedAnnualYield}%</span>
                              <span className="text-gray-400">Monthly Payout: ${port.expectedMonthlyIncome}</span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <span className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Target Allocations</span>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                              {port.assets.map(asset => (
                                <div key={asset.symbol} className="bg-gray-50 dark:bg-deep-900 p-3 rounded-lg border border-transparent flex justify-between items-center text-xs">
                                  <div>
                                    <span className="bg-wealth-100 dark:bg-wealth-900 text-wealth-700 dark:text-wealth-500 font-mono font-bold px-1.5 py-0.5 rounded mr-1.5">{asset.symbol}</span>
                                    <strong className="text-gray-800 dark:text-gray-200">{asset.name}</strong>
                                    <span className="block text-[10px] text-gray-400 mt-1">{asset.description}</span>
                                  </div>
                                  <div className="text-right font-mono shrink-0">
                                    <span className="block font-bold">{asset.allocation}%</span>
                                    <span className="text-[10px] text-gray-500 font-medium">Cycle: {asset.payoutFrequency}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="p-3.5 bg-wealth-50/50 dark:bg-wealth-900/10 rounded-lg text-xs leading-relaxed">
                            <h5 className="font-bold text-wealth-700 dark:text-wealth-400 uppercase tracking-wide text-[10px] mb-1">AI Risk Assessment</h5>
                            <p className="text-gray-700 dark:text-gray-300">{port.riskAssessment}</p>
                          </div>

                          <div className="pt-3 border-t border-gray-100 dark:border-deep-700 flex justify-end gap-3.5 no-print">
                            <button
                              onClick={() => handleDeleteItem('portfolios', port.riskProfile)}
                              className="text-xs text-red-500 hover:underline font-semibold"
                            >
                              Delete Portfolio
                            </button>
                            <button
                              onClick={() => handlePrint(`print-port-${index}`)}
                              className="text-xs text-wealth-700 dark:text-wealth-400 hover:underline font-semibold"
                            >
                              Print Assets
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CONTENT CAMPAIGNS */}
              {activeSubTab === 'campaigns' && (
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Autobuild content SEO syndication sheets</h2>
                  {filteredCampaigns.length === 0 ? (
                    <div className="bg-white dark:bg-deep-800 p-8 rounded-xl border border-gray-200 dark:border-deep-700 text-center text-gray-500 text-xs">
                      No saved content monetization campaigns found. Draft high-yield campaigns in Content Monetizer to save them here!
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredCampaigns.map((camp, index) => (
                        <div key={index} id={`print-camp-${index}`} className="bg-white dark:bg-deep-800 border border-gray-200 dark:border-deep-700 p-6 rounded-xl space-y-4 shadow-sm text-xs">
                          <div className="border-b border-gray-100 dark:border-deep-700 pb-2">
                            <h3 className="text-base font-bold text-gray-900 dark:text-white">Campaign: {camp.topic}</h3>
                            <p className="text-gray-400 mt-0.5">Audience Target: {camp.targetAudience}</p>
                          </div>

                          <div className="space-y-2">
                            <span className="block font-bold text-wealth-600 dark:text-wealth-400 uppercase tracking-widest text-[10px]">Article Meta Headlines</span>
                            <p className="bg-gray-50 dark:bg-deep-900 p-3 rounded-lg leading-relaxed">{camp.headline}</p>
                          </div>

                          <div>
                            <span className="block font-bold text-gray-400 uppercase tracking-widest text-[10px] mb-1">Generated Draft Body</span>
                            <div className="border border-gray-200 dark:border-deep-700 p-4 rounded-lg bg-white dark:bg-deep-850 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                              {camp.generatedArticle}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-[10px] bg-gray-50 dark:bg-deep-900 p-3 rounded-lg">
                            <div>
                              <strong className="text-gray-700 dark:text-gray-300 block mb-1">AdSense Placement Suggested:</strong>
                              <p className="text-gray-500 whitespace-pre-wrap">{camp.monetizationSetup.adsensePlacements.join('\n')}</p>
                            </div>
                            <div>
                              <strong className="text-gray-700 dark:text-gray-300 block mb-1">Amazon Referral Keywords:</strong>
                              <p className="text-gray-500 whitespace-pre-wrap">{camp.monetizationSetup.amazonAffiliatesKeywords.join('\n')}</p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-gray-100 dark:border-deep-700 flex justify-end gap-3.5 no-print">
                            <button
                              onClick={() => handleDeleteItem('campaigns', camp.id)}
                              className="text-xs text-red-500 hover:underline font-semibold"
                            >
                              Eraser Campaign
                            </button>
                            <button
                              onClick={() => handlePrint(`print-camp-${index}`)}
                              className="text-xs text-wealth-700 dark:text-wealth-400 hover:underline font-semibold"
                            >
                              Print Campaign Draft
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* KNOWLEDGE NOTES - ORGANIC DATABASE */}
              {activeSubTab === 'notes' && (
                <div className="space-y-6">
                  <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">
                      {noteEditId ? "✏️ Edit Knowledge Entry" : "🧠 Add New Knowledge Note / Business Bookmark"}
                    </h3>
                    
                    <form onSubmit={handleSaveNote} className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-500 font-medium mb-1">Note Title / Bookmark Concept</label>
                          <input
                            type="text"
                            placeholder="e.g. Dividend Yield-Trap Filter Rule..."
                            value={newNote.title}
                            onChange={(e) => setNewNote(prev => ({ ...prev, title: e.target.value }))}
                            className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white focus:ring-1 focus:ring-wealth-500outline-none outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-gray-500 font-medium mb-1">Note Category Source / Reference</label>
                          <input
                            type="text"
                            placeholder="e.g. Forbes Finance, YouTube, Personal..."
                            value={newNote.source}
                            onChange={(e) => setNewNote(prev => ({ ...prev, source: e.target.value }))}
                            className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white focus:ring-1 focus:ring-wealth-500 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-500 font-medium mb-1 font-sans">Content Body (Lessons, formulas, quotes, planning snippets)</label>
                        <textarea
                          placeholder="Keep track of compound math, side-hustle secrets, ad networks guidelines..."
                          value={newNote.content}
                          onChange={(e) => setNewNote(prev => ({ ...prev, content: e.target.value }))}
                          rows={4}
                          className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 p-3 rounded-lg text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-wealth-500 font-sans"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                        <div>
                          <label className="block text-gray-500 font-medium mb-1">Tags (Comma-separated)</label>
                          <input
                            type="text"
                            placeholder="tax-shield, high-yield, startup-guide"
                            value={newNote.tags}
                            onChange={(e) => setNewNote(prev => ({ ...prev, tags: e.target.value }))}
                            className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white focus:ring-1 focus:ring-wealth-500"
                          />
                        </div>

                        <div className="flex gap-2 justify-end">
                          {noteEditId && (
                            <button
                              type="button"
                              onClick={() => {
                                setNoteEditId(null);
                                setNewNote({ title: '', content: '', tags: '', source: 'Manual Entry' });
                              }}
                              className="px-4 py-2 bg-gray-150 text-gray-650 rounded-lg hover:bg-gray-200 transition-all font-semibold"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            type="submit"
                            className="bg-wealth-600 hover:bg-wealth-500 text-black font-bold px-6 py-2 rounded-lg transition-all"
                          >
                            {noteEditId ? "Save Edits" : "Record Note"}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>

                  <hr className="border-gray-200 dark:border-deep-700" />

                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">Active Knolwedge Base Notes</h3>
                    {filteredNotes.length === 0 ? (
                      <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 text-center text-gray-500 text-xs">
                        No custom notes written yet. Log your first financial insight!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredNotes.map(note => (
                          <div key={note.id} id={`print-note-${note.id}`} className="bg-white dark:bg-deep-800 border border-gray-200 dark:border-deep-700 p-4.5 rounded-xl space-y-2 relative shadow-xs flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start">
                                <h4 className="text-sm font-bold text-gray-900 dark:text-white">{note.title}</h4>
                                <span className="bg-gray-100 dark:bg-deep-900 text-[10px] text-gray-500 px-2 py-0.5 rounded font-mono">
                                  {note.source}
                                </span>
                              </div>
                              <span className="text-[9px] text-gray-400 block mt-0.5">Logged: {new Date(note.createdAt).toLocaleDateString()}</span>
                              
                              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-sans pt-2.5 whitespace-pre-wrap">{note.content}</p>
                            </div>

                            <div className="space-y-3.5 pt-3">
                              <div className="flex flex-wrap gap-1">
                                {note.tags.map(t => (
                                  <span key={t} className="bg-wealth-100/50 dark:bg-wealth-900/20 text-wealth-700 dark:text-wealth-400 text-[10px] px-2 py-0.5 rounded-full">#{t}</span>
                                ))}
                              </div>

                              <div className="pt-2 border-t border-dashed border-gray-150 dark:border-deep-750 flex justify-end gap-3 text-[11px] font-sans no-print">
                                <button
                                  onClick={() => handleDeleteItem('notes', note.id)}
                                  className="text-red-500 hover:underline font-semibold"
                                >
                                  Delete
                                </button>
                                <button
                                  onClick={() => handleEditNote(note)}
                                  className="text-gray-500 hover:underline font-semibold"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handlePrint(`print-note-${note.id}`)}
                                  className="text-wealth-700 dark:text-wealth-400 hover:underline font-semibold"
                                >
                                  Print Note
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeMemoryBase;
