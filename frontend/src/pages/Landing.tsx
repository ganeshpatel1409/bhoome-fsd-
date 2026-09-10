import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Search, FileText, Lock } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '../constants/branding';
import logoSvg from '../assets/logo.svg';

const Landing = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-900 font-sans relative">
      {/* Map Background Layer with Overlay */}
      <div className="absolute inset-0 bg-map-pattern opacity-95 z-0" />
      <div className="absolute inset-0 map-overlay-dark z-0" />

      {/* Header */}
      <header className="bg-bhoome-navy/90 backdrop-blur-md text-white px-8 py-5 shadow-lg flex items-center justify-between z-10 border-b border-slate-700/80">
        <div className="flex items-center gap-3">
          <img src={logoSvg} alt={`${APP_NAME} Logo`} className="h-10 w-10 shrink-0 drop-shadow-md" />
          <h1 className="text-3xl font-black tracking-tight">{APP_NAME}</h1>
        </div>
        <div className="text-xs font-bold opacity-90 uppercase tracking-widest border border-slate-700 rounded-lg px-3 py-1.5 bg-slate-800/80 text-emerald-400">
          Government Platform
        </div>
      </header>

      {/* Hero Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 z-10">
        <div className="max-w-4xl text-center mb-12">
          <h2 className="text-5xl font-extrabold text-white mb-6 tracking-tight leading-tight drop-shadow-md">
            Secure, Parcel-Centric <span className="text-bhoome-green">Land Governance</span>
          </h2>
          <p className="text-lg text-slate-200 max-w-2xl mx-auto mb-10 leading-relaxed font-medium drop-shadow-sm">
            {APP_TAGLINE}. Discover parcel information, review GIS context, process workflows securely, and maintain complete, immutable audit trails centered around the ULPIN.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link to="/login?portal=citizen" className="group flex flex-col items-center p-8 glass-panel rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-slate-200/80 w-64 hover:border-bhoome-green">
              <div className="bg-emerald-50 p-4 rounded-full text-bhoome-green mb-4 group-hover:scale-110 transition-transform border border-emerald-200">
                <Search size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2 text-slate-900">Citizen Services</h3>
              <p className="text-xs text-slate-600 text-center font-medium">View your linked parcels and submit service requests.</p>
            </Link>
            
            <Link to="/login?portal=official" className="group flex flex-col items-center p-8 glass-panel rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-slate-200/80 w-64 hover:border-bhoome-navy">
              <div className="bg-slate-100 p-4 rounded-full text-bhoome-navy mb-4 group-hover:scale-110 transition-transform border border-slate-200">
                <Lock size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2 text-slate-900">Official Portal</h3>
              <p className="text-xs text-slate-600 text-center font-medium">Process workflows, verify records, and access role-based tools.</p>
            </Link>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full px-4">
          <div className="glass-panel p-6 rounded-xl border border-slate-200 shadow-lg">
            <h4 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-2">
              <FileText size={16} className="text-bhoome-green" /> Single Source ULPIN Key
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Integrates 6 independent departmental data domains linked by a unified ULPIN reference.
            </p>
          </div>
          <div className="glass-panel p-6 rounded-xl border border-slate-200 shadow-lg">
            <h4 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-2">
              <ShieldAlert size={16} className="text-bhoome-navy" /> Role-Based Approval Rights
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Cross-department verification view with strict server-side edit ownership enforcement.
            </p>
          </div>
          <div className="glass-panel p-6 rounded-xl border border-slate-200 shadow-lg">
            <h4 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-2">
              <Search size={16} className="text-bhoome-green" /> GIS Boundary Rendering
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Precision non-overlapping cadastral polygons bounded by official road boundaries.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-bhoome-navy/90 text-slate-400 py-6 px-8 text-center text-xs border-t border-slate-800 z-10">
        <p className="font-semibold">{APP_NAME} — Land Stack Interoperability & Government Platform</p>
      </footer>
    </div>
  );
};

export default Landing;
