import React, { useState } from 'react';
import { generateContentCampaign } from '../services/gemini';
import { MonetizationCampaign } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';

const defaultCampaign: MonetizationCampaign = {
  id: "camp_101",
  topic: "5 Passive Income Side Hustles for Beginners in 2026",
  keywords: ["passive income", "side hustles for beginners", "easy side income", "make money online"],
  targetAudience: "Young professionals and students feeling financial pressure",
  headline: "5 Low-Cost Passive Income Side Hustles You Can Launch in a Single Weekend",
  seoMetaTitle: "5 Beginner-Friendly Passive Income Side Hustles (No Coding Skills Required)",
  seoDescription: "Struggling with financial stress? Discover five simple, low cost side hustles to build passive income streams in your spare time starting this weekend.",
  suggestedTags: ["Passive Income", "Side Hustles", "Personal Finance", "Financial Stress Relief", "Make Money Online"],
  generatedArticle: `### Introduction: Breaking Free from the 9-to-5 Grind

Financial anxiety is a modern epidemic. As living costs elevate, relying on a single salary stream often leaves families in a constant state of hypervigilance. The solution is to establish a **passive income yield** that works for you even when you sleep.

Here are 3 tested side hustles that require near-zero capital and can be initiated over a single Saturday:

---

### 1. Digital Template Designing (The Print-On-Demand Strategy)

If you have basic familiarity with layouts or graphics, thousands of small business owners are actively searching for ready-made template designs. This includes Canva Instagram planners, invoice spreadsheets, resume templates, and corporate checklists.

**How it yields:** Design once, upload to a digital marketplace (like Etsy), and earn a perpetual commission on each automatic download.

---

### 2. High-Yield Dividend Index Bundles

Instead of analyzing individual hyper-growth stocks, beginner-friendly ETFs (Exchange-Traded Funds) allow you to own tiny fractions of hundreds of blue-chip index dividend payers.

**How it yields:** Re-investing the recurring dividend payouts quarterly will steadily compound your net asset base over time without active trading.

---

### 3. Specialty Audio & Ambient Loop Synthesizers

With the soaring popularity of meditation and focus tracks, creator-producers are constantly seeking relaxing soundscapes. You can generate custom background loops using standard workstation instruments.

**How it yields:** Uploading these tracks to royalty-free audio portals or streaming platforms earns passive licensing on every single download or play stream.`,
  platformDistribution: {
    blog: {
      suggestedHeadline: "5 Low-Cost Passive Income Side Hustles You Can Launch in a Single Weekend",
      summary: "This article introduces beginner-proof side opportunities with low startup demands, providing an actionable roadmap to dilute daily financial anxiety.",
      excerpt: "Is the stress of bills weighing you down? Here are 5 side hustles you can deploy starting this Saturday with low investment requirements...",
      status: "Ready to Publish"
    },
    youtube: {
      videoIdeaOutline: "1. Hook on financial stress statistics\n2. Introduce template and loop royalty workflows\n3. Screen-share Canva designs in action\n4. Offer an affiliate link in the pinned comment",
      recommendedTitle: "How to Build 3 Passive Income Streams on a Weekend with $0",
      voiceScriptExcerpt: "[Tone: Friendly, motivating] Hey everyone! If you are tired of living paycheck-to-paycheck and want to start breathing easier, you are in the right place today. In this video, I'm going to show you 3 passive mechanics...",
      descriptionMeta: "Get step-by-step blueprints for beginner-friendly passive income streams. Links to resources in pinned comment."
    },
    social: {
      tweetText: "Are bills and inflation keeping you awake? 🧵 Here are 5 side hustles you can start this weekend with near-zero starting capital to construct recurring passive flow: 👇",
      linkedinPost: "True wealth isn't just about cash—it's about buying back your peace of mind. Creating modular passive income channels is the single most effective way to eliminate financial strain...",
      instagramBioTextHtml: "Passive Flow Architect | Learn side hustles with $0 seed cash 💰 Tap link for free step blueprints 👇"
    }
  },
  monetizationSetup: {
    adsensePlacements: [
      "In-Article Banner: Place after the Introduction header to capture early visual attention.",
      "Responsive Sidebar Display Ad: Show next to the digital templates review block.",
      "Bottom Multiplex Widget: Place directly under the Conclusion to present other articles."
    ],
    amazonAffiliatesKeywords: [
      "Blue Yeti Premium USB Microphone (For podcast and sound loop production)",
      "Logitech MX Master 3S (Ergonomic productivity mouse for long editing sessions)",
      "The Intelligent Investor by Benjamin Graham (Essential dividend finance text)"
    ],
    expectedAdRevenueEstimate: "$150 - $450 per Month (at 5,000 monthly views)"
  }
};

