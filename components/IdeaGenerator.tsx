import React, { useState } from 'react';
import { IncomeIdea } from '../types';
import { generatePassiveIncomeIdeas } from '../services/gemini';
import { GeneratorInputs } from '../App';
import { db, auth, handleFirestoreError, OperationType } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';

interface Props {
  onSelectIdea: (idea: IncomeIdea) => void;
  ideas: IncomeIdea[];
  setIdeas: (ideas: IncomeIdea[]) => void;
  inputs: GeneratorInputs;
  setInputs: React.Dispatch<React.SetStateAction<GeneratorInputs>>;
}

const IdeaGenerator: React.FC<Props> = ({ onSelectIdea, ideas, setIdeas, inputs, setInputs }) => {
  const [loading, setLoading] = useState(false);
  const [savedStatus, setSavedStatus] = useState<Record<string, boolean>>({});

  const handleSaveIdea = async (e: React.MouseEvent, idea: IncomeIdea) => {
    e.stopPropagation();
    try {
      const user = auth.currentUser;
      if (user) {
        const path = `users/${user.uid}/saved_ideas/${idea.id}`;
        await setDoc(doc(db, `users/${user.uid}/saved_ideas`, idea.id), {
          id: idea.id,
          title: idea.title,
          description: idea.description,
          difficulty: idea.difficulty,
          estimatedMonthlyIncome: idea.estimatedMonthlyIncome,
          initialInvestment: idea.initialInvestment,
          timeToLaunch: idea.timeToLaunch,
          tags: idea.tags,
          userId: user.uid,
          createdAt: new Date().toISOString()
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, path));
      }

      // Sync local storage fallback
      const cached = JSON.parse(localStorage.getItem('saved_ideas') || '[]');
      if (!cached.some((x: any) => x.id === idea.id)) {
        cached.push(idea);
        localStorage.setItem('saved_ideas', JSON.stringify(cached));
      }

      setSavedStatus(prev => ({ ...prev, [idea.id]: true }));
      setTimeout(() => {
        setSavedStatus(prev => ({ ...prev, [idea.id]: false }));
      }, 3000);
    } catch (err) {
      console.error(err);
      // Fallback
      const cached = JSON.parse(localStorage.getItem('saved_ideas') || '[]');
      if (!cached.some((x: any) => x.id === idea.id)) {
        cached.push(idea);
        localStorage.setItem('saved_ideas', JSON.stringify(cached));
      }
      setSavedStatus(prev => ({ ...prev, [idea.id]: true }));
      setTimeout(() => {
        setSavedStatus(prev => ({ ...prev, [idea.id]: false }));
      }, 3000);
    }
  };

  const handleGenerate = async () => {
    if (!inputs.skills || !inputs.interests) return;
    setLoading(true);
    try {
      const result = await generatePassiveIncomeIdeas(inputs.skills, inputs.interests, inputs.capital, inputs.time);
      setIdeas(result);
    } catch (err) {
      console.error(err);
      alert("Failed to generate ideas. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof GeneratorInputs, value: string) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Input Panel */}
      <div className="lg:col-span-1 bg-white dark:bg-deep-800 p-6 rounded-xl border border-gray-200 dark:border-deep-700 shadow-lg dark:shadow-none overflow-y-auto transition-colors duration-300">
        <h2 className="text-xl font-bold text-wealth-600 dark:text-wealth-400 mb-4 flex items-center gap-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          Input Parameters
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Your Skills</label>
            <textarea 
              className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-lg p-3 text-gray-900 dark:text-gray-200 focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500 outline-none transition-colors"
              rows={3}
              placeholder="e.g., Writing, Coding, Photography, Teaching..."
              value={inputs.skills}
              onChange={(e) => handleChange('skills', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Interests & Passions</label>
            <textarea 
              className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-lg p-3 text-gray-900 dark:text-gray-200 focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500 outline-none transition-colors"
              rows={2}
              placeholder="e.g., Fitness, Crypto, Sustainable Living..."
              value={inputs.interests}
              onChange={(e) => handleChange('interests', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Available Capital ($)</label>
            <input 
              type="text"
              className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-lg p-3 text-gray-900 dark:text-gray-200 focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500 outline-none transition-colors"
              placeholder="e.g., $0, $500, $5000..."
              value={inputs.capital}
              onChange={(e) => handleChange('capital', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Time Availability (Hrs/Week)</label>
            <input 
              type="text"
              className="w-full bg-gray-50 dark:bg-deep-900 border border-gray-300 dark:border-deep-700 rounded-lg p-3 text-gray-900 dark:text-gray-200 focus:border-wealth-500 focus:ring-1 focus:ring-wealth-500 outline-none transition-colors"
              placeholder="e.g., 2 hours, Weekend only..."
              value={inputs.time}
              onChange={(e) => handleChange('time', e.target.value)}
            />
          </div>
          
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-wealth-600 to-wealth-500 hover:from-wealth-500 hover:to-wealth-400 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Generating Possibilities...
              </span>
            ) : "Ignite Ideas"}
          </button>
        </div>
      </div>

      {/* Results Panel */}
      <div className="lg:col-span-2 space-y-4 overflow-y-auto pr-2">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-200">Generated Opportunities</h2>
        {ideas.length === 0 && !loading && (
          <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-deep-700 rounded-xl text-gray-500">
            <p>No ideas generated yet.</p>
            <p className="text-sm">Fill out the form to unlock potential.</p>
          </div>
        )}
        
        <div className="grid grid-cols-1 gap-4">
          {ideas.map((idea) => (
            <div key={idea.id} className="bg-white dark:bg-deep-800 p-5 rounded-xl border border-gray-200 dark:border-deep-700 hover:border-wealth-500 dark:hover:border-wealth-600 transition-all cursor-pointer group shadow-sm dark:shadow-none" onClick={() => onSelectIdea(idea)}>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-wealth-600 dark:group-hover:text-wealth-300 transition-colors">{idea.title}</h3>
                <span className={`px-2 py-1 rounded text-xs font-bold ${
                  idea.difficulty === 'Low' ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400' :
                  idea.difficulty === 'Medium' ? 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-400' :
                  'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400'
                }`}>
                  {idea.difficulty} Entry
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{idea.description}</p>
              <div className="grid grid-cols-3 gap-2 text-xs text-gray-500 mb-4">
                <div className="bg-gray-100 dark:bg-deep-900 p-2 rounded">
                  <span className="block text-gray-500 dark:text-gray-300 font-semibold">Potential</span>
                  {idea.estimatedMonthlyIncome}
                </div>
                <div className="bg-gray-100 dark:bg-deep-900 p-2 rounded">
                  <span className="block text-gray-500 dark:text-gray-300 font-semibold">Startup Cost</span>
                  {idea.initialInvestment}
                </div>
                <div className="bg-gray-100 dark:bg-deep-900 p-2 rounded">
                  <span className="block text-gray-500 dark:text-gray-300 font-semibold">Timeframe</span>
                  {idea.timeToLaunch}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {idea.tags.map(tag => (
                  <span key={tag} className="text-xs bg-gray-100 dark:bg-deep-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full">#{tag}</span>
                ))}
              </div>
              <div className="mt-4 flex justify-between items-center border-t border-gray-100 dark:border-deep-750 pt-3">
                <button
                  onClick={(e) => handleSaveIdea(e, idea)}
                  className="bg-transparent text-gray-500 hover:text-wealth-600 dark:hover:text-wealth-400 font-bold text-xs flex items-center gap-1 cursor-pointer outline-none transition-colors border border-gray-300 dark:border-deep-750 rounded px-2 py-1"
                >
                  <svg className="w-3.5 h-3.5 text-wealth-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5h14v14H5z M3 0v4m0 4h8" /></svg>
                  {savedStatus[idea.id] ? "Saved! ✓" : "Save to Memory"}
                </button>
                <span className="text-wealth-600 dark:text-wealth-500 text-sm font-medium group-hover:underline">Click to Deep Think &rarr;</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IdeaGenerator;