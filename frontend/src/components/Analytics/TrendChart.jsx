
// components/Analytics/TrendChart.jsx
import React from 'react';

export function TrendChart({ data }) {
  const chartData = data || [0, 0, 0, 0, 0, 0, 0];
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const maxHeight = 140;
  const maxVal = Math.max(...chartData, 1);

  return (
    <div className="flex items-end gap-2 h-[140px] pb-1">
      {chartData.map((value, index) => (
        <div key={index} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full bg-gradient-to-t from-[#6c63ff] to-[#6c63ff]/30 rounded-t-md transition-all duration-500 cursor-pointer hover:opacity-80"
            style={{ height: `${(value / maxVal) * maxHeight}px` }}
          ></div>
          <span className="text-[9px] text-[#44445a]">{days[index]}</span>
        </div>
      ))}
    </div>
  );
}
