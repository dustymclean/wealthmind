import React, { useState, useEffect } from 'react';
import { generatePassiveIncomeStreamsFast } from '../services/gemini';
import { FastStream } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';

const FastPassiveStreams: React.FC = () => {
  const [selectedCapital, setSelectedCapital] = useState<string>('$0 (Absolutely Free)');
  const [selectedSkills, setSelectedSkills] = useState<string>('No Technical Skills (Micro-tasks, Social share, Writing)');
  
  const [loading, setLoading] = useState<boolean>(false);
  const [streams, setStreams] = useState<FastStream[]>([]);
  const [savedStatus, setSavedStatus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const cached = localStorage.getItem('fast_passive_streams');
    if (cached) {
      try {
        setStreams(JSON.parse(cached));
      } catch (e) {}
    }
  }, []);

  const handleDiscoverStreams = async () => {
    setLoading(true);
    try {
      const generated = await generatePassiveIncomeStreamsFast(selectedCapital, selectedSkills);
      setStreams(generated);
      localStorage.setItem('fast_passive_streams', JSON.stringify(generated));
    } catch (err) {
      console.error(err);
      // Fallback curated 5 diverse fast-yield streams
      const fallbackStreams: FastStream[] = [
        {
          id: 'str_1',
          title: 'Value-Arbitrage Micro-Leasing (Rent Idle Tools)',
          overview: 'Rent out underutilized household tools, cameras, recreational gear, or cargo assets on peer-to-peer sharing networks like SpotHero, Fat Llama, or FriendWithA, converting idle metal/plastic into active yield.',
          howItWorks: [
            'Catalog all tools or assets in your home worth more than $50.',
            'Photograph objects cleanly and upload listings onto Fat Llama or local peer-share channels.',
            'Insure listings (most platforms guarantee up to $30,000 against theft/damage).'
          ],
          timeToReturns: 'Listing takes 30 mins; First rental commission typically hits in 7-10 days.',
          risksAndDownsides: [
            'Minor wear and tear on personal gears.',
            'Coordinate drop-offs/pickups with third parties.',
            'Initial platform transaction commission cuts (15-20%).'
          ],
          immediateSteps: [
            'Take high-quality, bright photos of 3 high-value tools in your garage today.',
            'Write clean descriptions detailing strict deposit terms and pick-up boundaries.',
            'List on Fat Llama with responsive booking indicators.'
          ],
          earningPotential: '$50 - $250 / month'
        },
        {
          id: 'str_2',
          title: 'Value-Rich Resource Curated Guides (Gumroad)',
          overview: 'Compile highly specific regional resource templates, checklists, local reference blueprints, or budget recipes based on your career or lifestyle, then publish as a micro PDF paying passive royalties via Gumroad.',
          howItWorks: [
            'Draft a highly focused 3-page guide solving one urgent friction point (e.g., "Chicago Low-Income Family Survival Guide" or "Pre-Calculus Formula Secrets Sheet").',
            'Convert outline to PDF and integrate a beautiful free mockup cover.',
            'Mount listing on Gumroad at a $5 price tag.'
          ],
          timeToReturns: 'Writing took 3 hours; First organic click sale can land in 5-8 days with basic social routing.',
          risksAndDownsides: [
            'Niche interest might start low.',
            'Competitors copying content.',
            'Requires small manual promotion on specialized Reddit boards or local threads.'
          ],
          immediateSteps: [
            'Choose a single highly helpful topic you understand intimately.',
            'Write a 2-page list in Google Docs and export as a clean PDF.',
            'Establish free digital download links on Gumroad with pay-what-you-want enabled to lift conversions.'
          ],
          earningPotential: '$80 - $350 / month'
        },
        {
          id: 'str_3',
          title: 'Niche Local Affiliate Pinboard Routing',
          overview: 'Review highly helpful local solutions (e.g., premier home dog boarders, best mechanics, or bulk solar suppliers) and deploy simple tracking affiliate referral redirect banners online.',
          howItWorks: [
            'Identify local digital brokers/dealers with referral reward programs.',
            'Construct simple Pinterest pins linking to recommended supplies using tracking redirect routes.',
            'Let Pinterest search index pins to direct organic clicks to purchase targets.'
          ],
          timeToReturns: 'Takes 1 hour to seed pins; commissions start accruing in 14-25 days on average.',
          risksAndDownsides: [
            'Affiliate rate changes.',
            'Platform algorithm changes can shadow-pin visibility.',
            'Strict disclosure compliance mandates.'
          ],
          immediateSteps: [
            'Find 2 Amazon household problem-solving products you purchased recently.',
            'Get affiliate URLs on Amazon Associates.',
            'Pin 3 visual images with keyword-rich titles matching Pinterest searches.'
          ],
          earningPotential: '$100 - $600 / month'
        },
        {
          id: 'str_4',
          title: 'Remote Digital Service Reselling Desk',
          overview: 'Aggregate highly reliable digital services (like automated thumbnail designs, podcast clip transcripts) and present them directly to local creators or businesses as a bundled turnkey package with a margin.',
          howItWorks: [
            'Target 10 local small businesses with poor social video layouts.',
            'Offer automated short-form vertical video drafts for $30 apiece.',
            'Fulfill service using fast AI transcription models or templates, keeping $25 in margins.'
          ],
          timeToReturns: 'First contract client can be closed in 3-5 days; payout on delivery (Immediate).',
          risksAndDownsides: [
            'Cancellations of contracts.',
            'Requires minor client communication up front.',
            'Platform delivery delays from subcontractors.'
          ],
          immediateSteps: [
            'Look up 5 local family services (Plumbers, Roofers) with low-quality Google Maps listings.',
            'Email them offering to design a simple local map-ranking cover banner for $40.',
            'Deliver layout in 1 hour.'
          ],
          earningPotential: '$200 - $800 / month'
        },
        {
          id: 'str_5',
          title: 'Automated Print-On-Demand Vector Swag',
          overview: 'Create text-based/minimalist meme quotes or niche hobby templates and post them onto automated print-on-demand networks like Redbubble, which handle printing, shipping, and service while paying you custom licensing royalties.',
          howItWorks: [
            'Pinpoint highly vocal niche subcultures (e.g., "Accountants who love espresso" or "Plumbers who code").',
            'Layout simple high-contrast typography designs inside a free image editor.',
            'Upload vectors to Redbubble letting their organic search engine route buyers to standard apparel formats.'
          ],
          timeToReturns: 'Upload takes 15 mins per item; sales typically trigger in 15-30 days as index rankings update.',
          risksAndDownsides: [
            'High saturation across generic search words.',
            'Low licensing margins per item (usually 10-15%).',
            'Copyright strike risks if using trademarked names.'
          ],
          immediateSteps: [
            'Jot down 3 funny inside jokes/sayings matching your specific job field.',
            'Format text as white letters on custom transparent backgrounds inside Canva.',
            'List on Redbubble with specific tags matching your exact job niche.'
          ],
          earningPotential: '$30 - $200 / month'
        }
      ];
      setStreams(fallbackStreams);
      localStorage.setItem('fast_passive_streams', JSON.stringify(fallbackStreams));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveStreamToMemory = async (stream: FastStream) => {
    try {
      const user = auth.currentUser;
      const docId = `fast_stream_${stream.id}`;
      
      const saveData = {
        title: `Fast Income Stream: ${stream.title}`,
        overview: stream.overview,
        howItWorks: stream.howItWorks,
        timeToReturns: stream.timeToReturns,
        risksAndDownsides: stream.risksAndDownsides,
        immediateSteps: stream.immediateSteps,
        earningPotential: stream.earningPotential,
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
        id: `mem_stream_${Date.now()}`,
        title: `🚀 Stored Stream: ${stream.title}`,
        content: `### High-Level Cashflow overview\n${stream.overview}\n\n* **Earning Potential:** ${stream.earningPotential}\n* **Time-to-Yield Value:** ${stream.timeToReturns}\n\n### Launch Guide Checklist\n${stream.immediateSteps.map((c, i) => `${i+1}. **${c}**`).join('\n')}\n\n### Core Pitfalls & Active Risks\n${stream.risksAndDownsides.map(c => `* ${c}`).join('\n')}`,
        category: 'milestones',
        userId: user ? user.uid : null,
        createdAt: new Date().toISOString(),
        pinned: true
      };
      
      const newMemList = [memoryEntry, ...userMemories];
      localStorage.setItem('memory_notes', JSON.stringify(newMemList));

      setSavedStatus(prev => ({ ...prev, [stream.id]: true }));
      setTimeout(() => setSavedStatus(prev => ({ ...prev, [stream.id]: false })), 3000);
    } catch (err) {
      console.error(err);
      setSavedStatus(prev => ({ ...prev, [stream.id]: true }));
      setTimeout(() => setSavedStatus(prev => ({ ...prev, [stream.id]: false })), 3000);
    }
  };

  return (
    <div className="space-y-8" id="fast_passive_streams_view">
      {/* Top Banner Header */}
      <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm dark:shadow-none transition-colors">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <svg className="w-7 h-7 text-wealth-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          1st Month Passive Cash Builders
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Explore 5 distinct streams requiring minimal up-front cash that focus on delivering active yields within your first 30 days.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Param Input Area */}
        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors space-y-4">
            <h2 className="text-base font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-deep-750 pb-3 mb-2 flex items-center gap-1.5">
              <span className="w-2.5 h-1.5 rounded-full bg-wealth-500"></span>
              Discovery Profiler
            </h2>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Launch Capital Available</label>
              <select
                id="capital_fast_select"
                value={selectedCapital}
                onChange={(e) => setSelectedCapital(e.target.value)}
                className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white text-sm outline-none focus:border-wealth-500"
              >
                <option value="$0 (Absolutely Free)">$0 (Absolutely Free, sweat equity only)</option>
                <option value="Under $50">Under $50 (Minor subscription/domain costs)</option>
                <option value="Under $200">Under $200 (Licensing or initial material seed)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Stated Skill Set focus</label>
              <select
                id="skills_fast_select"
                value={selectedSkills}
                onChange={(e) => setSelectedSkills(e.target.value)}
                className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-200 dark:border-deep-700 p-2.5 rounded-lg text-gray-900 dark:text-white text-sm outline-none focus:border-wealth-500"
              >
                <option value="No Technical Skills (Micro-tasks, Social share, Writing)">No Tech Skills (Micro-tasks, local coordination, lists)</option>
                <option value="Content & Creative writing (SEO sheets, guides, meme templates)">Design & Writing (ebooks, vector graphics, print templates)</option>
                <option value="Basic tech setup (domain routing, simple landing templates)">Technical (Web layouts, service arbitrary reselling)</option>
                <option value="Physical & local assets (renting out space, gear, physical toolsets)">Local physical gear (peer rent, resource boards)</option>
              </select>
            </div>

            <button
              id="discover_streams_fast_btn"
              onClick={handleDiscoverStreams}
              disabled={loading}
              className="w-full px-4 py-3 bg-wealth-600 hover:bg-wealth-500 disabled:bg-gray-400 text-black font-bold text-xs uppercase tracking-widest rounded-lg font-mono transition-all shadow-md cursor-pointer outline-none flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Mapping Blueprints...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Discover 1st Month Streams
                </>
              )}
            </button>
          </div>
        </div>

        {/* Content output area list of 5 streams */}
        <div className="lg:col-span-8">
          {streams.length === 0 ? (
            <div className="bg-white dark:bg-deep-800 rounded-xl border border-gray-200 dark:border-deep-700 p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[450px]">
              <div className="w-16 h-16 bg-gray-100 dark:bg-deep-900 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-gray-400 dark:text-gray-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Discover Rapid Month 1 Sinks</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mt-1">
                Customize your seed capital and primary skills, then click <strong className="text-wealth-600 dark:text-wealth-500">Discover 1st Month Streams</strong> to synthesize 5 diverse, immediate passive sources.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {streams.map((stream, idx) => (
                <div key={stream.id || idx} className="bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-sm transition-colors hover:border-wealth-500/30">
                  {/* Top line panel */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 dark:border-deep-750 pb-3 mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-wealth-700 dark:text-wealth-400 tracking-wider">Stream No. 0{idx + 1}</span>
                      <h3 className="text-base font-bold text-gray-900 dark:text-white leading-tight">{stream.title}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-wealth-100 dark:bg-wealth-950/40 text-wealth-700 dark:text-wealth-400 font-mono text-[11px] font-bold rounded-full">
                        {stream.earningPotential}
                      </span>
                      <button
                        onClick={() => handleSaveStreamToMemory(stream)}
                        className="p-1 px-2.5 rounded hover:bg-gray-100 dark:hover:bg-deep-700 text-xs border border-gray-250 dark:border-deep-700 bg-transparent text-gray-500 hover:text-wealth-600 dark:hover:text-wealth-400 flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <svg className="w-3.5 h-3.5 text-wealth-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5h14v14H5zm3-5v4M4 8h8" />
                        </svg>
                        {savedStatus[stream.id] ? "Saved! ✓" : "Save Stream"}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Brief description overview */}
                    <div>
                      <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Brief Overview</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{stream.overview}</p>
                    </div>

                    {/* How it works steps */}
                    <div>
                      <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Core Operational Phases</h4>
                      <ol className="text-xs text-gray-500 dark:text-gray-400 space-y-1 ml-4 list-decimal leading-relaxed">
                        {stream.howItWorks.map((step, sIdx) => (
                          <li key={sIdx}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    {/* Row with typical time required & Risks */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1.5">
                      <div className="p-3.5 bg-gray-50 dark:bg-deep-900 rounded-lg border border-gray-150 dark:border-deep-750">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1 mb-1.5">
                          <svg className="w-3.5 h-3.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Time to See Payouts
                        </span>
                        <p className="text-xs text-xs text-gray-650 dark:text-gray-300 font-medium leading-relaxed">{stream.timeToReturns}</p>
                      </div>

                      <div className="p-3.5 bg-gray-50 dark:bg-deep-900 rounded-lg border border-gray-150 dark:border-deep-750">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-red-500 flex items-center gap-1 mb-1.5">
                          <svg className="w-3.5 h-3.5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          Active Risks & Downsides
                        </span>
                        <ul className="text-[11px] text-gray-500 dark:text-gray-400 space-y-1 list-disc pl-3">
                          {stream.risksAndDownsides.map((risk, rIdx) => (
                            <li key={rIdx} className="leading-tight">{risk}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Week 1 Launch Guidelines Action Checklists */}
                    <div className="pt-2">
                      <h4 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-2">Immediate Week 1 Launch Checklist</h4>
                      <div className="space-y-1.5">
                        {stream.immediateSteps.map((step, stIdx) => (
                          <div key={stIdx} className="flex gap-2 text-xs text-gray-600 dark:text-gray-450 items-start">
                            <span className="w-4 h-4 rounded border border-gray-250 dark:border-deep-700 bg-gray-50 dark:bg-deep-900/60 grow-0 shrink-0 text-center flex items-center justify-center font-mono font-bold text-[9px] text-orange-500 mt-0.5">
                              {stIdx + 1}
                            </span>
                            <span className="leading-normal">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FastPassiveStreams;
