import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  isDarkMode: boolean;
}

const FinancialVisualizer: React.FC<Props> = ({ isDarkMode }) => {
  // Simulate potential growth based on a generic successful passive income model
  // Logic: Start small, compound monthly.
  const data = useMemo(() => {
    const result = [];
    let current = 100;
    for (let month = 1; month <= 24; month++) {
      // Simulate 15% Month-over-Month growth (optimistic passive income scaling)
      current = current * 1.15; 
      result.push({
        name: `M${month}`,
        income: Math.round(current),
        passive: Math.round(current * 0.8), // Purely passive portion
      });
    }
    return result;
  }, []);

  return (
    <div className="h-full bg-white dark:bg-deep-800 rounded-xl border border-gray-200 dark:border-deep-700 p-6 flex flex-col shadow-lg dark:shadow-none transition-colors">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Potential Trajectory</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Visualizing the compounding effect of consistent action over 24 months.</p>
      </div>
      
      <div className="flex-1 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 30,
              left: 0,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#333" : "#e5e5e5"} />
            <XAxis dataKey="name" stroke={isDarkMode ? "#666" : "#9ca3af"} />
            <YAxis stroke={isDarkMode ? "#666" : "#9ca3af"} tickFormatter={(value) => `$${value}`} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: isDarkMode ? '#171717' : '#ffffff', 
                border: isDarkMode ? '1px solid #333' : '1px solid #e5e5e5',
                color: isDarkMode ? '#e5e5e5' : '#111827',
                borderRadius: '8px'
              }}
              itemStyle={{ color: isDarkMode ? '#e5e5e5' : '#111827' }}
            />
            <Area type="monotone" dataKey="income" stroke="#22c55e" fillOpacity={1} fill="url(#colorIncome)" name="Total Revenue" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 flex justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-wealth-500"></span>
          <span className="text-gray-600 dark:text-gray-300">Projected Revenue</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-400 dark:text-gray-500 text-xs italic">* Projections are estimates based on high-execution scenarios.</span>
        </div>
      </div>
    </div>
  );
};

export default FinancialVisualizer;