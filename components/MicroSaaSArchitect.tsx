import React, { useState } from 'react';
import { generateMicroSaaSPlan } from '../services/gemini';
import { MicroSaaSArchitectPlan } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { 
  Sparkles, 
  Layers, 
  ArrowRight, 
  BookOpen, 
  CheckCircle, 
  Loader2, 
  Copy, 
  Save, 
  Layers3,
  Code,
  Package,
  TrendingUp,
  Sliders,
  DollarSign,
  Monitor,
  HeartCrack,
  Activity,
  ArrowDown
} from 'lucide-react';

const presetProblems = [
  { problem: "B2B SaaS builders need automated translation files for multiple locales on deployment", profile: "NextJS / Firebase" as const },
  { problem: "Home-bakers need custom invoice creators and automated baking schedules", profile: "No-Code" as const },
  { problem: "Developers want markdown API endpoints to convert documentation pages to clean HTML", profile: "Full-Stack Node / Postgres" as const }
];

const MicroSaaSArchitect: React.FC = () => {
  const [problem, setProblem] = useState<string>("SaaS builders need automatic social image banner generators");
  const [profile, setProfile] = useState<'No-Code' | 'NextJS / Firebase' | 'Full-Stack Node / Postgres'>("NextJS / Firebase");
  const [loading, setLoading] = useState<boolean>(false);
  const [plan, setPlan] = useState<MicroSaaSArchitectPlan | null>(null);
  const [savedStatus, setSavedStatus] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  // Roadmap check state simulation
  const [roadmapSteps, setRoadmapSteps] = useState([
    { id: '1', text: 'Validate problem with 10 real users', completed: false },
    { id: '2', text: 'Define static landing page with email signup', completed: false },
    { id: '3', text: 'Structure Database & build core schemas', completed: false },
    { id: '4', text: 'Code core CRUD features for MVP features', completed: false },
    { id: '5', text: 'Integrate Stripe Customer Portal or webhook payments', completed: false },
    { id: '6', text: 'Alpha deployment & launch on micro-platforms (e.g. Kernal, Twitter/X)', completed: false }
  ]);

  const toggleStep = (id: string) => {
    setRoadmapSteps(roadmapSteps.map(st => st.id === id ? { ...st, completed: !st.completed } : st));
  };

  const handleGeneratePlan = async () => {
    if (!problem) return;
    setLoading(true);
    setPlan(null);
    try {
      const result = await generateMicroSaaSPlan(problem, profile);
      setPlan(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToKnowledge = async () => {
    if (!plan) return;
    try {
      const user = auth.currentUser;
      const noteId = `micro_saas_${Date.now()}`;
      
      const contentMarkdown = `
# Micro-SaaS Architectural Plan: ${plan.sassTitle}
**Core Target Problem**: ${plan.coreProblem}
**Target Developer profile**: ${plan.developerStack}

### Problem Validation & Analysis
${plan.problemDiscoveryDescription}

---

### Step-by-Step MVP scope List
${plan.mvpFeatures.map((feat, idx) => `
#### Feature ${idx + 1}: ${feat.featureName}
- **Importance**: ${feat.importance}
- **Estimated Build Time**: ${feat.timeToBuildWeeks} Weeks
`).join('\n')}

---

### Custom Engineered Tech Stack
- **Frontend Layer**: ${plan.fullTechStack.frontend}
- **Backend Service**: ${plan.fullTechStack.backend}
- **Database Engine**: ${plan.fullTechStack.database}
- **Auth & Payments**: ${plan.fullTechStack.paymentProcessor}
- **Infrastructure / Hosting**: ${plan.fullTechStack.hosting}

---

### Customers Acquisition Tactics
${plan.customerAcquisition.map(tact => `- ${tact}`).join('\n')}

---

### Pricing Tier Strategy
${plan.pricingTiers.map(tier => `
#### ${tier.tierName} (${tier.monthlyPrice}/mo)
- ${tier.featuresIncluded.join('\n- ')}
`).join('\n')}
      `.trim();

      if (user) {
        const path = `users/${user.uid}/knowledge_base/${noteId}`;
        await setDoc(doc(db, `users/${user.uid}/knowledge_base`, noteId), {
          id: noteId,
          title: `SaaS Architect: ${plan.sassTitle}`,
          content: contentMarkdown,
          tags: ["Micro-SaaS Architect", plan.developerStack, "SaaS Startup"],
          source: "SaaS Architect",
          userId: user.uid,
          createdAt: new Date().toISOString()
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, path));
      }

      // Local fallback
      const cached = JSON.parse(localStorage.getItem('knowledge_base') || '[]');
      cached.push({
        id: noteId,
        title: `SaaS Architect: ${plan.sassTitle}`,
        content: contentMarkdown,
        tags: ["Micro-SaaS Architect", plan.developerStack, "SaaS Startup"],
        source: "SaaS Architect",
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('knowledge_base', JSON.stringify(cached));

      setSavedStatus(true);
      setTimeout(() => setSavedStatus(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const copyToClipboard = () => {
    if (!plan) return;
    const bodyText = `
Micro-SaaS Plan: ${plan.sassTitle}
Target Problem: ${plan.coreProblem}
Developer Ability Stack: ${plan.developerStack}

Description of Problem:
${plan.problemDiscoveryDescription}

MVP Scope:
${plan.mvpFeatures.map((f, i) => `Feature ${i+1}. ${f.featureName} (${f.importance}) - Target build: ${f.timeToBuildWeeks}w`).join('\n')}

Custom Tech Stack:
- Frontend: ${plan.fullTechStack.frontend}
- Backend: ${plan.fullTechStack.backend}
- DB: ${plan.fullTechStack.database}
- Auth/Stripe: ${plan.fullTechStack.paymentProcessor}
- Infrastructure: ${plan.fullTechStack.hosting}

Outreach plan:
${plan.customerAcquisition.map(c => `- ${c}`).join('\n')}

Pricing Strategy Tiers:
${plan.pricingTiers.map(p => `Tier: ${p.tierName} (${p.monthlyPrice}):\n- ${p.featuresIncluded.join('\n- ')}`).join('\n\n')}
    `.trim();

    navigator.clipboard.writeText(bodyText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-6 transition-colors shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-sky-100 dark:bg-sky-950/50 flex items-center justify-center">
            <Layers3 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white font-sans">Micro-SaaS Architect & Strategist</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Validate high-potential software ideas, lock down feature matrices, map physical cloud technical pipelines, and engineer acquisition growth loops.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Layout */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-md font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sky-500" /> Configuration Box
            </h3>

            {/* Presets */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-gray-400">Target Presets</label>
              <div className="grid grid-cols-1 gap-1.5">
                {presetProblems.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setProblem(preset.problem);
                      setProfile(preset.profile);
                    }}
                    className="p-2 text-left text-xs bg-gray-50 dark:bg-deep-800 rounded-lg border border-gray-200 dark:border-deep-700 hover:border-sky-500 hover:bg-sky-50/10 text-gray-700 dark:text-gray-300 transition-all flex items-center gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                    <span className="truncate">{preset.problem}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Target Audience Problem */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Audience Problem Statement</label>
              <textarea
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                rows={3}
                placeholder="e.g. Freelance designers struggle to track quarterly tax payments automatically"
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg focus:outline-none focus:border-sky-500 transition-colors resize-none"
              />
            </div>

            {/* Dev Stack Preference */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Your Developer Abilities</label>
              <select
                value={profile}
                onChange={(e) => setProfile(e.target.value as any)}
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg focus:outline-none focus:border-sky-500 transition-colors text-gray-800 dark:text-gray-200"
              >
                <option value="NextJS / Firebase">NextJS / Firebase (Fast JS Serverless)</option>
                <option value="Full-Stack Node / Postgres">Full-Stack NodeJS + PostgreSQL (Traditional Relational)</option>
                <option value="No-Code">No-Code (Bubble, Webflow, Zapier, Airtable)</option>
              </select>
            </div>

            {/* Submit */}
            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:bg-sky-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-sky-600/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Engineering MVP...
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4" />
                  Compile SaaS Blueprints
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Deck */}
        <div className="lg:col-span-2">
          {loading && (
            <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
              <Loader2 className="w-10 h-10 text-sky-500 animate-spin mb-4" />
              <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Architecting Micro-SaaS Infrastructure</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">Deconstructing SaaS naming schemes, refining MVP user stories, and drawing custom container diagrams...</p>
            </div>
          )}

          {!plan && !loading && (
            <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
              <Monitor className="w-16 h-16 text-sky-500/20 mb-3" />
              <h4 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Architect Your Micro-SaaS Project</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">Enter a specific target customer problem. Gemini will draft a pristine structural blueprint: tech components, features roadmap, pricing tiers, and outranks.</p>
              <button 
                onClick={handleGeneratePlan}
                className="px-5 py-2.5 bg-sky-600/10 hover:bg-sky-600/20 border border-sky-500/50 text-sky-600 dark:text-sky-400 text-xs font-bold rounded-lg transition-all"
              >
                Launch automatic banner model blueprint
              </button>
            </div>
          )}

          {plan && !loading && (
            <div className="space-y-6">
              {/* Top Quick Profile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-4 flex flex-col justify-center">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Chosen Stack Preference</span>
                  <span className="text-xs font-bold text-sky-600 dark:text-sky-400 mt-1 font-mono">{plan.developerStack}</span>
                </div>

                <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-4 flex flex-col justify-center">
                  <span className="text-[10px] uppercase font-bold text-gray-400 font-mono">Market Potential Index</span>
                  <span className="text-xs font-bold text-emerald-500 mt-1 flex items-center gap-1">
                    <Activity className="w-4.5 h-4.5" /> High Scalability
                  </span>
                </div>

                <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-4 flex items-center justify-center gap-2">
                  <button
                    onClick={handleSaveToKnowledge}
                    className="flex-1 py-1.5 px-3 bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg hover:border-sky-500 text-xs font-bold flex items-center justify-center gap-2 text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
                  >
                    {savedStatus ? (
                      <CheckCircle className="w-3.5 h-3.5 text-sky-500" />
                    ) : (
                      <Save className="w-3.5 h-3.5 text-sky-500" />
                    )}
                    {savedStatus ? "Saved!" : "Sync Knowledge"}
                  </button>
                  <button
                    onClick={copyToClipboard}
                    className="p-1.5 bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg hover:border-sky-500 text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
                    title="Copy full text"
                  >
                    {copiedText ? (
                      <CheckCircle className="w-3.5 h-3.5 text-sky-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-sky-500" />
                    )}
                  </button>
                </div>
              </div>

              {/* Problem Pitch */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-2">
                <span className="text-[10px] uppercase font-semibold text-sky-500 block">SaaS Identity Blueprint</span>
                <h4 className="text-md font-extrabold text-gray-900 dark:text-white leading-snug">{plan.sassTitle}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">Core Painpoint: {plan.coreProblem}</p>
                <div className="pt-3 border-t border-gray-100 dark:border-deep-800/80 text-sm text-gray-600 dark:text-gray-300 leading-relaxed font-sans">
                  {plan.problemDiscoveryDescription}
                </div>
              </div>

              {/* Physical Architectural Flow Diagram */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-2.5">
                <span className="text-[10px] uppercase font-bold text-sky-500 block tracking-widest font-mono">Architect Cloud Diagram Flow</span>
                <div className="bg-gray-50 dark:bg-deep-950 p-4 rounded-lg font-mono text-[10.5px] text-gray-600 dark:text-gray-400 border border-gray-150 space-y-2 overflow-x-auto select-none">
                  <div className="flex justify-center items-center gap-1.5 bg-white dark:bg-deep-900 border border-gray-250 py-1.5 rounded text-center font-bold text-gray-800 dark:text-gray-200 shadow-xs">
                     📱 client Interface ({plan.fullTechStack.frontend})
                  </div>
                  <div className="flex justify-center"><ArrowDown className="w-4 h-4 text-sky-500 animate-pulse" /></div>
                  <div className="grid grid-cols-2 gap-2">
                     <div className="border border-gray-250 py-2 rounded text-center bg-white dark:bg-deep-900 text-gray-800 dark:text-gray-300 p-1 font-bold">
                        🔐 auth Gate<br/>
                        <span className="text-[9px] text-gray-400 font-normal">{plan.fullTechStack.paymentProcessor}</span>
                     </div>
                     <div className="border border-gray-250 py-2 rounded text-center bg-white dark:bg-deep-900 text-gray-800 dark:text-gray-300 p-1 font-bold">
                        💳 payments<br/>
                        <span className="text-[9px] text-gray-400 font-normal">Stripe/LemonSqueezy</span>
                     </div>
                  </div>
                  <div className="flex justify-center"><ArrowDown className="w-4 h-4 text-sky-500 animate-pulse" /></div>
                  <div className="border border-gray-250 py-2.5 rounded text-center bg-white dark:bg-deep-900 font-bold text-emerald-600 dark:text-emerald-400 shadow-xs">
                     ⚡ backend engine ({plan.fullTechStack.backend}) on {plan.fullTechStack.hosting}
                  </div>
                  <div className="flex justify-center"><ArrowDown className="w-4 h-4 text-sky-500 animate-pulse" /></div>
                  <div className="border border-gray-250 py-1.5 rounded text-center bg-white dark:bg-deep-900 font-bold text-gray-800 dark:text-gray-200">
                     🗄️ persistent DB ({plan.fullTechStack.database})
                  </div>
                </div>
              </div>

              {/* MVP Feature Matrix */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-sky-500 flex items-center gap-2">
                    <Package className="w-5 h-5 text-sky-500" /> MVP Core Functional scope Matrix
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5 font-sans leading-relaxed">Limit initial scope strictly to these 4 essential user flows to trigger feedback with minimal hours investment.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plan.mvpFeatures.map((feat, fIdx) => (
                    <div key={fIdx} className="p-4 rounded-lg bg-gray-50 dark:bg-deep-950/20 border border-gray-200 dark:border-deep-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-gray-900 dark:text-white font-sans">{feat.featureName}</span>
                        <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-sky-500/10 text-sky-600 dark:text-sky-400">
                          Est: {feat.timeToBuildWeeks}w
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-300 leading-normal font-sans pt-1.5 border-t border-gray-150 dark:border-deep-900 mt-1">
                        {feat.importance}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Implementation Roadmap Checklists */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-sky-500 flex items-center gap-2">
                    <Code className="w-4 h-4" /> SaaS Build Execution Roadmap
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Check completed items as you build momentum during the launch pipeline.</p>
                </div>

                <div className="space-y-2">
                  {roadmapSteps.map((step) => (
                    <div 
                      key={step.id}
                      onClick={() => toggleStep(step.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer select-none transition-all ${
                        step.completed 
                          ? 'bg-sky-500/5 border-sky-500/20 opacity-70' 
                          : 'bg-gray-50 dark:bg-deep-950/25 border-gray-150 dark:border-deep-800 hover:border-sky-500'
                      }`}
                    >
                      <button className="text-gray-400 hover:text-sky-500 transition-colors">
                        {step.completed ? (
                          <div className="w-4.5 h-4.5 rounded bg-sky-500 flex items-center justify-center text-white"><CheckCircle className="w-3 h-3" /></div>
                        ) : (
                          <div className="w-4.5 h-4.5 rounded border border-gray-300 dark:border-deep-600 bg-white dark:bg-deep-900" />
                        )}
                      </button>
                      <span className={`text-xs font-semibold ${step.completed ? 'line-through text-gray-500' : 'text-gray-800 dark:text-gray-200'}`}>
                        {step.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing Tiers Plan */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-3">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-sky-500 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> Tier-based Pricing Structure
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {plan.pricingTiers.map((tier, pIdx) => (
                    <div key={pIdx} className="p-4 rounded-lg bg-gray-50 dark:bg-deep-950/25 border border-gray-150 dark:border-deep-800 flex flex-col justify-between">
                      <div className="space-y-1">
                        <span className="text-xs font-black text-gray-900 dark:text-white uppercase font-sans block">{tier.tierName}</span>
                        <span className="text-lg font-black font-mono text-sky-600 dark:text-sky-450 block">{tier.monthlyPrice}</span>
                        <ul className="list-disc list-inside text-[10.5px] text-gray-500 space-y-1 pt-2 border-t border-gray-150 dark:border-deep-800">
                          {tier.featuresIncluded.map((feat, fIdx) => (
                            <li key={fIdx} className="truncate">{feat}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* GTM & Growth outbound strategies */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-3">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-sky-500 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Go-To-Market Growth Acquisition Loops
                </h4>
                <div className="space-y-2">
                  {plan.customerAcquisition.map((acq, aIdx) => (
                    <div key={aIdx} className="p-3 bg-gray-50 dark:bg-deep-950/20 border border-gray-150 dark:border-deep-800 rounded-lg text-xs leading-relaxed text-gray-750 dark:text-gray-300">
                      <strong>Tactic {aIdx + 1}:</strong> {acq}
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

export default MicroSaaSArchitect;
