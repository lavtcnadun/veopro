import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { LogOut, User, ShieldCheck, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar({ session, profile }: { session: any; profile: any }) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="text-xl font-bold tracking-tighter text-emerald-600">
              VeoPro<span className="text-zinc-900">Lanka</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-4">
            {session ? (
              <>
                {profile?.role === 'admin' ? (
                  <Link to="/admin" className="flex items-center space-x-1 text-sm font-medium text-zinc-600 hover:text-emerald-600 transition-colors">
                    <ShieldCheck size={18} />
                    <span>Admin Panel</span>
                  </Link>
                ) : (
                  <Link to="/dashboard" className="flex items-center space-x-1 text-sm font-medium text-zinc-600 hover:text-emerald-600 transition-colors">
                    <User size={18} />
                    <span>Dashboard</span>
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-zinc-600 hover:text-emerald-600 transition-colors">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-emerald-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-emerald-700 transition-all shadow-sm"
                >
                  Register Now
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-zinc-600">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-zinc-200 px-4 pt-2 pb-6 space-y-2">
          {session ? (
            <>
              {profile?.role === 'admin' ? (
                <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="block py-2 text-zinc-600 font-medium">Admin Panel</Link>
              ) : (
                <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="block py-2 text-zinc-600 font-medium">Dashboard</Link>
              )}
              <button onClick={handleLogout} className="block w-full text-left py-2 text-red-600 font-medium">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block py-2 text-zinc-600 font-medium">Login</Link>
              <Link to="/register" onClick={() => setIsMenuOpen(false)} className="block py-2 text-emerald-600 font-bold">Register Now</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
