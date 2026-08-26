import React, { useEffect, useState } from 'react';
import { X, Calendar, Star, CheckSquare, Edit, Copy, Link, Hash, Info, BarChart2 } from 'lucide-react';
import { CopyButton } from './CopyButton';
import { formatHashtags } from '../utils/hashtags';
import { copyToClipboard } from '../utils/clipboard';
import { useToast } from './Toast';

export const LocationModal = ({ 
  location, 
  onClose, 
  onEditClick, 
  onFavoriteToggle, 
  onMarkAsUsed 
}) => {
  const { showToast } = useToast();
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    // Close modal on Escape press
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    
    // Disable body scroll when modal is open
    document.body.style.overflow = 'hidden';
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  if (!location) return null;

  const { id, name, location: geoLoc, imageUrl, category, hashtags, isProven, isFavorite, usageCount = 0, lastUsed = null, likes = 0, comments = 0, shares = 0, reach = 0, imagePrompt = "", notes = "" } = location;

  const basePrompt = "Use the reference image as the source of truth. Preserve the exact real-world location, including all buildings, roads, landmarks, terrain, vegetation, and overall composition exactly as they are. Do not change or relocate any geographic or architectural elements. Keep the same camera angle and perspective. Modify only the requested elements such as sky, weather, lighting, atmosphere, or small foreground details. Ensure all changes remain fully realistic and consistent with a natural photograph taken on location in Germany. Maintain high photorealism with natural colors, shadows, and lighting.";
  
  const fullPrompt = `${basePrompt}\n\nLocation-specific instructions:\n${imagePrompt || `Preserve ${name} exactly as shown in the reference image.`}`;
  const formattedTags = formatHashtags(hashtags);

  // Simple engagement score
  const engagementScore = likes + (comments * 3) + (shares * 5);

  const handleFavoriteClick = () => {
    onFavoriteToggle(id);
    showToast(isFavorite ? 'Removed from favorites' : 'Added to favorites', 'info');
  };

  const handleMarkAsUsedClick = () => {
    onMarkAsUsed(id);
    showToast(`✓ Marked as Used (${usageCount + 1} times total)`, 'success');
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto select-none"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] md:max-h-[85vh] overflow-hidden shadow-2xl flex flex-col md:flex-row animate-slide-in select-text"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Side: Image (45% width on desktop) */}
        <div className="relative md:w-[45%] bg-slate-100 flex flex-col justify-center min-h-[250px] md:min-h-0 aspect-[4/3] md:aspect-auto select-none border-b md:border-b-0 md:border-r border-slate-100">
          {!imgFailed ? (
            <img 
              src={imageUrl} 
              alt={name} 
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-50 text-slate-400 text-center gap-2">
              <span className="font-semibold text-sm">Image Unavailable</span>
              <p className="text-xs text-slate-400 max-w-[200px]">Check the URL configured for this location.</p>
            </div>
          )}

          {isProven && (
            <span className="absolute top-4 left-4 px-2.5 py-1 rounded-xl bg-red-600/90 text-white font-bold text-xs tracking-wide shadow-md backdrop-blur-sm uppercase flex items-center gap-1">
              <span>🔥</span>
              <span>Proven Performer</span>
            </span>
          )}

          {/* Close button for mobile */}
          <button 
            onClick={onClose}
            className="md:hidden absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Right Side: Details (55% width) */}
        <div className="md:w-[55%] flex flex-col max-h-[60vh] md:max-h-none overflow-y-auto p-6 md:p-8">
          {/* Header Actions */}
          <div className="hidden md:flex items-center justify-between mb-4 pb-2 border-b border-slate-100 select-none">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Location Profile</span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleFavoriteClick}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${isFavorite 
                  ? 'bg-yellow-50 border-yellow-200 text-yellow-500 hover:bg-yellow-100 shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                }`}
                title={isFavorite ? "Remove favorite" : "Add to favorites"}
              >
                <Star size={16} className={isFavorite ? 'fill-yellow-400' : ''} />
              </button>
              
              <button 
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                title="Close dialog"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Place title and subtitle */}
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide bg-navy-100 text-navy-800">
                {category}
              </span>
              {lastUsed && (
                <span className="flex items-center gap-0.5 text-[10px] font-bold text-slate-400 uppercase">
                  <Calendar size={10} />
                  Last Used: {lastUsed}
                </span>
              )}
            </div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight mt-1.5 flex items-center gap-2">
              {name}
            </h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">
              📍 {geoLoc}
            </p>
          </div>

          {/* Performance Data / Stats Grid */}
          <div className="mb-5 bg-slate-50 border border-slate-100 rounded-2xl p-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1 select-none">
              <BarChart2 size={12} />
              <span>Facebook Engagement Metrics</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white rounded-xl border border-slate-100 p-2.5 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Likes</span>
                <span className="text-sm font-bold text-slate-700 mt-0.5 block">{(likes || 0).toLocaleString()}</span>
              </div>
              <div className="bg-white rounded-xl border border-slate-100 p-2.5 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Comments</span>
                <span className="text-sm font-bold text-slate-700 mt-0.5 block">{(comments || 0).toLocaleString()}</span>
              </div>
              <div className="bg-white rounded-xl border border-slate-100 p-2.5 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Shares</span>
                <span className="text-sm font-bold text-slate-700 mt-0.5 block">{(shares || 0).toLocaleString()}</span>
              </div>
              <div className="bg-white rounded-xl border border-slate-100 p-2.5 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Engagement</span>
                <span className="text-sm font-bold text-amber-600 mt-0.5 block">{engagementScore.toLocaleString()}</span>
              </div>
            </div>
            {reach > 0 && (
              <p className="text-[10px] text-slate-400 text-right mt-1.5 font-bold uppercase select-none">
                Est. Reach: {reach.toLocaleString()} accounts
              </p>
            )}
          </div>

          {/* Quick Copyable Elements */}
          <div className="flex flex-col gap-3 mb-5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 font-bold uppercase block select-none">Place Name Only</span>
                <span className="text-sm text-slate-700 font-semibold truncate block mt-0.5">{name}</span>
              </div>
              <CopyButton text={name} toastMessage="✓ Place name copied" buttonText="Copy Name" className="shrink-0" />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 font-bold uppercase block select-none">Hashtags</span>
                <span className="text-xs text-slate-600 font-semibold truncate block mt-0.5">{formattedTags}</span>
              </div>
              <CopyButton text={formattedTags} toastMessage="✓ Hashtags copied" buttonText="Copy Tags" className="shrink-0" />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 font-bold uppercase block select-none">Reference URL</span>
                <span className="text-xs text-navy-600 truncate block mt-0.5 hover:underline select-text">
                  <a href={imageUrl} target="_blank" rel="noopener noreferrer">{imageUrl}</a>
                </span>
              </div>
              <CopyButton text={imageUrl} toastMessage="✓ Image URL copied" buttonText="Copy URL" className="shrink-0" />
            </div>
          </div>

          {/* Image Gen Prompt */}
          <div className="mb-5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between mb-2 select-none">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">AI Image Prompt Generator</span>
              <CopyButton text={fullPrompt} toastMessage="✓ Image prompt copied" buttonText="Copy Prompt" />
            </div>
            <div className="bg-slate-900 text-slate-300 font-mono text-[11px] leading-relaxed rounded-xl p-3.5 max-h-[140px] overflow-y-auto border border-slate-800">
              <span className="text-amber-500 font-semibold block mb-1.5 uppercase tracking-wider text-[9px] select-none">// Base Prompt (Standard)</span>
              <span>{basePrompt}</span>
              
              <span className="text-navy-400 font-semibold block mt-3 mb-1.5 uppercase tracking-wider text-[9px] select-none">// Location-Specific additions</span>
              <span>{imagePrompt || `Preserve ${name} exactly as shown in the reference image.`}</span>
            </div>
          </div>

          {/* Notes if present */}
          {notes && (
            <div className="mb-6 bg-amber-50/50 border border-amber-100 rounded-xl p-3 text-xs text-slate-600">
              <span className="font-bold text-amber-800 block select-none mb-0.5">📌 Curator Notes</span>
              <p>{notes}</p>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center gap-3 border-t border-slate-100 pt-5 mt-auto select-none">
            <button
              onClick={handleMarkAsUsedClick}
              className="flex-grow flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
            >
              <CheckSquare size={16} />
              <span>Mark as Used ({usageCount}x)</span>
            </button>
            
            <button
              onClick={() => {
                onClose();
                onEditClick(id);
              }}
              className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-xl border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <Edit size={16} />
              <span>Edit Details</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
