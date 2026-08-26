import React, { useState, useEffect, useRef } from 'react';
import { X, ImageIcon, Link2, BarChart2, ShieldAlert } from 'lucide-react';
import { formatHashtags, parseHashtagString } from '../utils/hashtags';
import { useToast } from './Toast';

export const EditLocationModal = ({ 
  location, 
  onClose, 
  onSave, 
  initialFocusField = null 
}) => {
  const { showToast } = useToast();
  
  if (!location) return null;

  const { id } = location;

  // Form states
  const [imageUrl, setImageUrl] = useState(location.imageUrl || '');
  const [name, setName] = useState(location.name || '');
  const [locationStr, setLocationStr] = useState(location.location || '');
  const [category, setCategory] = useState(location.category || 'Historic Town');
  const [hashtagsStr, setHashtagsStr] = useState(formatHashtags(location.hashtags));
  const [prompt, setPrompt] = useState(location.imagePrompt || '');
  const [notes, setNotes] = useState(location.notes || '');
  const [isProven, setIsProven] = useState(location.isProven || false);
  
  // Performance states
  const [likes, setLikes] = useState(location.likes !== undefined ? location.likes : '');
  const [comments, setComments] = useState(location.comments !== undefined ? location.comments : '');
  const [shares, setShares] = useState(location.shares !== undefined ? location.shares : '');
  const [reach, setReach] = useState(location.reach !== undefined ? location.reach : '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live URL validation checker states
  const [imgChecking, setImgChecking] = useState(false);
  const [imgValid, setImgValid] = useState(null); // null, true, false
  const [bypassCheck, setBypassCheck] = useState(false);

  // Field refs for focus
  const imageFieldRef = useRef(null);
  const nameFieldRef = useRef(null);
  const hashtagsFieldRef = useRef(null);
  const promptFieldRef = useRef(null);

  // Focus effect based on trigger field
  useEffect(() => {
    setTimeout(() => {
      if (initialFocusField === 'imageUrl' && imageFieldRef.current) {
        imageFieldRef.current.focus();
        imageFieldRef.current.select();
      } else if (initialFocusField === 'hashtags' && hashtagsFieldRef.current) {
        hashtagsFieldRef.current.focus();
        hashtagsFieldRef.current.select();
      } else if (initialFocusField === 'imagePrompt' && promptFieldRef.current) {
        promptFieldRef.current.focus();
        promptFieldRef.current.select();
      } else if (nameFieldRef.current) {
        nameFieldRef.current.focus();
      }
    }, 100);
  }, [initialFocusField]);

  // Live URL checker
  useEffect(() => {
    if (!imageUrl) {
      setImgValid(null);
      return;
    }

    setImgChecking(true);
    setImgValid(null);

    const timer = setTimeout(() => {
      const img = new Image();
      img.onload = () => {
        setImgValid(true);
        setImgChecking(false);
      };
      img.onerror = () => {
        setImgValid(false);
        setImgChecking(false);
      };
      img.src = imageUrl;
    }, 600);

    return () => clearTimeout(timer);
  }, [imageUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast('Location name is required', 'warning');
      return;
    }

    if (!imageUrl.trim()) {
      showToast('Image URL is required', 'warning');
      return;
    }

    // Check image validation block unless bypassed
    if (imgValid === false && !bypassCheck) {
      showToast('Unable to load image. Fix URL or check Bypass.', 'warning');
      return;
    }

    const parsedHashtags = parseHashtagString(hashtagsStr);

    const updatedData = {
      name: name.trim(),
      location: locationStr.trim() || 'Germany',
      imageUrl: imageUrl.trim(),
      category,
      hashtags: parsedHashtags,
      isProven,
      likes: parseInt(likes) || 0,
      comments: parseInt(comments) || 0,
      shares: parseInt(shares) || 0,
      reach: parseInt(reach) || 0,
      imagePrompt: prompt.trim(),
      notes: notes.trim()
    };

    setIsSubmitting(true);
    try {
      await onSave(id, updatedData);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = [
    'Castle', 'City', 'Historic Town', 'Bridge', 'Nature', 
    'Mountain', 'Landmark', 'Museum', 'Architecture', 'Village', 
    'Automotive', 'Region', 'Other'
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div 
        className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 md:p-8 animate-slide-in relative flex flex-col text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5 select-none">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Edit Location Details</h2>
            <p className="text-xs text-slate-400 font-medium">Update the metadata for "{location.name}"</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-slate-600">
          
          {/* Image URL & Live Preview */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 uppercase tracking-wider block">Image URL *</label>
            <div className="relative">
              <input
                ref={imageFieldRef}
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste image URL here..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium"
                required
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Link2 size={14} />
              </div>
            </div>

            {/* Validation State and Preview Area */}
            {imageUrl && (
              <div className="mt-2 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Image Verification Status</span>
                  {imgChecking && <span className="text-navy-600 text-[10px]">Verifying URL...</span>}
                  {imgValid === true && <span className="text-emerald-600 text-[10px]">✓ Valid image loaded</span>}
                  {imgValid === false && (
                    <span className="text-rose-600 text-[10px]">Unable to load this image URL. Please check the URL.</span>
                  )}
                </div>

                {imgValid === true && (
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 max-h-[160px] w-full">
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}

                {imgValid === false && (
                  <div className="flex flex-col gap-2">
                    <div className="aspect-[4/3] rounded-xl bg-slate-200 border border-dashed border-slate-300 flex items-center justify-center max-h-[100px] text-slate-400">
                      <ImageIcon size={24} />
                    </div>
                    <label className="flex items-center gap-2 text-[10px] text-slate-500 font-bold select-none cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={bypassCheck}
                        onChange={(e) => setBypassCheck(e.target.checked)}
                        className="rounded text-navy-600 focus:ring-navy-400"
                      />
                      <span>Bypass verification and save this URL anyway</span>
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Place Name and City */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 uppercase tracking-wider block">Place Name *</label>
              <input
                ref={nameFieldRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter location name..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 uppercase tracking-wider block">City / Region *</label>
              <input
                type="text"
                value={locationStr}
                onChange={(e) => setLocationStr(e.target.value)}
                placeholder="Enter city or region..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium"
                required
              />
            </div>
          </div>

          {/* Category Selection & Proven Flag */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-slate-500 uppercase tracking-wider block">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium bg-white cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            
            <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200 h-[42px] select-none">
              <input 
                type="checkbox"
                id="editIsProven"
                checked={isProven}
                onChange={(e) => setIsProven(e.target.checked)}
                className="rounded text-red-600 focus:ring-red-500 cursor-pointer"
              />
              <label htmlFor="editIsProven" className="text-slate-700 font-bold cursor-pointer flex items-center gap-1">
                <span>🔥</span>
                <span>Mark as Proven Performer</span>
              </label>
            </div>
          </div>

          {/* Hashtags Editor (Space separated) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 uppercase tracking-wider block">Social Hashtags (Space Separated)</label>
            <input
              ref={hashtagsFieldRef}
              type="text"
              value={hashtagsStr}
              onChange={(e) => setHashtagsStr(e.target.value)}
              placeholder="#Tag1 #Tag2 #Germany 🇩🇪 🇩🇪"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium"
            />
          </div>

          {/* Image Gen Prompt */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 uppercase tracking-wider block">Location-Specific Prompt Instructions</label>
            <textarea
              ref={promptFieldRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe location details to override base AI prompt..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium h-20 resize-y"
            />
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 uppercase tracking-wider block">Curator Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Post scheduling notes..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium"
            />
          </div>

          {/* Performance stats */}
          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1">
              <BarChart2 size={12} />
              <span>Facebook Performance Stats</span>
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Likes</span>
                <input 
                  type="number" 
                  value={likes} 
                  onChange={(e) => setLikes(e.target.value)} 
                  placeholder="0"
                  className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 font-semibold focus:outline-none bg-white"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Comments</span>
                <input 
                  type="number" 
                  value={comments} 
                  onChange={(e) => setComments(e.target.value)} 
                  placeholder="0"
                  className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 font-semibold focus:outline-none bg-white"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Shares</span>
                <input 
                  type="number" 
                  value={shares} 
                  onChange={(e) => setShares(e.target.value)} 
                  placeholder="0"
                  className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 font-semibold focus:outline-none bg-white"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Reach</span>
                <input 
                  type="number" 
                  value={reach} 
                  onChange={(e) => setReach(e.target.value)} 
                  placeholder="0"
                  className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 font-semibold focus:outline-none bg-white"
                />
              </div>
            </div>
          </div>

          {/* Copyright Warning */}
          <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-100 rounded-xl text-[10.5px] text-amber-800 leading-normal select-none">
            <ShieldAlert size={16} className="text-amber-500 shrink-0 mt-0.5" />
            <p>
              <strong>IMPORTANT:</strong> Only use images that you have permission or a suitable license to use. An image URL does not automatically grant reuse rights.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-6 select-none">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
