import React, { useState } from 'react';
import { generateSkillProductizationPlan } from '../services/gemini';
import { SkillProductizationPlan } from '../types';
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
  DollarSign, 
  Hammer,
  TrendingUp,
  Sliders,
  CheckSquare,
  Square,
  Mail,
  ShieldCheck
} from 'lucide-react';

const presetExperts = [
  { skills: "React Native Mobile Engineering & UI Tuning", format: "Template Pack" as const },
  { skills: "Copywriting for High-Converting SaaS Landing Pages", format: "E-Book" as const },
  { skills: "Financial Auditing & P&L Planning for Freelancers", format: "Masterclass / Mini-Course" as const },
  { skills: "SQL Query Performance Tuning & Analytics", format: "Automated Service" as const }
];

const SkillProductizer: React.FC = () => {
  const [skills, setSkills] = useState<string>("Figma Design & component Architecture");
  const [format, setFormat] = useState<'E-Book' | 'Masterclass / Mini-Course' | 'Template Pack' | 'Automated Service'>("Template Pack");
  const [loading, setLoading] = useState<boolean>(false);
  const [plan, setPlan] = useState<SkillProductizationPlan | null>(null);
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [savedStatus, setSavedStatus] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  const handleGeneratePlan = async () => {
    if (!skills) return;
    setLoading(true);
    setPlan(null);
    setCompletedModules([]);
    try {
      const result = await generateSkillProductizationPlan(skills, format);
      setPlan(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleModuleCompleted = (title: string) => {
    if (completedModules.includes(title)) {
      setCompletedModules(completedModules.filter(item => item !== title));
    } else {
      setCompletedModules([...completedModules, title]);
    }
  };

  const handleSaveToKnowledge = async () => {
    if (!plan) return;
    try {
      const user = auth.currentUser;
      const noteId = `skill_product_${Date.now()}`;
      
      const contentMarkdown = `
# Skill Productization blueprint: ${plan.productTitle}
**Core Skills automated**: ${plan.coreSkills}
**Format Choice**: ${plan.formatPreference}
**Target value Proposition**: ${plan.valueProposition}

---

### Product Curriculum / Modular Structure
${plan.curriculumOrStructure.map((sec, idx) => `
#### Module ${idx + 1}: ${sec.sectionTitle}
- ${sec.contents.join('\n- ')}
`).join('\n')}

---

### Operational Checklist & Toolkit
${plan.productionChecklist.map(itm => `- **${itm.toolName}** (${itm.purpose}) - *Est: ${itm.estimatedTimeHours} hrs*`).join('\n')}

---

### Fees & Selling Platform Matrix
${plan.feeMatrixAndPlatforms.map(plat => `- **${plat.platformName}** (Fees: ${plat.typicalFees}) | Match: ${plat.audienceMatch}`).join('\n')}

---

### Lead Magnet & Outreach Launch Funnel
- **Magnet Proposal**: ${plan.leadMagnetAndEmailSeq.magnetIdea}
- **Subject line suggestion**: "${plan.leadMagnetAndEmailSeq.subjectLine}"
- **Launch Email Strategy**: ${plan.leadMagnetAndEmailSeq.emailOutline}
      `.trim();

      if (user) {
        const path = `users/${user.uid}/knowledge_base/${noteId}`;
        await setDoc(doc(db, `users/${user.uid}/knowledge_base`, noteId), {
          id: noteId,
          title: `Product Blueprint: ${plan.productTitle}`,
          content: contentMarkdown,
          tags: ["Skill Productizer", plan.formatPreference, "Automation"],
          source: "Skill Productizer",
          userId: user.uid,
          createdAt: new Date().toISOString()
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, path));
      }

      // Local fallback
      const cached = JSON.parse(localStorage.getItem('knowledge_base') || '[]');
      cached.push({
        id: noteId,
        title: `Product Blueprint: ${plan.productTitle}`,
        content: contentMarkdown,
        tags: ["Skill Productizer", plan.formatPreference, "Automation"],
        source: "Skill Productizer",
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
Skill Productization Blueprint: ${plan.productTitle}
Core Skills: ${plan.coreSkills}
Preferred Format: ${plan.formatPreference}
Value Proposition: ${plan.valueProposition}

Modular Blueprint:
${plan.curriculumOrStructure.map((c, i) => `Module ${i+1}. ${c.sectionTitle}\n- ${c.contents.join('\n- ')}`).join('\n\n')}

Production Checklist:
${plan.productionChecklist.map(p => `- ${p.toolName} (${p.purpose}) - ${p.estimatedTimeHours} hours`).join('\n')}

Platform Fee Matrix:
${plan.feeMatrixAndPlatforms.map(f => `- ${f.platformName} (${f.typicalFees}): ${f.audienceMatch}`).join('\n')}

Launch funnel:
Lead Magnet: ${plan.leadMagnetAndEmailSeq.magnetIdea}
Subject: ${plan.leadMagnetAndEmailSeq.subjectLine}
Outline: ${plan.leadMagnetAndEmailSeq.emailOutline}
    `.trim();

    navigator.clipboard.writeText(bodyText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-6 transition-colors shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-950/50 flex items-center justify-center">
            <Hammer className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">Professional Skill Automator & Productizer</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Transform your active, hourly professional skills into automated digital products and recurring asset-driven streams.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-md font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-500" /> Configuration Box
            </h3>

            {/* Presets */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-gray-400">Skill Presets</label>
              <div className="grid grid-cols-1 gap-1.5">
                {presetExperts.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSkills(preset.skills);
                      setFormat(preset.format);
                    }}
                    className="p-2 text-left text-xs bg-gray-50 dark:bg-deep-800 rounded-lg border border-gray-200 dark:border-deep-700 hover:border-indigo-500 hover:bg-indigo-50/10 text-gray-700 dark:text-gray-300 transition-all flex items-center gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">{preset.skills} ({preset.format})</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Skills */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Your Expertise / Skills</label>
              <textarea
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                rows={3}
                placeholder="e.g. UX auditing, Python scripts, legal contract review, guitar fundamentals"
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
              />
            </div>

            {/* Format Selection */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Product Format Choice</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
                className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors text-gray-800 dark:text-gray-200"
              >
                <option value="Template Pack">Template Pack (Notion, Figma, Sheets)</option>
                <option value="E-Book">E-Book (Guide, Resource Checklist)</option>
                <option value="Masterclass / Mini-Course">Masterclass / Mini-Course (Asynchronous Training)</option>
                <option value="Automated Service">Automated / Productized Fixed Service</option>
              </select>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Productizing Assets...
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4" />
                  Convert Skill to Asset
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Desk */}
        <div className="lg:col-span-2">
          {loading && (
            <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Synthesizing Productization Blueprint</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">Generating product titles, compiling curriculum blocks, calculating platform fee structures, and drafting outreach blueprints...</p>
            </div>
          )}

          {!plan && !loading && (
            <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
              <Hammer className="w-16 h-16 text-indigo-500/20 mb-3" />
              <h4 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Build Your Asset Engine</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">Select or enter your active skill stack. Gemini will devise a structured, automated productized monetization asset list that runs asynchronously.</p>
              <button 
                onClick={handleGeneratePlan}
                className="px-5 py-2.5 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/50 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-lg transition-all"
              >
                Synthesize Code-Auditing Asset Pack Blueprint
              </button>
            </div>
          )}

          {plan && !loading && (
            <div className="space-y-6">
              {/* Stats Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-4 flex flex-col justify-center">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Product Stream Format</span>
                  <span className="text-sm font-black text-indigo-600 dark:text-indigo-400 mt-1">{plan.formatPreference}</span>
                </div>

                <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-4 flex flex-col justify-center">
                  <span className="text-[10px] uppercase font-bold text-gray-400 font-mono">Launch Status Readiness</span>
                  <span className="text-xs font-bold text-emerald-500 mt-1 flex items-center gap-1">
                    <ShieldCheck className="w-4.5 h-4.5" /> High Feasibility
                  </span>
                </div>

                <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-4 flex items-center justify-center gap-2">
                  <button
                    onClick={handleSaveToKnowledge}
                    className="flex-1 py-1.5 px-3 bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg hover:border-indigo-500 text-xs font-bold flex items-center justify-center gap-2 text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
                  >
                    {savedStatus ? (
                      <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />
                    ) : (
                      <Save className="w-3.5 h-3.5 text-indigo-500" />
                    )}
                    {savedStatus ? "Saved!" : "Sync Knowledge"}
                  </button>
                  <button
                    onClick={copyToClipboard}
                    className="p-1.5 bg-gray-50 dark:bg-deep-800 border border-gray-200 dark:border-deep-700 rounded-lg hover:border-indigo-500 text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
                    title="Copy full text"
                  >
                    {copiedText ? (
                      <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-indigo-500" />
                    )}
                  </button>
                </div>
              </div>

              {/* Identity Pitch */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-2">
                <span className="text-[10px] uppercase font-bold text-indigo-500 block tracking-wider">Concept Proposal</span>
                <h4 className="text-md font-extrabold text-gray-900 dark:text-white leading-snug">{plan.productTitle}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">Expertise Target: {plan.coreSkills}</p>
                <div className="p-3 bg-indigo-500/5 rounded-lg text-sm text-gray-700 dark:text-gray-300 italic border-l border-indigo-500 mt-2">
                  " {plan.valueProposition} "
                </div>
              </div>

              {/* Curriculum Checklist */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-indigo-500 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" /> Curriculum Outline / Pack Contents Checklist
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Implement these sections to build out your digital deliverables. Complete them sequentially.</p>
                </div>

                <div className="space-y-3">
                  {plan.curriculumOrStructure.map((module, mIdx) => {
                    const isCompleted = completedModules.includes(module.sectionTitle);
                    return (
                      <div 
                        key={mIdx}
                        className={`p-4 rounded-xl border transition-all ${
                          isCompleted 
                            ? 'bg-indigo-500/5 border-indigo-500/20 opacity-80' 
                            : 'bg-gray-50 dark:bg-deep-950/20 border-gray-200 dark:border-deep-800'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <button 
                            onClick={() => toggleModuleCompleted(module.sectionTitle)}
                            className="mt-0.5 text-gray-400 hover:text-indigo-500 transition-colors"
                          >
                            {isCompleted ? (
                              <CheckSquare className="w-4.5 h-4.5 text-indigo-500" />
                            ) : (
                              <Square className="w-4.5 h-4.5" />
                            )}
                          </button>
                          <div className="space-y-2 flex-grow">
                            <h5 className={`text-sm font-bold leading-normal ${isCompleted ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                              Mod {mIdx + 1}: {module.sectionTitle}
                            </h5>
                            <ul className="list-disc list-inside text-xs text-gray-600 dark:text-gray-350 space-y-1 bg-white/50 dark:bg-deep-900/40 p-2.5 rounded-lg border border-gray-150 dark:border-deep-800/50">
                              {module.contents.map((cnt, cIdx) => (
                                <li key={cIdx}>{cnt}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Toolkit & Production Checklist */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-3">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-indigo-500 flex items-center gap-2">
                  <Hammer className="w-4 h-4" /> Creator Toolkit & Est. Production Checklist
                </h4>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-deep-800">
                        <th className="py-2.5 uppercase text-[10px] text-gray-400 font-extrabold">Tool/Software</th>
                        <th className="py-2.5 uppercase text-[10px] text-gray-400 font-extrabold pl-4">Purpose</th>
                        <th className="py-2.5 uppercase text-[10px] text-gray-400 font-extrabold text-right">Hours Est.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plan.productionChecklist.map((tool, tIdx) => (
                        <tr key={tIdx} className="border-b border-gray-100 dark:border-deep-900/60 font-sans">
                          <td className="py-2.5 font-bold text-gray-900 dark:text-white font-mono">{tool.toolName}</td>
                          <td className="py-2.5 text-gray-600 dark:text-gray-350 pl-4">{tool.purpose}</td>
                          <td className="py-2.5 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">{tool.estimatedTimeHours} hrs</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Fee Matrix & Platforms */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-3">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-indigo-500 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> Marketplaces & Selling Platform Matrix
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {plan.feeMatrixAndPlatforms.map((plat, pIdx) => (
                    <div key={pIdx} className="p-3 bg-gray-50 dark:bg-deep-950/25 rounded-lg border border-gray-150 dark:border-deep-800">
                      <span className="text-xs font-black text-gray-900 dark:text-white font-mono block mb-1">{plat.platformName}</span>
                      <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold mb-1 border-t border-gray-250 py-1">
                        Fee Ratio: {plat.typicalFees}
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-300 leading-normal">{plat.audienceMatch}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Outreach Lead Funnel */}
              <div className="bg-white dark:bg-deep-900 border border-gray-200 dark:border-deep-700 rounded-xl p-5 shadow-sm space-y-4">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider text-indigo-500 flex items-center gap-2">
                  <Mail className="w-4 h-4" /> Lead Magnet & Outreach Funnel
                </h4>

                <div className="space-y-3">
                  <div className="p-3 bg-gray-50 dark:bg-deep-950/20 rounded-lg border border-gray-150 dark:border-deep-800 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-indigo-500 block">Recommended Premium Freebie Idea</span>
                    <p className="text-xs text-gray-700 dark:text-gray-300 font-sans leading-relaxed">
                      {plan.leadMagnetAndEmailSeq.magnetIdea}
                    </p>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-deep-950/20 rounded-lg border border-gray-150 dark:border-deep-800 space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-indigo-500 block">Lead Email Sequence (Subject / Outline)</span>
                    <div className="bg-white dark:bg-deep-950 p-3 rounded-lg border border-gray-250 font-mono text-xs text-gray-800 dark:text-gray-300">
                      <div className="font-extrabold text-indigo-600 dark:text-indigo-400 mb-1">
                        Subject: "{plan.leadMagnetAndEmailSeq.subjectLine}"
                      </div>
                      <div className="whitespace-pre-line text-gray-600 dark:text-gray-300 text-xs leading-relaxed pt-2 border-t border-gray-100 dark:border-deep-900 mt-2">
                        {plan.leadMagnetAndEmailSeq.emailOutline}
                      </div>
                    </div>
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

export default SkillProductizer;
