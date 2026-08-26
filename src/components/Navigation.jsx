import React from 'react';

export const Navigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'all', label: 'All Places', icon: '🏠' },
    { id: 'most_used', label: 'Most Used', icon: '🔥' },
    { id: 'favorites', label: 'Favorites', icon: '⭐' },
    { id: 'castle', label: 'Castles', icon: '🏰' },
    { id: 'city', label: 'Cities', icon: '🏙️' },
    { id: 'nature', label: 'Nature', icon: '🌄' },
    { id: 'landmark', label: 'Landmarks', icon: '🌉' }, // Note: spec says 🌉 Landmarks but categorizes landmarks as bridge/gate/etc. Let's make it landmark icon
    { id: 'historic_town', label: 'Historic Towns', icon: '🏘️' },
  ];

  return (
    <nav className="glass-nav border-b border-slate-200 sticky top-[73px] md:top-[77px] z-30 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 overflow-x-auto py-3 scrollbar-none select-none -mx-4 px-4 md:mx-0 md:px-0">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer border whitespace-nowrap
                  ${isActive 
                    ? 'bg-navy-50 border-navy-100 text-navy-800 font-bold shadow-sm' 
                    : 'bg-transparent border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }
                `}
              >
                <span className="text-base shrink-0">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
