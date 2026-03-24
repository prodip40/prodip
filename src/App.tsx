import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { Train, Ticket, ShieldCheck, User, LogOut, Menu, X, Search, QrCode, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import { auth } from './firebase';
import { signOut } from 'firebase/auth';

// Pages (to be created)
import Home from './pages/Home';
import Login from './pages/Login';
import SearchResults from './pages/Search';
import Booking from './pages/Booking';
import Tickets from './pages/Tickets';
import Verify from './pages/Verify';
import Admin from './pages/Admin';

function Navigation() {
  const { user, profile, isAdmin, isVerifier } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-emerald-700 font-bold text-xl">
              <Train className="w-8 h-8" />
              <span className="hidden sm:inline">BD Railway Blockchain</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-emerald-700 font-medium">Search</Link>
            {user && (
              <>
                <Link to="/tickets" className="text-gray-600 hover:text-emerald-700 font-medium">My Tickets</Link>
                {isVerifier && (
                  <Link to="/verify" className="flex items-center gap-1 text-emerald-700 font-medium">
                    <QrCode className="w-4 h-4" /> Verify
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" className="flex items-center gap-1 text-emerald-700 font-medium">
                    <LayoutDashboard className="w-4 h-4" /> Admin
                  </Link>
                )}
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                  <span className="text-sm text-gray-500">{profile?.displayName || user.email}</span>
                  <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}
            {!user && (
              <Link to="/login" className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors">
                Login / Register
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-500 p-2">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 space-y-2">
          <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">Search</Link>
          {user ? (
            <>
              <Link to="/tickets" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">My Tickets</Link>
              {isVerifier && <Link to="/verify" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-emerald-700 font-medium">Verify Tickets</Link>}
              {isAdmin && <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-emerald-700 font-medium">Admin Dashboard</Link>}
              <div className="pt-4 border-t border-gray-100">
                <p className="px-3 text-sm text-gray-500 mb-2">{user.email}</p>
                <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-red-600 font-medium">Logout</button>
              </div>
            </>
          ) : (
            <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-emerald-600 font-medium">Login / Register</Link>
          )}
        </div>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 font-sans">
          <Navigation />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/booking/:scheduleId" element={<Booking />} />
              <Route path="/tickets" element={<Tickets />} />
              <Route path="/verify" element={<Verify />} />
              <Route path="/admin" element={<Admin />} />
            </Routes>
          </main>
          
          <footer className="bg-white border-t border-gray-200 py-12 mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <div className="flex justify-center items-center gap-2 text-emerald-800 font-bold mb-4">
                <Train className="w-6 h-6" />
                <span>Bangladesh Railway Blockchain Ticketing</span>
              </div>
              <p className="text-gray-500 text-sm">
                &copy; 2026 Bangladesh Railway. Powered by Permissioned Blockchain Layer.
              </p>
              <div className="flex justify-center gap-6 mt-6 text-xs text-gray-400 uppercase tracking-widest">
                <span>Immutable Audit Trail</span>
                <span>•</span>
                <span>Zero Double Booking</span>
                <span>•</span>
                <span>Secure QR Verification</span>
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
