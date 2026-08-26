import React, { useState, useEffect, useRef } from 'react';
import { X, ImageIcon, ShieldAlert, Link2, BarChart2 } from 'lucide-react';
import { generateHashtagFromName } from '../utils/hashtags';
import { useToast } from './Toast';

export const AddLocationModal = ({ onClose, onSave }) => {
  const { showToast } = useToast();
  
  // Form states
  const [imageUrl, setImageUrl] = useState('');
  const [name, setName] = useState('');
  const [locationStr, setLocationStr] = useState('');
  const [category, setCategory] = useState('Historic Town');
  const [hashtag1, setHashtag1] = useState('');
  const [hashtag2, setHashtag2] = useState('#Germany');
  const [prompt, setPrompt] = useState('');
  const [notes, setNotes] = useState('');
  
  // Performance states
  const [likes, setLikes] = useState('');
  const [comments, setComments] = useState('');
  const [shares, setShares] = useState('');
  const [reach, setReach] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Image load validation states
  const [imgChecking, setImgChecking] = useState(false);
  const [imgValid, setImgValid] = useState(null); // null, true, false
  const [bypassCheck, setBypassCheck] = useState(false);

  // Tracking if user manually modified Hashtag 1
  const isHashtag1Dirty = useRef(false);

  // Auto-generate hashtag 1 when name changes (and user hasn't typed in hashtag 1 manually)
  useEffect(() => {
    if (!isHashtag1Dirty.current) {
      setHashtag1(generateHashtagFromName(name));
    }
  }, [name]);

  // Live URL validation checker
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
    }, 600); // Debounce check slightly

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

    // Block saving if URL validation failed, unless bypassed
    if (imgValid === false && !bypassCheck) {
      showToast('Unable to load image. Fix URL or check Bypass.', 'warning');
      return;
    }

    const cleanHashtags = [
      hashtag1.trim(),
      hashtag2.trim()
    ].filter(Boolean);

    const locationData = {
      name: name.trim(),
      location: locationStr.trim() || 'Germany',
      imageUrl: imageUrl.trim(),
      category,
      hashtags: cleanHashtags,
      isProven: false,
      likes: parseInt(likes) || 0,
      comments: parseInt(comments) || 0,
      shares: parseInt(shares) || 0,
      reach: parseInt(reach) || 0,
      imagePrompt: prompt.trim(),
      notes: notes.trim(),
      usageCount: 0,
      lastUsed: null
    };

    setIsSubmitting(true);
    try {
      await onSave(locationData);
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
            <h2 className="text-xl font-bold text-slate-800">Add New Landscape Image</h2>
            <p className="text-xs text-slate-400 font-medium">Add another scenic spot to your Facebook content library</p>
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
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste image URL here (e.g. https://images.unsplash.com/...)"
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
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 max-h-[160px]">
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
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter location name (e.g. Burg Eltz)"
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
                placeholder="Enter city or region (e.g. Wierschem, Rhineland-Palatinate)"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium"
                required
              />
            </div>
          </div>

          {/* Category Selection */}
          <div className="flex flex-col gap-1.5">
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

          {/* Dynamic Hashtags Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 uppercase tracking-wider block">Hashtag 1 (Location Tag)</label>
              <input
                type="text"
                value={hashtag1}
                onChange={(e) => {
                  isHashtag1Dirty.current = true;
                  setHashtag1(e.target.value);
                }}
                placeholder="#YourGeneratedTag"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 uppercase tracking-wider block">Hashtag 2 (Base Tag)</label>
              <input
                type="text"
                value={hashtag2}
                onChange={(e) => setHashtag2(e.target.value)}
                placeholder="#Germany"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium"
              />
            </div>
          </div>

          {/* Image Gen Prompt */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 uppercase tracking-wider block">Location-Specific Prompt Instructions</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe location details to override base AI prompt (e.g. Preserve Dresden Frauenkirche. Set in a quiet summer day...)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium h-20 resize-y"
            />
            <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
              Note: The base realistic rendering prompt will be prepended automatically when copying.
            </p>
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 uppercase tracking-wider block">Curator Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add posting scheduling notes or other remarks..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-400 text-slate-800 text-xs font-medium"
            />
          </div>

          {/* Manual Performance statistics */}
          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1">
              <BarChart2 size={12} />
              <span>Initial Facebook Performance Stats (Optional)</span>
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

          {/* Copyright warnings */}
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
              {isSubmitting ? 'Saving...' : 'Save Location'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
