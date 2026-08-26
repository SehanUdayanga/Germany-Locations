import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { useToast } from './Toast';

export const CopyButton = ({ 
  text, 
  toastMessage = "Copied to clipboard", 
  className = "", 
  children,
  iconSize = 14,
  buttonText = "",
  onCopy = null
}) => {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async (e) => {
    e.stopPropagation(); // Avoid triggering details modal
    if (!text) return;
    
    const success = await copyToClipboard(text);
    if (success) {
      setCopied(true);
      showToast(toastMessage, 'success');
      if (onCopy) onCopy();
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast("Failed to copy to clipboard", 'warning');
    }
  };

  return (
    <button
      onClick={handleCopy}
      type="button"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 transition-all duration-200 shadow-sm ${className}`}
      title="Click to copy"
    >
      {copied ? (
        <Check size={iconSize} className="text-emerald-600 animate-pulse-subtle" />
      ) : (
        <Copy size={iconSize} className="text-slate-400 group-hover:text-slate-600" />
      )}
      {buttonText && <span>{buttonText}</span>}
      {children}
    </button>
  );
};
