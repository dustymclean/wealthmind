import React, { useState, useEffect } from 'react';
import { generateNicheSitePlan } from '../services/gemini';
import { NicheSitePlan } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { 
  Globe, 
  Sparkles, 
  Layers, 
  BookmarkCheck, 
  ArrowRight, 
  BookOpen, 
  CheckCircle, 
  AlertTriangle, 
  Loader2, 
  Copy, 
  Save, 
  TrendingUp, 
  DollarSign, 
  Compass, 
  CheckSquare, 
  Square,
  FileText,
  BadgeAlert
} from 'lucide-react';

const presetNiches = [
  { topic: "Backyard Mushroom Cultivation", audience: "Urban hobbyists & permaculture fans", category: "Eco-Living & Gardening" },
  { topic: "Precision Mechanical Keyboard Customization", audience: "Software engineers & gaming enthusiasts", category: "Tech & Gadgets" },
  { topic: "High-Protein Meal Prep for Busy Nurses", audience: "Shift workers needing quick nutrition", category: "Health & Fitness" }
];

const NicheSitePlanner: React.FC = () => {
  const [topic, setTopic] = useState<string>("Urban Micro-Greens Cultivation");
  const [audience, setAudience] = useState<string>("Small-space apartment dwellers");
  const [category, setCategory] = useState<string>("Eco-Living & Gardening");
  const [loading, setLoading] = useState<boolean>(false);
  const [plan, setPlan] = useState<NicheSitePlan | null>(null);
  const [completedArticles, setCompletedArticles] = useState<string[]>([]);
  const [savedStatus, setSavedStatus] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);
  
  // Custom generated article outline state
  const [generationBriefIndex, setGenerationBriefIndex] = useState<number | null>(null);
  const [draftingBrief, setDraftingBrief] = useState<boolean>(false);
  const [briefOutput, setBriefOutput] = useState<string>("");

  const handleGeneratePlan = async () => {
    if (!topic || !audience) return;
    setLoading(true);
    setPlan(null);
    setCompletedArticles([]);
    setBriefOutput("");
    setGenerationBriefIndex(null);
    try {
      const result = await generateNicheSitePlan(topic, audience, category);
      setPlan(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleArticleCompleted = (title: string) => {
    if (completedArticles.includes(title)) {
      setCompletedArticles(completedArticles.filter(item => item !== title));
    } else {
      setCompletedArticles([...completedArticles, title]);
    }
  };

  const handleSaveToKnowledge = async () => {
    if (!plan) return;
    try {
      const user = auth.currentUser;
      const noteId = `niche_site_${Date.now()}`;
      
      const contentMarkdown = `
# Niche Architecture: ${plan.nicheTopic}
**Category**: ${category}
**Target Audience**: ${plan.audienceDemographics}
**Viability Score**: ${plan.viabilityScore}% | **SEO Difficulty**: ${plan.seoDifficulty}

### Viability & SEO Niche Selection Analysis
${plan.nicheSelectionAnalysis}

---

### website Setup & Aesthetics
- **Suggested Domain Aesthetics**: ${plan.websiteSetup.domainAesthetic.join(', ')}
- **CMS/Platform**: ${plan.websiteSetup.webSetupPlatform}
- **Recommended Plugins**: ${plan.websiteSetup.pluginsNeeded.join(', ')}
- **Monthly Upkeep Estimate**: ${plan.websiteSetup.estimatedMonthlyUpkeep}

---

### Content Strategy Roadmap
${plan.articles.map((art, i) => `
#### ${i + 1}. ${art.title}
- **Keywords**: ${art.keywords.join(', ')}
- **Intent**: ${art.intent}
- **Word Count**: ${art.recommendedWordCount} words
- **Brief**: ${art.brief}
`).join('\n')}

---

### Monetization Model Strategy
- **Affiliate Partners**: ${plan.monetizationModel.recommendedAffiliatePrograms.join(', ')}
- **Ad Setup Plan**: ${plan.monetizationModel.adsStrategyDescription}
- **Private Digital Product Offer**: ${plan.monetizationModel.privateDigitalProductIdea}
      `.trim();

      if (user) {
        const path = `users/${user.uid}/knowledge_base/${noteId}`;
        await setDoc(doc(db, `users/${user.uid}/knowledge_base`, noteId), {
          id: noteId,
          title: `Niche Plan: ${plan.nicheTopic}`,
          content: contentMarkdown,
          tags: ["Niche Site Blueprint", category, plan.seoDifficulty],
          source: "Niche Site Planner",
          userId: user.uid,
          createdAt: new Date().toISOString()
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, path));
      }

      // Local fallback
      const cached = JSON.parse(localStorage.getItem('knowledge_base') || '[]');
      cached.push({
        id: noteId,
        title: `Niche Plan: ${plan.nicheTopic}`,
        content: contentMarkdown,
        tags: ["Niche Site Blueprint", category, plan.seoDifficulty],
        source: "Niche Site Planner",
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
Niche Website Plan: ${plan.nicheTopic}
Viability Score: ${plan.viabilityScore}%
SEO Difficulty: ${plan.seoDifficulty}
Audience Focus: ${plan.audienceDemographics}

Selection Analysis:
${plan.nicheSelectionAnalysis}

Articles:
${plan.articles.map((a, idx) => `${idx + 1}. ${a.title} (${a.intent} - ${a.recommendedWordCount}w)\nKeywords: ${a.keywords.join(', ')}\nBrief: ${a.brief}`).join('\n\n')}

Monetization:
- Affiliates: ${plan.monetizationModel.recommendedAffiliatePrograms.join(', ')}
- Advertising: ${plan.monetizationModel.adsStrategyDescription}
- Premium Offer Plan: ${plan.monetizationModel.privateDigitalProductIdea}
    `.trim();

    navigator.clipboard.writeText(bodyText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const generateArticleDraftOutline = async (index: number) => {
    if (!plan) return;
    setGenerationBriefIndex(index);
    setDraftingBrief(true);
    setBriefOutput("");
    try {
      // Lazy call Gemini structure using prompt instruction directly
      const article = plan.articles[index];
      const prompt = `Develop a detailed article outline brief for the title: "${article.title}" based on the keywords: [${article.keywords.join(', ')}] with target intent [${article.intent}]. Offer H2 structure, writing cues, hooks, and affiliate callout locations. Highlight exact placement ideas.`;
      
      const { GoogleGenAI } = await import("@google/genai");
      let apiKey = "";
      try {
        if (typeof process !== "undefined" && process.env) {
          apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY || "";
        }
      } catch (err) {}
      if (!apiKey) {
        apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || "";
      }
      
      if (!apiKey) {
        setBriefOutput("Error: No API key available to generate outline.");
        setDraftingBrief(false);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      const resp = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      setBriefOutput(resp.text || "Draft generated successfully.");
    } catch (err: any) {
      setBriefOutput(`Unable to compile brief automatically: ${err.message || err}`);
    } finally {
      setDraftingBrief(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-6 transition-colors shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-950/50 flex items-center justify-center">
            <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">Niche Content Website Architect</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Validate high-volume niches, construct evergreen content lists, set up platforms, and align high-yield affiliate modules.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Settings */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-md font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-500" /> Blueprint Controller
            </h3>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-gray-400">Quick Presets</label>
              <div className="grid grid-cols-1 gap-1.5">
                {presetNiches.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setTopic(preset.topic);
                      setAudience(preset.audience);
                      setCategory(preset.category);
                    }}
                    className="p-2 text-left text-xs bg-gray-50 dark:bg-deep-800 rounded-lg border border-gray-200 dark:border-deep-700 hover:border-emerald-500 hover:bg-emerald-50/10 text-gray-700 dark:text-gray-300 transition-all flex items-center gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">{preset.topic}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Topic Input */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Niche Domain / Core Topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Backyard organic farming, drone racing, mechanical pens"
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* Target Audience */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Focus Audience</label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g. apartment dwellers, shift workers, students"
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* Category Select */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Topic Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg focus:outline-none focus:border-emerald-500 transition-colors text-gray-800 dark:text-gray-200"
              >
                <option value="Eco-Living & Gardening">Eco-Living & Gardening</option>
                <option value="Tech & Gadgets">Tech & Gadgets</option>
                <option value="Health & Fitness">Health & Fitness</option>
                <option value="Outdoor & Sport">Outdoor & Sport</option>
                <option value="Finance & Estate">Finance & Estate</option>
                <option value="Food & Culinary">Food & Culinary</option>
                <option value="Education & SaaS">Education & SaaS</option>
              </select>
            </div>

            {/* Submit */}
            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-600/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Architecture...
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4" />
                  Generate Site Blueprint
                </>
              )}
            </button>
          </div>
        </div>

        {/* Output & Blueprint Data */}
        <div className="lg:col-span-2">
          {loading && (
            <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
              <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Architecting Passive Niche Blueprint</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">Generating SEO roadmap, analyzing search potential, styling domains, and formulating monetization matrixes...</p>
            </div>
          )}

          {!plan && !loading && (
            <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
              <Globe className="w-16 h-16 text-emerald-500/20 mb-3" />
              <h4 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Configure Your Blueprint</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">Select a preset or input your passion idea. Gemini will compile a full business execution model tailored to recurring ad/affiliate distributions.</p>
              <button 
                onClick={handleGeneratePlan}
                className="px-5 py-2.5 bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/50 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-lg transition-all"
              >
                Generate Default micro-green Project
              </button>
            </div>
          )}

          {plan && !loading && (
            <div className="space-y-6">
              {/* Metric Card */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-4 text-center">
                  <div className="text-xs uppercase font-extrabold text-gray-400 tracking-wider mb-1">Niche Viability</div>
                  <div className="flex items-center justify-center gap-1.5">
                    <TrendingUp className="w-5 h-5 text-emerald-500" />
                    <span className="text-2xl font-black text-gray-900 dark:text-white">{plan.viabilityScore}%</span>
                  </div>
                </div>

                <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-4 text-center">
                  <div className="text-xs uppercase font-extrabold text-gray-400 tracking-wider mb-1">SEO Difficulty</div>
                  <div className={`text-md font-black inline-block px-3 py-1 rounded-full text-xs mt-1 ${
                    plan.seoDifficulty === 'Low' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                    plan.seoDifficulty === 'Medium' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' :
                    'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  }`}>
                    {plan.seoDifficulty} Difficulty
                  </div>
                </div>

                <div className="col-span-2 md:col-span-1 bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-4 flex items-center justify-center gap-2">
                  <button
                    onClick={handleSaveToKnowledge}
                    className="flex-1 py-1.5 px-3 bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg hover:border-emerald-500 text-xs font-bold flex items-center justify-center gap-2 text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
                  >
                    {savedStatus ? (
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Save className="w-3.5 h-3.5 text-emerald-500" />
                    )}
                    {savedStatus ? "Saved!" : "Sync Knowledge"}
                  </button>
                  <button
                    onClick={copyToClipboard}
                    className="p-1.5 bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg hover:border-emerald-500 text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
                    title="Copy full text"
                  >
                    {copiedText ? (
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-emerald-500" />
                    )}
                  </button>
                </div>
              </div>

              {/* Viability Breakdown */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-2">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-emerald-500 flex items-center gap-2">
                  <Layers className="w-4 h-4" /> Viability & Audience Matrix
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-300 leading-relaxed font-mono">Audience Profile: {plan.audienceDemographics}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed pt-2 border-t border-gray-100 dark:border-deep-800">
                  {plan.nicheSelectionAnalysis}
                </p>
              </div>

              {/* Step checklist: Evergreen Content Plan */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-emerald-500 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" /> Evergreen Content Pipeline & Brief Generator
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Implement these foundational keyword structures. Check items off as they are written to monitor progress.</p>
                </div>

                <div className="space-y-3">
                  {plan.articles.map((article, index) => {
                    const isCompleted = completedArticles.includes(article.title);
                    return (
                      <div 
                        key={index} 
                        className={`p-4 rounded-lg border transition-all ${
                          isCompleted 
                            ? 'bg-emerald-500/5 border-emerald-500/20 opacity-80' 
                            : 'bg-gray-50 dark:bg-deep-950/20 border-gray-200 dark:border-deep-800'
                        }`}
                      >
                        <div className="flex items-start gap-3 justify-between">
                          <div className="flex gap-2.5 items-start">
                            <button 
                              onClick={() => toggleArticleCompleted(article.title)}
                              className="mt-0.5 text-gray-400 hover:text-emerald-500 transition-colors"
                            >
                              {isCompleted ? (
                                <CheckSquare className="w-4.5 h-4.5 text-emerald-500" />
                              ) : (
                                <Square className="w-4.5 h-4.5" />
                              )}
                            </button>
                            <div>
                              <h5 className={`text-sm font-bold leading-snug ${isCompleted ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                                {article.title}
                              </h5>
                              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wide rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                  {article.intent} Target
                                </span>
                                <span className="text-[10px] text-gray-400 border-l border-gray-200 dark:border-deep-700 pl-2">
                                  {article.recommendedWordCount} Words
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => generateArticleDraftOutline(index)}
                            disabled={draftingBrief}
                            className="px-2.5 py-1 text-[10px] bg-emerald-600/10 hover:bg-emerald-600 text-emerald-600 dark:text-emerald-400 hover:text-white font-bold rounded-md transition-all border border-emerald-500/30 flex items-center gap-1 shrink-0"
                          >
                            <Sparkles className="w-3 h-3" /> Outline
                          </button>
                        </div>

                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-2.5 font-sans leading-relaxed">
                          {article.brief}
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          <span className="text-[10px] font-bold text-gray-400 mr-1 uppercase">Keywords:</span>
                          {article.keywords.map((kw, kIdx) => (
                            <span key={kIdx} className="px-1.5 py-0.5 rounded text-[10px] bg-gray-200 dark:bg-deep-800 text-gray-600 dark:text-gray-300 font-mono">
                              {kw}
                            </span>
                          ))}
                        </div>

                        {/* Expandable brief loader */}
                        {generationBriefIndex === index && (
                          <div className="mt-4 pt-3 border-t border-dashed border-gray-200 dark:border-deep-800 space-y-2">
                            <h6 className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-500 flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5" /> Live Content Blueprint Draft
                            </h6>
                            {draftingBrief ? (
                              <div className="flex items-center gap-2 py-3 text-xs text-gray-500">
                                <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                                <span>Generating structured writing tags...</span>
                              </div>
                            ) : (
                              <div className="bg-gray-100 dark:bg-deep-950 p-3 rounded text-xs select-all text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono leading-relaxed max-h-[300px] overflow-y-auto border border-gray-200 dark:border-deep-900">
                                {briefOutput}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Website Setup & Platform specs */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-emerald-500 flex items-center gap-2">
                  <Layers className="w-4 h-4" /> Technical Setup & Architecture
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-black text-gray-400">Recommended Domain Brand Style</label>
                    <div className="flex flex-wrap gap-1.5">
                      {plan.websiteSetup.domainAesthetic.map((dmn, dIdx) => (
                        <span key={dIdx} className="px-2 py-1 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs font-bold font-mono rounded-lg border border-emerald-500/10">
                          {dmn}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-black text-gray-400">Hosting CMS Stack</label>
                    <p className="text-xs text-gray-800 dark:text-gray-300 font-sans">{plan.websiteSetup.webSetupPlatform}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-150 dark:border-deep-800">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-black text-gray-400">Action Essential Plugins / Ecosystem</label>
                    <p className="text-xs text-gray-600 dark:text-gray-300 font-sans leading-relaxed">
                      {plan.websiteSetup.pluginsNeeded.join(', ')}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-black text-gray-400">Required Financial Upkeep Cost</label>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-extrabold font-mono text-md">{plan.websiteSetup.estimatedMonthlyUpkeep}</p>
                  </div>
                </div>
              </div>

              {/* Monetization Engine */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-emerald-500 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> High-Yield Monetization Integration
                </h4>

                <div className="space-y-3">
                  <div className="p-3 bg-gray-50 dark:bg-deep-950/20 rounded-lg border border-gray-150 dark:border-deep-800">
                    <span className="text-[10px] uppercase font-extrabold text-emerald-500 tracking-widest block mb-1">Recommended Affiliate Networks</span>
                    <ul className="list-disc list-inside text-xs text-gray-700 dark:text-gray-300 space-y-1">
                      {plan.monetizationModel.recommendedAffiliatePrograms.map((aff, aIdx) => (
                        <li key={aIdx}>{aff}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-deep-950/20 rounded-lg border border-gray-150 dark:border-deep-800">
                    <span className="text-[10px] uppercase font-extrabold text-emerald-500 tracking-widest block mb-1">Ad Network Ingestion & Strategy</span>
                    <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-sans">
                      {plan.monetizationModel.adsStrategyDescription}
                    </p>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-deep-950/20 rounded-lg border border-gray-150 dark:border-deep-800">
                    <span className="text-[10px] uppercase font-extrabold text-emerald-500 tracking-widest block mb-1">Premium Private Digital Product Offer</span>
                    <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-sans">
                      {plan.monetizationModel.privateDigitalProductIdea}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NicheSitePlanner;
