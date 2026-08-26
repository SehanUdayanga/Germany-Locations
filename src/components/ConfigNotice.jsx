import React from 'react';
import { ShieldAlert, Key, Cloud, CheckCircle2, ArrowRight } from 'lucide-react';

export const ConfigNotice = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="max-w-xl w-full bg-slate-800/90 backdrop-blur-xl border border-navy-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl animate-slide-in">
        {/* Header Badge */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-2xl">
            <ShieldAlert size={28} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>Germany Landscapes</span>
              <span>🇩🇪</span>
            </h1>
            <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider mt-0.5">
              Supabase Configuration Required
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          To enable cloud synchronization across your PC, laptop, and mobile devices, configure your Supabase project keys in your environment.
        </p>

        {/* Steps Card */}
        <div className="space-y-4 bg-slate-900/80 border border-slate-700/60 rounded-2xl p-4 sm:p-5 mb-6 text-xs text-slate-300">
          <div className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-navy-600 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">
              1
            </div>
            <div>
              <p className="font-semibold text-white">Create a file named <code className="bg-navy-950 px-1.5 py-0.5 rounded text-amber-400 font-mono">.env</code></p>
              <p className="text-slate-400 mt-0.5">In the root folder of this project (next to package.json).</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-navy-600 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">
              2
            </div>
            <div className="w-full">
              <p className="font-semibold text-white">Add your Supabase Project URL & Anon Key:</p>
              <div className="mt-2 p-3 bg-slate-950 rounded-xl font-mono text-[11px] text-emerald-400 border border-slate-800 space-y-1 select-all overflow-x-auto">
                <div>VITE_SUPABASE_URL=https://your-project-id.supabase.co</div>
                <div>VITE_SUPABASE_ANON_KEY=your-actual-anon-key</div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-navy-600 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">
              3
            </div>
            <div>
              <p className="font-semibold text-white">Run database schema in Supabase:</p>
              <p className="text-slate-400 mt-0.5">
                Paste the contents of <code className="bg-navy-950 px-1.5 py-0.5 rounded text-amber-400 font-mono">supabase/schema.sql</code> into your Supabase SQL Editor and click <strong>Run</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-navy-600 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">
              4
            </div>
            <div>
              <p className="font-semibold text-white">Restart the development server:</p>
              <p className="text-slate-400 mt-0.5">Run <code className="bg-navy-950 px-1.5 py-0.5 rounded text-amber-400 font-mono">npm run dev</code></p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Reload Application</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