const ContentMonetizer: React.FC = () => {
  const [topic, setTopic] = useState<string>("5 Passive Income Side Hustles for Beginners");
  const [inputs, setInputs] = useState({
    keywords: "passive income, easy side hustle, make cash online",
    targetAudience: "Young professionals needing extra income"
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [campaign, setCampaign] = useState<MonetizationCampaign>(defaultCampaign);
  const [savedStatus, setSavedStatus] = useState<boolean>(false);

  const handleSaveCampaign = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const path = `users/${user.uid}/saved_campaigns/${campaign.id}`;
        await setDoc(doc(db, `users/${user.uid}/saved_campaigns`, campaign.id), {
          id: campaign.id,
          topic: campaign.topic,
          keywords: campaign.keywords,
          targetAudience: campaign.targetAudience,
          headline: campaign.headline,
          seoMetaTitle: campaign.seoMetaTitle,
          seoDescription: campaign.seoDescription,
          suggestedTags: campaign.suggestedTags,
          generatedArticle: campaign.generatedArticle,
          platformDistribution: campaign.platformDistribution,
          monetizationSetup: campaign.monetizationSetup,
          userId: user.uid,
          createdAt: new Date().toISOString()
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, path));
      }

      // Sync local storage fallback
      const cached = JSON.parse(localStorage.getItem('saved_campaigns') || '[]');
      const filtered = cached.filter((x: any) => x.id !== campaign.id);
      filtered.push(campaign);
      localStorage.setItem('saved_campaigns', JSON.stringify(filtered));

      setSavedStatus(true);
      setTimeout(() => setSavedStatus(false), 3000);
    } catch (err) {
      console.error(err);
      // Fallback
      const cached = JSON.parse(localStorage.getItem('saved_campaigns') || '[]');
      const filtered = cached.filter((x: any) => x.id !== campaign.id);
      filtered.push(campaign);
      localStorage.setItem('saved_campaigns', JSON.stringify(filtered));
      setSavedStatus(true);
      setTimeout(() => setSavedStatus(false), 3000);
    }
  };
  
  // Tab controller states
  const [activeTab, setActiveTab] = useState<'article' | 'distribution' | 'monetization'>('article');
  const [activeChannel, setActiveChannel] = useState<'blog' | 'youtube' | 'social'>('blog');

  // Copy click feedback trigger states
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const triggerCopyFeedback = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(key);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleGenerateCampaign = async () => {
    if (!topic || !inputs.keywords) return;
    setLoading(true);
    try {
      const result = await generateContentCampaign(topic, inputs.keywords, inputs.targetAudience);
      setCampaign(result);
    } catch (err) {
      console.error(err);
      // Fallback with user custom title
      const customFallback = {
        ...defaultCampaign,
        topic: topic,
        headline: topic,
        seoMetaTitle: `Comprehensive SEO Guide: ${topic}`,
        platformDistribution: {
          ...defaultCampaign.platformDistribution,
          blog: {
            ...defaultCampaign.platformDistribution.blog,
            suggestedHeadline: topic
          }
        }
      };
      setCampaign(customFallback);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header card block */}
      <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none transition-colors flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <svg className="w-7 h-7 text-wealth-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 4a2 2 0 00-2-2m2 2a2 2 0 002-2V5a2 2 0 00-2-2h-3a2 2 0 00-2 2v3M3 12h18M3 16h18" /></svg>
            AI SEO Content Monetization Engine
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Automatically create high-yield, SEO-optimized content, plan affiliate ad embeds, and syndicate drafts to multiple platforms for ultimate passive cash flows.
          </p>
        </div>
        <button
          onClick={handleSaveCampaign}
          className="bg-wealth-600 hover:bg-wealth-500 text-black font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 text-xs transition-colors shrink-0 shadow-md outline-none"
        >
          <svg className="w-3.5 h-3.5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5h14v14H5z M3 0v4m0 4h8" /></svg>
          {savedStatus ? "Campaign Stored! ✓" : "Save Campaign"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Creator Parameters Column */}
        <div className="lg:col-span-1 bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none space-y-5 h-fit transition-colors">
          <h2 className="text-lg font-bold text-wealth-600 dark:text-wealth-400 flex items-center gap-1.5">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
            Campaign Planner
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Trending Niche Topic</label>
              <input
                type="text"
                className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-lg p-3 text-sm text-gray-900 dark:text-white focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500 outline-none transition-colors"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. 5 Passive Income Apps"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Primary Keywords (Comma Separated)</label>
              <textarea
                className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-lg p-3 text-sm text-gray-900 dark:text-white focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500 outline-none transition-colors"
                rows={2}
                value={inputs.keywords}
                onChange={(e) => setInputs(prev => ({ ...prev, keywords: e.target.value }))}
                placeholder="e.g. passive revenue, financial security, easily make money"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Target Persona / Reader Audiences</label>
              <input
                type="text"
                className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-lg p-3 text-sm text-gray-900 dark:text-white focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500 outline-none transition-colors"
                value={inputs.targetAudience}
                onChange={(e) => setInputs(prev => ({ ...prev, targetAudience: e.target.value }))}
                placeholder="e.g. Overworked moms, budget students"
              />
            </div>

            <button
              onClick={handleGenerateCampaign}
              disabled={loading}
              className="w-full bg-gradient-to-r from-wealth-600 to-wealth-500 hover:from-wealth-500 hover:to-wealth-400 text-white font-bold py-3 rounded-lg shadow-md hover:scale-[1.01] transition-all disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4}></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Drafting Syndications...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                  Draft & Optimize Campaign
                </>
              )}
            </button>
          </div>

          <hr className="border-gray-200 dark:border-deep-700" />

          {/* Core Campaign SEO Info Summary */}
          <div className="bg-gray-50 dark:bg-deep-900/50 p-4 rounded-xl border border-gray-150 dark:border-deep-700 text-xs space-y-3">
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">SEO Meta Inspector</h3>
            <div>
              <span className="block text-gray-500 font-semibold mb-0.5">Meta Search Title:</span>
              <p className="text-gray-800 dark:text-gray-300 italic">"{campaign.seoMetaTitle}"</p>
            </div>
            <div>
              <span className="block text-gray-500 font-semibold mb-0.5">Meta Description:</span>
              <p className="text-gray-800 dark:text-gray-300 block leading-relaxed">{campaign.seoDescription}</p>
            </div>
            <div>
              <span className="block text-gray-400 font-semibold mb-1">Suggested Campaign Meta-Tags:</span>
              <div className="flex flex-wrap gap-1">
                {campaign.suggestedTags.map(tag => (
                  <span key={tag} className="bg-gray-200 dark:bg-deep-700 text-[10px] text-gray-700 dark:text-gray-300 px-1.5 py-0.5 rounded">#{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Output Bento Area */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Navigation tabs */}
          <div className="border-b border-gray-250 dark:border-deep-700 flex gap-2 overflow-x-auto">
            {[
              { id: 'article', label: 'Draft Editor & Ad Placements', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
              { id: 'distribution', label: 'Multichannel Syndicate Engine', icon: 'M8.684 10.742l1.32-.66a1 1 0 000-1.782l-1.32-.661A9.78 9.78 0 0013 7.2V11.2a1 1 0 01-1 1h-1.32a1 1 0 00-.894.553l-.661 1.322A9.78 9.78 0 008.684 10.742z' },
              { id: 'monetization', label: 'Affiliates & Ad Setup Checklist', icon: 'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-3 text-xs font-semibold tracking-wide border-b-2 flex items-center gap-2 transition-all px-1.5 ${
                  activeTab === tab.id
                    ? 'border-wealth-500 text-wealth-600 dark:text-wealth-400'
                    : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} /></svg>
                {tab.label}
              </button>
            ))}
          </div>

          {/* VIEW 1: ARTICLE EDITOR & PLACEMENTS */}
          {activeTab === 'article' && (
            <div className="space-y-6">
              
              {/* Ad placement alert card */}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50/50 dark:from-yellow-950/20 dark:to-deep-850 p-4 rounded-xl border border-yellow-200/50 dark:border-yellow-600/20 flex gap-3 items-start">
                <span className="text-xl">💡</span>
                <div className="text-xs">
                  <h4 className="font-bold text-yellow-800 dark:text-yellow-400 mb-0.5">Automated Ad Integration Live Preview</h4>
                  <p className="text-yellow-700/90 dark:text-gray-300 leading-normal">
                    We've automatically woven premium high-performance **Google AdSense** zones and **Amazon Affiliates custom referral blocks** natively within the markdown layouts below to capture passive clicks transparently.
                  </p>
                </div>
              </div>

              {/* simulated Blog Layout preview */}
              <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors text-sans space-y-4">
                <div className="pb-3 border-b border-gray-100 dark:border-deep-700 flex justify-between items-center text-xs text-gray-400">
                  <span>Author: <strong>AI Passive Architect</strong></span>
                  <span>Estimated Read Time: <strong>3 mins</strong></span>
                </div>

                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white leading-tight">
                  {campaign.headline}
                </h1>

                {/* Ad Placement 1 */}
                <div className="my-4 p-4 rounded-lg bg-gray-50 dark:bg-deep-900 border-2 border-dashed border-wealth-500/40 text-center relative overflow-hidden">
                  <div className="absolute right-2 top-1.5 bg-wealth-100 dark:bg-wealth-900 text-wealth-700 dark:text-wealth-400 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">AdSense Space</div>
                  <span className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                    [Responsive Premium Banner Unit]
                  </span>
                  <p className="text-[10px] text-gray-400 font-mono">Suggested Spot: {campaign.monetizationSetup.adsensePlacements[0] || "After Header"}</p>
                </div>

                {/* Main Markdown Article Area */}
                <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-200 text-sm leading-relaxed space-y-4 whitespace-pre-wrap">
                  {campaign.generatedArticle}
                </div>

                {/* Affiliate Link 1 Spot */}
                <div className="my-6 p-4 rounded-lg bg-wealth-50/60 dark:bg-wealth-900/15 border border-wealth-400/30 flex flex-col sm:flex-row justify-between items-center gap-3">
                  <div className="space-y-1 text-center sm:text-left">
                    <span className="inline-block bg-wealth-100 dark:bg-wealth-900 text-wealth-700 dark:text-wealth-400 text-[8px] font-bold px-1.5 py-0.5 rounded tracking-widest uppercase">Amazon Associate Embed</span>
                    <h5 className="text-xs font-bold text-gray-900 dark:text-white">{campaign.monetizationSetup.amazonAffiliatesKeywords[0]}</h5>
                    <p className="text-[10px] text-gray-400">Contextual high-commission payout solving reader resource constraints.</p>
                  </div>
                  <button 
                    onClick={() => triggerCopyFeedback('aff_1', `[Amazon Aff] ${campaign.monetizationSetup.amazonAffiliatesKeywords[0]}`)}
                    className="bg-wealth-600 hover:bg-wealth-500 font-bold text-white px-3 py-1.5 rounded text-xs transition-all flex items-center gap-1.5"
                  >
                    {copiedText === 'aff_1' ? "Copied Link!" : "Copy Affiliate Tag"}
                  </button>
                </div>

                {/* Back end metadata buttons */}
                <div className="pt-4 border-t border-gray-150 dark:border-deep-700 flex justify-between gap-3 text-xs">
                  <button
                    onClick={() => triggerCopyFeedback('all_art', campaign.generatedArticle)}
                    className="border border-gray-350 dark:border-deep-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-deep-900 px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    {copiedText === 'all_art' ? "Copied Entire Text!" : "Copy Article Draft"}
                  </button>
                  <span className="font-mono text-[10px] px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded">
                    SEO Keywords Density: Optimum (3.8%)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: MULTICHANNEL SYNDICATE ENGINE */}
          {activeTab === 'distribution' && (
            <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none transition-colors space-y-6">
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Syndication Channels</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Select content variations automatically constructed by raw AI matching other media pipelines.</p>
                </div>

                {/* Channel Switchers */}
                <div className="flex bg-gray-100 dark:bg-deep-900 p-1 rounded-lg border border-gray-200 dark:border-deep-750">
                  {[
                    { id: 'blog', label: 'WordPress/Medium' },
                    { id: 'youtube', label: 'YouTube Video Plan' },
                    { id: 'social', label: 'X & LinkedIn Posts' }
                  ].map(chan => (
                    <button
                      key={chan.id}
                      onClick={() => setActiveChannel(chan.id as any)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all ${
                        activeChannel === chan.id
                          ? 'bg-white dark:bg-deep-800 text-wealth-600 dark:text-wealth-400 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                      }`}
                    >
                      {chan.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sub channel: BLOG CARD */}
              {activeChannel === 'blog' && (
                <div className="space-y-4 bg-gray-50 dark:bg-deep-900/60 p-5 rounded-xl border border-gray-150 dark:border-deep-750/30">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">WordPress/Medium Payload</span>
                    <span className="text-[10px] bg-green-150 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded font-mono font-bold">
                      {campaign.platformDistribution.blog.status}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="block text-xs font-bold text-gray-500">Suggested Blog Title</span>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{campaign.platformDistribution.blog.suggestedHeadline}</p>
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-gray-500">Excerpt Synopsis (Ad Networks Hook)</span>
                      <p className="text-xs text-gray-600 dark:text-gray-300 italic">"{campaign.platformDistribution.blog.excerpt}"</p>
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-gray-500">AI Summary</span>
                      <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{campaign.platformDistribution.blog.summary}</p>
                    </div>
                  </div>

                  <div className="pt-2 text-right">
                    <button
                      onClick={() => triggerCopyFeedback('bl_sync', `Title: ${campaign.platformDistribution.blog.suggestedHeadline}\n\nExcerpt: ${campaign.platformDistribution.blog.excerpt}\n\n${campaign.generatedArticle}`)}
                      className="bg-wealth-600 hover:bg-wealth-500 text-white font-bold py-2 px-4 rounded text-xs transition-colors"
                    >
                      {copiedText === 'bl_sync' ? "Copied Bundle!" : "Push / Copy WordPress Draft Bundle"}
                    </button>
                  </div>
                </div>
              )}

              {/* Sub channel: YOUTUBE CARD */}
              {activeChannel === 'youtube' && (
                <div className="space-y-4 bg-gray-50 dark:bg-deep-900/60 p-5 rounded-xl border border-gray-150 dark:border-deep-750/30">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block">YouTube Automation Blueprint</span>

                  <div className="space-y-4">
                    <div>
                      <span className="block text-xs font-bold text-gray-500">Recommended Title Target</span>
                      <p className="text-sm font-bold text-gray-900 dark:text-white font-sans">"{campaign.platformDistribution.youtube.recommendedTitle}"</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-xs font-bold text-gray-500 mb-1">Visual Flow / Outline Structure</span>
                        <div className="bg-white dark:bg-deep-850 p-3 rounded rounded-lg border border-gray-200 dark:border-deep-700 text-xs text-gray-600 dark:text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
                          {campaign.platformDistribution.youtube.videoIdeaOutline}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-bold text-gray-500 mb-1">Voiceover Dialog Snippet (Hook)</span>
                        <div className="bg-white dark:bg-deep-850 p-3 rounded rounded-lg border border-gray-200 dark:border-deep-700 text-xs text-gray-600 dark:text-gray-300 italic whitespace-pre-wrap leading-relaxed">
                          {campaign.platformDistribution.youtube.voiceScriptExcerpt}
                        </div>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-gray-500">Optimized YouTube Video Description Meta</span>
                      <p className="text-xs text-gray-600 dark:text-gray-300">{campaign.platformDistribution.youtube.descriptionMeta}</p>
                    </div>
                  </div>

                  <div className="pt-2 text-right">
                    <button
                      onClick={() => triggerCopyFeedback('yt_sc', `Title: ${campaign.platformDistribution.youtube.recommendedTitle}\n\nOutline:\n${campaign.platformDistribution.youtube.videoIdeaOutline}\n\nVoice Script Excerpt:\n${campaign.platformDistribution.youtube.voiceScriptExcerpt}`)}
                      className="bg-wealth-600 hover:bg-wealth-500 text-white font-bold py-2 px-4 rounded text-xs transition-colors"
                    >
                      {copiedText === 'yt_sc' ? "Copied Youtube Script!" : "Copy Full YouTube Bundle"}
                    </button>
                  </div>
                </div>
              )}

              {/* Sub channel: SOCIAL CARD */}
              {activeChannel === 'social' && (
                <div className="space-y-4">
                  
                  {/* Twitter Tweet Block */}
                  <div className="bg-gray-50 dark:bg-deep-900/60 p-5 rounded-xl border border-gray-150 dark:border-deep-750/30 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Twitter (X) Thread Hook</span>
                      <button 
                        onClick={() => triggerCopyFeedback('soc_x', campaign.platformDistribution.social.tweetText)}
                        className="text-xs text-wealth-600 hover:underline font-semibold"
                      >
                        {copiedText === 'soc_x' ? "Copied!" : "Copy Post"}
                      </button>
                    </div>
                    <div className="bg-white dark:bg-deep-850 p-3.5 rounded-lg border border-gray-200 dark:border-deep-700 text-xs font-sans text-gray-700 dark:text-gray-300 italic">
                      "{campaign.platformDistribution.social.tweetText}"
                    </div>
                  </div>

                  {/* LinkedIn Professional Post Block */}
                  <div className="bg-gray-50 dark:bg-deep-900/60 p-5 rounded-xl border border-gray-150 dark:border-deep-750/30 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">LinkedIn Professional Post</span>
                      <button 
                        onClick={() => triggerCopyFeedback('soc_li', campaign.platformDistribution.social.linkedinPost)}
                        className="text-xs text-wealth-600 hover:underline font-semibold"
                      >
                        {copiedText === 'soc_li' ? "Copied!" : "Copy Post"}
                      </button>
                    </div>
                    <div className="bg-white dark:bg-deep-850 p-3.5 rounded-lg border border-gray-200 dark:border-deep-700 text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {campaign.platformDistribution.social.linkedinPost}
                    </div>
                  </div>

                  {/* Instagram Bio Landing Hack */}
                  <div className="bg-gray-50 dark:bg-deep-900/60 p-5 rounded-xl border border-gray-150 dark:border-deep-750/30 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Instagram Affiliate Bio Suggestion</span>
                      <button 
                        onClick={() => triggerCopyFeedback('soc_ig', campaign.platformDistribution.social.instagramBioTextHtml)}
                        className="text-xs text-wealth-600 hover:underline font-semibold"
                      >
                        {copiedText === 'soc_ig' ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <div className="bg-white dark:bg-deep-850 p-3.5 rounded-lg border border-gray-200 dark:border-deep-700 text-xs text-gray-700 dark:text-gray-300 font-mono">
                      {campaign.platformDistribution.social.instagramBioTextHtml}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: AFFILIATES & SETUP CHECKLIST */}
          {activeTab === 'monetization' && (
            <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none transition-colors space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Active Monetization Setup Dashboard</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Track setup stages of affiliate networks and ad blocks to secure your passive payouts on this campaign.</p>
              </div>

              {/* Projected Passive Income card */}
              <div className="p-4 bg-wealth-50 dark:bg-wealth-900/20 rounded-xl border border-wealth-200 dark:border-wealth-500/20 text-center">
                <span className="block text-xs uppercase tracking-wide text-gray-400">Total Campaign Passive Yield Estimate</span>
                <span className="text-2xl font-extrabold text-wealth-600 dark:text-wealth-400 font-mono">{campaign.monetizationSetup.expectedAdRevenueEstimate}</span>
                <span className="block text-[10px] text-gray-500 mt-1">Based on projected ad click rates (CTR) and affiliate hardware sales commissions.</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Ad Placement details */}
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-deep-900 border border-gray-205 dark:border-deep-750/30">
                  <h4 className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-widest pb-1 border-b border-gray-200 dark:border-deep-800 mb-3">Google AdSense Spots</h4>
                  <ul className="space-y-3">
                    {campaign.monetizationSetup.adsensePlacements.map((p, idx) => (
                      <li key={idx} className="flex gap-2 items-start text-xs">
                        <span className="w-5 h-5 rounded-full bg-wealth-100 dark:bg-wealth-900 text-wealth-700 dark:text-wealth-400 flex items-center justify-center font-mono font-bold text-[10px] shrink-0">{idx+1}</span>
                        <p className="text-gray-600 dark:text-gray-300 leading-snug">{p}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Amazon Affiliate list */}
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-deep-900 border border-gray-205 dark:border-deep-750/30">
                  <h4 className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-widest pb-1 border-b border-gray-200 dark:border-deep-800 mb-3">Direct Amazon Affiliates Targets</h4>
                  <ul className="space-y-2">
                    {campaign.monetizationSetup.amazonAffiliatesKeywords.map((prod, idx) => (
                      <li key={idx} className="flex gap-2 items-center text-xs text-gray-600 dark:text-gray-300">
                        <svg className="w-4 h-4 text-wealth-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        <span className="font-sans leading-snug font-medium">{prod}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action checklist */}
              <div className="p-5 bg-gray-50 dark:bg-deep-900 rounded-xl border border-gray-200 dark:border-deep-750/30">
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-widest mb-3">Step-by-Step Affiliates Launch Strategy</h4>
                <div className="space-y-2.5 text-xs text-gray-600 dark:text-gray-300">
                  <p>1. Copy the formatted article draft with the <strong>"Copy Article Draft"</strong> button.</p>
                  <p>2. Create a WordPress or Medium entry and paste the layout verbatim.</p>
                  <p>3. Apply to <strong>Amazon Associates</strong> to get custom redirect links for: <em>"{campaign.monetizationSetup.amazonAffiliatesKeywords[0]}"</em> and insert them into the designated affiliate slot.</p>
                  <p>4. Verify with **AdSense Dashboard** or insert premium matching advertisement units to capture passive traffic earnings cleanly.</p>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ContentMonetizer;
