import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldAlert, User, Lock, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoginUsernamePassword from '../components/login/LoginUsernamePassword';
import { APP_NAME } from '../constants/branding';
import logoSvg from '../assets/logo.svg';

type PortalMode = 'citizen' | 'official';

const Login = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPortal = (searchParams.get('portal') as PortalMode) || 'citizen';
  const [portalMode, setPortalMode] = useState<PortalMode>(initialPortal);

  // Form states
  const [username, setUsername] = useState(initialPortal === 'citizen' ? 'CITIZEN_DEMO_0001' : 'OFFICER_DEMO_01');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const param = searchParams.get('portal') as PortalMode;
    if (param && (param === 'citizen' || param === 'official')) {
      setPortalMode(param);
      if (param === 'citizen') {
        setUsername('CITIZEN_DEMO_0001');
      } else {
        setUsername('OFFICER_DEMO_01');
      }
    }
  }, [searchParams]);

  const switchPortalMode = (mode: PortalMode) => {
    setPortalMode(mode);
    setSearchParams({ portal: mode });
    setError('');
    if (mode === 'citizen') {
      setUsername('CITIZEN_DEMO_0001');
    } else {
      setUsername('OFFICER_DEMO_01');
    }
  };

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login({ username, password });
      navigate('/app');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSelect = (demoUsername: string) => {
    setUsername(demoUsername);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans relative">
      {/* Map Background Layer with Overlay */}
      <div className="absolute inset-0 bg-map-pattern opacity-95 z-0" />
      <div className="absolute inset-0 map-overlay-dark z-0" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="flex flex-col items-center">
          <img src={logoSvg} alt={`${APP_NAME} Logo`} className="h-16 w-16 mb-2 drop-shadow-md" />
          <h1 className="text-3xl font-black text-white tracking-tight drop-shadow-md">{APP_NAME}</h1>
        </div>
        <h2 className="mt-2 text-center text-xl font-bold text-slate-200">
          {portalMode === 'citizen' ? 'Citizen Services Portal' : 'Official Governance Portal'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-300 font-medium">
          {portalMode === 'citizen' ? (
            <span>Access your linked land records and submit service requests.</span>
          ) : (
            <span>Role-based access for revenue officers, registrars, and admins.</span>
          )}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="glass-panel py-8 px-4 shadow-2xl sm:rounded-xl sm:px-10 border border-slate-200/80">
          
          {/* Portal Switcher Bar */}
          <div className="bg-slate-100/90 p-1 rounded-lg flex mb-6 text-xs sm:text-sm font-semibold border border-slate-200">
            <button
              type="button"
              onClick={() => switchPortalMode('citizen')}
              className={`flex-1 py-2 rounded-md transition flex items-center justify-center gap-1.5 ${
                portalMode === 'citizen'
                  ? 'bg-white text-bhoome-navy shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Search size={15} className="text-bhoome-green" /> Citizen Services
            </button>
            <button
              type="button"
              onClick={() => switchPortalMode('official')}
              className={`flex-1 py-2 rounded-md transition flex items-center justify-center gap-1.5 ${
                portalMode === 'official'
                  ? 'bg-white text-bhoome-navy shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lock size={15} className="text-bhoome-navy" /> Official Portal
            </button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm border border-red-200 mb-6">
              {error}
            </div>
          )}

          {/* Standard Username/Password Login Form */}
          <LoginUsernamePassword
            username={username}
            setUsername={setUsername}
            password={password}
            setPassword={setPassword}
            onSubmit={handleUsernameSubmit}
            submitting={submitting}
          />

          {/* Demo Accounts Quick Login */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-2 bg-white text-slate-500 font-semibold uppercase tracking-wider rounded">
                  {portalMode === 'citizen' ? 'Citizen Demo IDs' : 'Official Demo Accounts'}
                </span>
              </div>
            </div>

            {portalMode === 'citizen' ? (
              /* CITIZEN PORTAL DEMO ACCOUNTS */
              <div className="mt-6 grid grid-cols-3 gap-2.5 text-xs text-slate-700">
                <button
                  type="button"
                  className="bg-emerald-50/80 p-2 rounded border border-emerald-200 text-center hover:bg-emerald-100 transition font-medium"
                  onClick={() => handleDemoSelect('CITIZEN_DEMO_0001')}
                >
                  Citizen 1
                </button>
                <button
                  type="button"
                  className="bg-emerald-50/80 p-2 rounded border border-emerald-200 text-center hover:bg-emerald-100 transition font-medium"
                  onClick={() => handleDemoSelect('CITIZEN_DEMO_0002')}
                >
                  Citizen 2
                </button>
                <button
                  type="button"
                  className="bg-emerald-50/80 p-2 rounded border border-emerald-200 text-center hover:bg-emerald-100 transition font-medium"
                  onClick={() => handleDemoSelect('CITIZEN_DEMO_0003')}
                >
                  Citizen 3
                </button>
                <button
                  type="button"
                  className="bg-emerald-50/80 p-2 rounded border border-emerald-200 text-center hover:bg-emerald-100 transition font-medium"
                  onClick={() => handleDemoSelect('CITIZEN_DEMO_0004')}
                >
                  Citizen 4
                </button>
                <button
                  type="button"
                  className="bg-emerald-50/80 p-2 rounded border border-emerald-200 text-center hover:bg-emerald-100 transition font-medium"
                  onClick={() => handleDemoSelect('CITIZEN_DEMO_0005')}
                >
                  Citizen 5
                </button>
                <button
                  type="button"
                  className="bg-emerald-50/80 p-2 rounded border border-emerald-200 text-center hover:bg-emerald-100 transition font-medium"
                  onClick={() => handleDemoSelect('CITIZEN_DEMO_0006')}
                >
                  Citizen 6
                </button>
              </div>
            ) : (
              /* OFFICIAL PORTAL DEMO ACCOUNTS */
              <div className="mt-6 grid grid-cols-2 gap-2.5 text-xs text-slate-700">
                <button
                  type="button"
                  className="bg-slate-50/80 p-2 rounded border border-slate-200 text-left hover:bg-slate-100 transition font-medium"
                  onClick={() => handleDemoSelect('OFFICER_DEMO_01')}
                >
                  Revenue Officer
                </button>
                <button
                  type="button"
                  className="bg-slate-50/80 p-2 rounded border border-slate-200 text-left hover:bg-slate-100 transition font-medium"
                  onClick={() => handleDemoSelect('OFFICER_DEMO_02')}
                >
                  Sub-Registrar
                </button>
                <button
                  type="button"
                  className="bg-slate-50/80 p-2 rounded border border-slate-200 text-left hover:bg-slate-100 transition font-medium"
                  onClick={() => handleDemoSelect('OFFICER_DEMO_03')}
                >
                  Municipality Officer
                </button>
                <button
                  type="button"
                  className="bg-slate-50/80 p-2 rounded border border-slate-200 text-left hover:bg-slate-100 transition font-medium"
                  onClick={() => handleDemoSelect('ADMIN_DEMO_01')}
                >
                  System Admin
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
