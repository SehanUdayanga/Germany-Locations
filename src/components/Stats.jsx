import React from 'react';
import { Image, BarChart3, Star, Zap } from 'lucide-react';

export const Stats = ({ locations = [] }) => {
  const totalLocations = locations.length;
  
  const totalUsed = locations.reduce((sum, item) => sum + (item.usageCount || 0), 0);
  
  const provenCount = locations.filter(item => item.isProven).length;
  
  const totalEngagement = locations.reduce((sum, item) => {
    const likes = item.likes || 0;
    const comments = item.comments || 0;
    const shares = item.shares || 0;
    return sum + likes + comments + shares;
  }, 0);

  const stats = [
    {
      label: "Total Locations",
      value: totalLocations,
      icon: <Image className="text-navy-600" size={20} />,
      color: "bg-navy-50 border-navy-100",
    },
    {
      label: "Total Usage Count",
      value: totalUsed,
      icon: <BarChart3 className="text-amber-600" size={20} />,
      color: "bg-amber-50 border-amber-100",
    },
    {
      label: "Proven Locations",
      value: provenCount,
      icon: <Zap className="text-rose-600" size={20} />,
      color: "bg-rose-50 border-rose-100",
    },
    {
      label: "Total Engagement",
      value: totalEngagement.toLocaleString(),
      icon: <Star className="text-emerald-600" size={20} />,
      color: "bg-emerald-50 border-emerald-100",
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, idx) => (
        <div 
          key={idx} 
          className={`flex items-center gap-4 p-4 rounded-2xl border ${stat.color} shadow-sm transition-all duration-300 hover:shadow-md`}
        >
          <div className="p-3 rounded-xl bg-white shadow-sm shrink-0">
            {stat.icon}
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium tracking-wide uppercase">{stat.label}</p>
            <p className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight mt-0.5">{stat.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
