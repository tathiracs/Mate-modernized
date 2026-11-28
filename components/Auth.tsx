import { useAuthContext } from '@asgardeo/auth-react';
import { ArrowRight, BookOpen, Sparkles, Zap } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from './Button';

interface AuthProps {
  onSuccess: () => void;
  onSwitchMode: () => void;
}

export const LoginView: React.FC<AuthProps> = ({ onSuccess, onSwitchMode }) => {
  const { signIn, state } = useAuthContext();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  useEffect(() => { if (state.isAuthenticated) onSuccess(); }, [state.isAuthenticated, onSuccess]);
  const handleLogin = async () => {
    setPending(true);
    setError(null);
    try { await signIn(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.'); }
    finally { setPending(false); }
  };
  return (
    <div className="min-h-screen bg-white dark:bg-[#050505] flex flex-col md:flex-row">
      <div className="hidden md:flex w-1/2 bg-[#050505] relative overflow-hidden flex-col justify-between p-12 text-white border-r border-white/10">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0052FF]/20 via-transparent to-[#00FF85]/10" />
        <div className="relative z-10">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#0052FF] to-[#00FF85] flex items-center justify-center mb-8 font-bold text-2xl">M</div>
          <h1 className="text-5xl font-bold leading-tight mb-6">Your study journey,<br /><span className="text-[#00FF85]">better together.</span></h1>
          <p className="text-lg text-gray-400 max-w-md">Share notes, find answers, and learn with your campus community.</p>
        </div>
        <div className="relative z-10 space-y-4">
          {[{ icon: BookOpen, text: 'Study materials from your peers' }, { icon: Sparkles, text: 'AI tools to help you understand' }, { icon: Zap, text: 'Earn Spark Points by helping others' }].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl"><Icon className="text-[#00FF85]" size={20} /><span>{text}</span></div>
          ))}
        </div>
      </div>
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-12 min-h-screen">
        <div className="max-w-md w-full space-y-8">
          <div><h2 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome to Mate</h2><p className="mt-3 text-gray-500">Sign in or create an account to join your learning community.</p></div>
          <Button onClick={handleLogin} disabled={pending || state.isLoading} className="w-full py-4 text-lg font-bold">
            {pending ? 'Opening sign-in...' : 'Continue with Asgardeo'} <ArrowRight className="ml-2" size={20} />
          </Button>
          {error && <p role="alert" className="text-red-500 text-sm">{error}</p>}
          <p className="text-sm text-gray-500">New to Mate? You can create your account on the sign-in page, then complete your academic profile here.</p>
        </div>
      </div>
    </div>
  );
};

export const RegisterView = LoginView;
