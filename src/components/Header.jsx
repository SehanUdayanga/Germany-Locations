import React, { useState, useRef } from 'react';
import { SearchBar } from './SearchBar';
import { 
  Plus, 
  Settings, 
  RotateCcw, 
  ShieldAlert, 
  X, 
  Download, 
  Upload, 
  User as UserIcon, 
  LogOut, 
  Cloud, 
  CloudOff, 
  ChevronDown, 
  CheckCircle2, 
  Info 
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useToast } from './Toast';

export const Header = ({ 
  user,
  searchQuery, 
  setSearchQuery, 
  onAddClick, 
  onResetClick,
  onExportClick,
  onImportClick,
  isOnline = true,
  isSaving = false
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [importReport, setImportReport] = useState(null);
  const fileInputRef = useRef(null);
  const mobileFileInputRef = useRef(null);
  const { showToast } = useToast();

  const userDisplayName = user?.email ? user.email.split('@')[0] : 'Account';

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      showToast('✓ Signed out successfully', 'info');
    } catch (err) {
      console.error('Logout error:', err);
      showToast('Error signing out', 'error');
    }
  };

  const handleExportBackup = async () => {
    try {
      if (onExportClick) {
        const backupData = await onExportClick();
        const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `germany-landscapes-backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('✓ Cloud backup exported successfully', 'success');
        setShowSettings(false);
        setShowUserMenu(false);
      }
    } catch (error) {
      showToast('Failed to export backup data', 'error');
      console.error(error);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (onImportClick) {
          const result = await onImportClick(parsed);
          setImportReport(result);
          showToast(`✓ Imported ${result.importedCount} locations!`, 'success');
          setShowSettings(false);
          setShowUserMenu(false);
        }
      } catch (err) {
        console.error('Import error:', err);
        showToast(err.message || 'Failed to parse backup JSON file.', 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <header className="glass-header text-white border-b border-navy-800 sticky top-0 z-40 transition-all duration-300 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Title and Branding */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
              <span>Germany Landscapes</span>
              <span className="text-lg animate-pulse-subtle">🇩🇪</span>
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-[11px] text-navy-300 font-medium tracking-wide uppercase">
                Content Selection Library
              </p>
              <span className="text-navy-600 text-[10px]">•</span>
              {/* Cloud Sync Status Indicator */}
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                {isOnline ? (
                  <>
                    <Cloud size={11} className={isSaving ? "animate-bounce" : ""} />
                    <span>{isSaving ? "Syncing..." : "Cloud Synced"}</span>
                  </>
                ) : (
                  <>
                    <CloudOff size={11} className="text-amber-400" />
                    <span className="text-amber-400">Offline Mode</span>
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-lg text-navy-300 hover:text-white hover:bg-navy-900 transition-colors"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Search, Add and User Menu */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
          
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
            <button
              onClick={onAddClick}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all duration-200 w-full sm:w-auto cursor-pointer"
            >
              <Plus size={16} />
              <span>Add New Image</span>
            </button>

            {/* Desktop User / Settings Dropdown */}
            <div className="relative hidden md:block">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border border-navy-700 hover:bg-navy-800 hover:text-white transition-colors cursor-pointer text-xs font-semibold ${
                  showUserMenu ? 'bg-navy-800 text-white' : 'text-navy-200'
                }`}
                title="Account & Settings"
              >
                <div className="w-6 h-6 rounded-full bg-navy-600 text-white flex items-center justify-center font-bold text-xs uppercase">
                  {userDisplayName.charAt(0)}
                </div>
                <span className="max-w-[100px] truncate capitalize">{userDisplayName}</span>
                <ChevronDown size={14} className="text-navy-400" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-2xl py-2 text-slate-800 z-50 animate-slide-in">
                  {/* Account Header */}
                  <div className="px-4 py-3 border-b border-slate-100 flex flex-col">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Signed in as</span>
                    <span className="font-semibold text-xs text-slate-800 truncate mt-0.5">{user?.email || 'Authenticated User'}</span>
                  </div>

                  <div className="p-2 flex flex-col gap-1">
                    {/* Export */}
                    <button
                      onClick={handleExportBackup}
                      className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                    >
                      <Download size={15} className="text-slate-400" />
                      <span>Export Data (JSON)</span>
                    </button>

                    {/* Import */}
                    <input 
                      ref={fileInputRef}
                      type="file"
                      accept=".json"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current && fileInputRef.current.click()}
                      className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                    >
                      <Upload size={15} className="text-slate-400" />
                      <span>Import Data (JSON)</span>
                    </button>

                    <hr className="border-slate-100 my-1" />

                    {/* Reset */}
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onResetClick();
                      }}
                      className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                    >
                      <RotateCcw size={15} className="text-rose-500" />
                      <span>Reset to Default Locations</span>
                    </button>

                    <hr className="border-slate-100 my-1" />

                    {/* Logout */}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 rounded-xl transition-colors cursor-pointer"
                    >
                      <LogOut size={15} className="text-slate-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-5 text-slate-800 animate-slide-in shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-navy-600 text-white flex items-center justify-center font-bold text-xs uppercase">
                  {userDisplayName.charAt(0)}
                </div>
                <div>
                  <span className="font-bold text-xs text-slate-800 block truncate max-w-[180px]">{user?.email}</span>
                  <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                    <Cloud size={10} /> Cloud Synced
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setShowSettings(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="py-4 flex flex-col gap-2.5">
              <button
                onClick={handleExportBackup}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Download size={14} className="text-slate-500" />
                <span>Export Data Backup (JSON)</span>
              </button>
              
              <input 
                ref={mobileFileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => mobileFileInputRef.current && mobileFileInputRef.current.click()}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Upload size={14} className="text-slate-500" />
                <span>Import Data Backup (JSON)</span>
              </button>

              <hr className="border-slate-100 my-1" />

              <button
                onClick={() => {
                  setShowSettings(false);
                  onResetClick();
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-rose-200 text-rose-600 font-bold text-xs hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>Reset to Default Locations</span>
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer mt-2"
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Results Modal */}
      {importReport && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl animate-slide-in text-slate-800 border border-slate-100 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={26} />
            </div>
            <h3 className="font-extrabold text-slate-800 text-base">Import Summary</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Your backup file was processed and synced to Supabase:
            </p>

            <div className="bg-slate-50 rounded-2xl p-4 text-xs space-y-2 text-left mb-5 border border-slate-100">
              <div className="flex items-center justify-between text-emerald-700 font-semibold">
                <span>✓ Locations Imported:</span>
                <span className="font-bold">{importReport.importedCount}</span>
              </div>
              <div className="flex items-center justify-between text-amber-700 font-medium">
                <span>↷ Duplicates Skipped:</span>
                <span>{importReport.skippedCount}</span>
              </div>
              {importReport.rejectedCount > 0 && (
                <div className="flex items-center justify-between text-rose-700 font-medium">
                  <span>✕ Invalid Rejected:</span>
                  <span>{importReport.rejectedCount}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => setImportReport(null)}
              className="w-full py-2.5 rounded-xl bg-navy-700 hover:bg-navy-600 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
