/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase, isConfigured } from './lib/supabase';
import { Profile } from './types';
import { AlertTriangle, ExternalLink } from 'lucide-react';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminPanel from './pages/AdminPanel';
import Navbar from './components/Navbar';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isConfigured) {
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  const ConfigError = () => (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-zinc-50 p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-zinc-100 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 text-amber-600 mb-6">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-2xl font-bold text-zinc-900 mb-4">Supabase Not Configured</h2>
        <p className="text-zinc-600 mb-8 leading-relaxed">
          This feature requires Supabase configuration. Please set your environment variables in your hosting provider's dashboard (e.g., Netlify).
        </p>
        <div className="space-y-3 text-left mb-8">
          <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 font-mono text-xs break-all">
            VITE_SUPABASE_URL
          </div>
          <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 font-mono text-xs break-all">
            VITE_SUPABASE_ANON_KEY
          </div>
        </div>
        <a 
          href="https://supabase.com/dashboard" 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center text-emerald-600 font-bold hover:underline"
        >
          Get your keys from Supabase Dashboard <ExternalLink size={16} className="ml-1" />
        </a>
      </div>
    </div>
  );

  return (
    <Router>
      <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans">
        <Navbar session={session} profile={profile} />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route 
              path="/login" 
              element={!isConfigured ? <ConfigError /> : !session ? <Login /> : <Navigate to={profile?.role === 'admin' ? '/admin' : '/dashboard'} />} 
            />
            <Route 
              path="/register" 
              element={!isConfigured ? <ConfigError /> : !session ? <Register /> : <Navigate to="/dashboard" />} 
            />
            
            {/* Protected Routes */}
            <Route 
              path="/dashboard" 
              element={!isConfigured ? <ConfigError /> : session ? <UserDashboard profile={profile} /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/admin" 
              element={!isConfigured ? <ConfigError /> : session && profile?.role === 'admin' ? <AdminPanel /> : <Navigate to="/login" />} 
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
