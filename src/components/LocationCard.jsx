import React, { useState } from 'react';
import { Star, MoreVertical, Copy, Calendar, Award, Edit, Image as ImageIcon, Link as LinkIcon, Hash, Terminal, CheckSquare, Trash2 } from 'lucide-react';
import { useToast } from './Toast';
import { formatHashtags } from '../utils/hashtags';
import { copyToClipboard } from '../utils/clipboard';

export const LocationCard = ({ 
  location, 
  onCardClick, 
  onEditClick, 
  onDeleteClick, 
  onFavoriteToggle, 
  onMarkAsUsed, 
  rank = null,
  showRank = false
}) => {
  const { id, name, location: geoLoc, imageUrl, category, hashtags, isProven, isFavorite, usageCount = 0, lastUsed = null, notes } = location;
  const [imgFailed, setImgFailed] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const { showToast } = useToast();

  const formattedTags = formatHashtags(hashtags);

  // Copy name only
  const handleCopyName = async (e) => {
    e.stopPropagation();
    const success = await copyToClipboard(name);
    if (success) {
      showToast('✓ Place name copied', 'success');
      onMarkAsUsed(id); // Treat copy as usage
    }
  };

  // Copy hashtags only
  const handleCopyTags = async (e) => {
    e.stopPropagation();
    const success = await copyToClipboard(formattedTags);
    if (success) {
      showToast('✓ Hashtags copied', 'success');
    }
  };

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    onFavoriteToggle(id);
    showToast(isFavorite ? 'Removed from favorites' : 'Added to favorites', 'info');
  };

  const handleMarkAsUsedClick = (e) => {
    e.stopPropagation();
    onMarkAsUsed(id);
    showToast(`✓ Marked as Used (${usageCount + 1} times total)`, 'success');
    setShowMenu(false);
  };

  const handleMenuAction = (e, action) => {
    e.stopPropagation();
    setShowMenu(false);
    action(id);
  };

  // Rank medals helper
  const getRankMedal = (r) => {
    if (r === 1) return { medal: '🥇', color: 'text-amber-500 bg-amber-50 border-amber-200' };
    if (r === 2) return { medal: '🥈', color: 'text-slate-400 bg-slate-50 border-slate-200' };
    if (r === 3) return { medal: '🥉', color: 'text-amber-700 bg-amber-50 border-amber-150' };
    return null;
  };
  const medalInfo = showRank ? getRankMedal(rank) : null;

  return (
    <div 
      onClick={() => onCardClick(location)}
      className="premium-card overflow-hidden flex flex-col group h-full relative cursor-pointer"
    >
      {/* Image Container with Badges */}
      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden select-none shrink-0 border-b border-slate-50">
        {!imgFailed ? (
          <img 
            src={imageUrl} 
            alt={name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-100 text-slate-400 text-center gap-2 border border-dashed border-slate-300 rounded-t-2xl">
            <ImageIcon size={32} className="text-slate-300" />
            <span className="font-semibold text-xs text-slate-500">Image unavailable</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditClick(id, 'imageUrl');
              }}
              className="text-[10px] font-bold text-navy-600 hover:text-navy-800 bg-white border border-slate-200 shadow-sm px-2.5 py-1 rounded-md transition-colors"
            >
              Change Image URL
            </button>
          </div>
        )}

        {/* Proven Badge */}
        {isProven && (
          <span className="absolute top-3 left-3 px-2 py-1 rounded-lg bg-red-600/90 text-white font-bold text-[10px] tracking-wide shadow-sm backdrop-blur-sm uppercase flex items-center gap-1">
            <span>🔥</span>
            <span>Proven</span>
          </span>
        )}

        {/* Rank Medal */}
        {medalInfo && (
          <span className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-lg font-bold text-xs tracking-wider shadow-sm border flex items-center gap-1 ${medalInfo.color}`}>
            <span>{medalInfo.medal}</span>
            <span>{rank}</span>
          </span>
        )}

        {/* Category Label Overlay */}
        <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-black/60 text-white font-semibold text-[10px] tracking-wide uppercase select-none">
          {category}
        </span>
      </div>

      {/* Details Container */}
      <div className="p-3 flex flex-col flex-grow">
        {/* Name and Copy Link */}
        <div className="flex items-start justify-between gap-1 mb-0.5">
          <div 
            onClick={handleCopyName}
            className="group/name flex items-center gap-1.5 cursor-copy select-text hover:text-navy-600 transition-colors min-w-0"
            title="Click to copy name"
          >
            <h3 className="font-bold text-sm text-slate-800 leading-tight group-hover/name:underline truncate break-words">
              {name}
            </h3>
            <Copy size={11} className="text-slate-300 group-hover/name:text-navy-500 shrink-0 mt-0.5 opacity-0 group-hover/name:opacity-100 transition-opacity" />
          </div>

          {/* Settings / Menu */}
          <div className="relative shrink-0">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className={`p-1 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-all ${showMenu ? 'bg-slate-100 text-slate-800' : ''}`}
            >
              <MoreVertical size={16} />
            </button>
            
            {showMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                  }}
                />
                <div className="absolute right-0 mt-1 w-44 rounded-xl bg-white border border-slate-200 shadow-xl py-1 z-20 text-slate-700 animate-slide-in">
                  <button 
                    onClick={(e) => handleMenuAction(e, () => onEditClick(id))}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-slate-50 text-left cursor-pointer"
                  >
                    <Edit size={12} />
                    <span>Edit Location</span>
                  </button>
                  <button 
                    onClick={(e) => handleMenuAction(e, () => onEditClick(id, 'imageUrl'))}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-slate-50 text-left cursor-pointer"
                  >
                    <LinkIcon size={12} />
                    <span>Change Image URL</span>
                  </button>
                  <button 
                    onClick={(e) => handleMenuAction(e, () => onEditClick(id, 'hashtags'))}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-slate-50 text-left cursor-pointer"
                  >
                    <Hash size={12} />
                    <span>Edit Hashtags</span>
                  </button>
                  <button 
                    onClick={(e) => handleMenuAction(e, () => onEditClick(id, 'imagePrompt'))}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-slate-50 text-left cursor-pointer"
                  >
                    <Terminal size={12} />
                    <span>Edit Prompt</span>
                  </button>
                  <button 
                    onClick={handleMarkAsUsedClick}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-slate-50 text-emerald-700 text-left font-semibold cursor-pointer"
                  >
                    <CheckSquare size={12} />
                    <span>Mark as Used</span>
                  </button>
                  <button 
                    onClick={handleFavoriteClick}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-slate-50 text-left cursor-pointer"
                  >
                    <Star size={12} className={isFavorite ? 'fill-yellow-400 text-yellow-400' : ''} />
                    <span>{isFavorite ? 'Remove Favorite' : 'Add to Favorites'}</span>
                  </button>
                  <hr className="my-1 border-slate-100" />
                  <button 
                    onClick={(e) => handleMenuAction(e, () => onDeleteClick(id))}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-red-50 text-red-600 font-semibold text-left cursor-pointer"
                  >
                    <Trash2 size={12} />
                    <span>Delete Location</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Location Region */}
        <p className="text-[10px] text-slate-400 font-semibold mb-1.5 truncate">
          {geoLoc}
        </p>

        {/* Hashtags Area */}
        <div 
          onClick={handleCopyTags}
          className="group/tags text-[11px] font-semibold text-slate-500 leading-tight tracking-wide mb-2.5 hover:text-navy-600 transition-colors select-text cursor-copy flex-grow line-clamp-2"
          title="Click to copy hashtags"
        >
          {formattedTags}
        </div>

        {/* Card Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-50 pt-2 mt-auto">
          {/* Usage Metrics */}
          <div className="flex items-center gap-1 text-[9px] text-slate-400 font-extrabold uppercase">
            <span>🔄 {usageCount}x</span>
            {lastUsed && (
              <span className="flex items-center gap-0.5 tracking-tighter truncate max-w-[62px]" title={lastUsed}>
                <Calendar size={8} />
                {lastUsed.split(',')[0]}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleFavoriteClick}
              className={`p-1 rounded-md border transition-all cursor-pointer ${isFavorite 
                ? 'bg-yellow-50 border-yellow-200 text-yellow-500 hover:bg-yellow-100 shadow-sm' 
                : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
              title={isFavorite ? "Remove favorite" : "Add to favorites"}
            >
              <Star size={12} className={isFavorite ? 'fill-yellow-400' : ''} />
            </button>
            
            <button
              onClick={handleMarkAsUsedClick}
              className="px-2 py-1 text-[9px] font-extrabold tracking-wider uppercase rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 transition-all shadow-sm cursor-pointer shrink-0"
              title="Record as used today"
            >
              Mark Used
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
