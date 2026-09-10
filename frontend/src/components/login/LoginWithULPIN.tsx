import React, { useState } from 'react';
import { KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';

interface LoginWithULPINProps {
  ulpin: string;
  setUlpin: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
}

const LoginWithULPIN: React.FC<LoginWithULPINProps> = ({
  ulpin,
  setUlpin,
  password,
  setPassword,
  onSubmit,
  submitting,
}) => {
  const [patternWarning, setPatternWarning] = useState('');

  // Pattern: XX-XXX-XXX-000000 (loose regex validation)
  const ulpinRegex = /^[A-Z0-9]{2}-[A-Z0-9]{3}-[A-Z0-9]{3}-\d{6}$/i;

  const handleUlpinChange = (val: string) => {
    setUlpin(val);
    if (val.trim() && !ulpinRegex.test(val.trim())) {
      setPatternWarning('Expected format: XX-XXX-XXX-000000 (e.g., PP-NVN-SRY-000001)');
    } else {
      setPatternWarning('');
    }
  };

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <div>
        <label htmlFor="ulpin" className="block text-sm font-medium text-slate-700 flex items-center justify-between">
          <span>Unique Land Parcel Identification Number (ULPIN)</span>
          <span className="text-xs text-bhoome-navy font-semibold">GIS Identity</span>
        </label>
        <div className="mt-1 relative rounded-md shadow-sm">
          <input
            id="ulpin"
            name="ulpin"
            type="text"
            required
            value={ulpin}
            onChange={(e) => handleUlpinChange(e.target.value)}
            placeholder="PP-NVN-SRY-000001"
            className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-bhoome-navy focus:border-bhoome-navy sm:text-sm font-mono"
          />
        </div>
        {patternWarning ? (
          <p className="mt-1 text-xs text-amber-600 flex items-center gap-1">
            <AlertCircle size={12} /> {patternWarning}
          </p>
        ) : (
          <p className="mt-1 text-xs text-slate-500">
            Format pattern: XX-XXX-XXX-000000 (Resolves to linked parcel owner)
          </p>
        )}
      </div>

      <div>
        <label htmlFor="ulpin-password" className="block text-sm font-medium text-slate-700">
          Password
        </label>
        <div className="mt-1">
          <input
            id="ulpin-password"
            name="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-bhoome-navy focus:border-bhoome-navy sm:text-sm"
          />
        </div>
      </div>

      <div className="bg-slate-50 p-3 rounded-md border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
        <KeyRound className="h-4 w-4 text-bhoome-navy mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold text-slate-800">ULPIN Direct Authentication</span>
          <p className="text-slate-500">Resolves parcel ownership directly via the Land Stack API Gateway without needing a traditional username.</p>
        </div>
      </div>

      <div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-bhoome-navy hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-bhoome-navy transition disabled:opacity-50"
        >
          {submitting ? 'Authenticating ULPIN...' : 'Sign in with ULPIN'}
        </button>
      </div>
    </form>
  );
};

export default LoginWithULPIN;
