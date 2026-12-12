import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Menu, X, User, ArrowLeft, Shield, LogOut, LayoutDashboard, FileText, CheckSquare, PlusCircle } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isHomePage = location.pathname === '/';

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.');
    navigate('/login');
  };

  return (
    <nav className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-18">

          {/* Left: Navigation Actions */}
          <div className="flex items-center gap-3 w-1/3">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <X size={26} strokeWidth={2} /> : <Menu size={26} strokeWidth={2} />}
            </button>
            {!isHomePage && (
              <button
                onClick={() => navigate(-1)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-600 hover:text-blue-900 hover:bg-slate-100 font-semibold text-xs transition"
                title="Go Back"
              >
                <ArrowLeft size={16} strokeWidth={2.5} />
                <span>Back</span>
              </button>
            )}
          </div>

          {/* Logo (Center) */}
          <div className="w-1/3 flex justify-center">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl group-hover:bg-slate-50 transition">
                <img src="/logo-icon.jpg" alt="PaveTrack Icon" className="h-9 w-auto object-contain mix-blend-multiply drop-shadow-xs" />
                <div className="flex flex-col text-left">
                  <span className="font-extrabold text-lg leading-tight tracking-tight text-slate-900 flex items-center gap-1">
                    PaveTrack
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 inline-block"></span>
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase -mt-0.5">Civic AI Platform</span>
                </div>
              </div>
            </Link>
          </div>

          {/* Profile / Account Area (Right) */}
          <div className="flex items-center w-1/3 justify-end relative gap-2">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-1.5 pl-3 rounded-full border border-slate-200 hover:border-slate-300 hover:shadow-xs transition bg-slate-50 text-slate-800 focus:outline-none"
                >
                  <span className="text-xs font-bold max-w-[100px] truncate hidden md:inline">
                    {user.name?.split(' ')[0] || 'Account'}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-blue-900 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {user.name ? user.name[0].toUpperCase() : <User size={16} />}
                  </div>
                </button>

                {/* Dropdown for authenticated users */}
                {dropdownOpen && (
                  <div 
                    className="absolute right-0 top-12 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 mt-2 z-50 text-left animate-in fade-in zoom-in-95"
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                      <p className="text-sm font-bold text-slate-900 truncate">{user.name || 'User'}</p>
                      <p className="text-xs text-slate-500 font-mono truncate">{user.email}</p>
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="capitalize text-[10px] font-extrabold tracking-wide text-blue-900 bg-blue-100/80 px-2 py-0.5 rounded-md uppercase">
                          {user.role}
                        </span>
                        {user.approval_status === 'pending' ? (
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md">
                            ⏳ Pending Approval
                          </span>
                        ) : user.approval_status === 'rejected' ? (
                          <span className="text-[10px] font-bold bg-rose-100 text-rose-900 px-2 py-0.5 rounded-md">
                            ✕ Rejected
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-md">
                            ✓ Active
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="py-1">
                      <Link 
                        to="/dashboard" 
                        onClick={() => setDropdownOpen(false)} 
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 font-semibold transition"
                      >
                        <LayoutDashboard size={15} className="text-slate-400" />
                        {user.role === 'admin' ? 'Administrator Portal' : 'My Dashboard'}
                      </Link>

                      {user.role === 'admin' && (
                        <Link 
                          to="/admin" 
                          onClick={() => setDropdownOpen(false)} 
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-blue-800 hover:bg-blue-50 font-bold transition"
                        >
                          <Shield size={15} className="text-blue-600" />
                          Account Approvals Queue
                        </Link>
                      )}

                      {user.role === 'municipal' && user.approval_status === 'approved' && (
                        <Link 
                          to="/all-complaints" 
                          onClick={() => setDropdownOpen(false)} 
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 font-medium transition"
                        >
                          <FileText size={15} className="text-slate-400" />
                          All Complaints Registry
                        </Link>
                      )}

                      {user.role === 'contractor' && user.approval_status === 'approved' && (
                        <Link 
                          to="/my-assignments" 
                          onClick={() => setDropdownOpen(false)} 
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 font-medium transition"
                        >
                          <CheckSquare size={15} className="text-slate-400" />
                          My Assigned Work
                        </Link>
                      )}

                      {(!user.role || user.role === 'citizen' || user.approval_status !== 'approved') && (
                        <Link 
                          to="/report" 
                          onClick={() => setDropdownOpen(false)} 
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-blue-900 hover:bg-blue-50 font-semibold transition"
                        >
                          <PlusCircle size={15} className="text-blue-600" />
                          Report a New Pothole
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1 mt-1">
                      <button 
                        onClick={handleLogout} 
                        className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50 font-semibold transition"
                      >
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-900 hover:bg-blue-800 rounded-xl shadow-xs transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="fixed inset-0 top-18 z-40 bg-slate-900/40 backdrop-blur-xs flex">
          <div className="w-72 bg-white h-full shadow-2xl p-5 flex flex-col gap-1 border-r border-slate-200 animate-in slide-in-from-left duration-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">Navigation</span>
            <Link to="/" onClick={() => setMenuOpen(false)} className="px-3 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-100">Home</Link>
            <Link to="/track" onClick={() => setMenuOpen(false)} className="px-3 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-100">Track Complaint</Link>
            <Link to="/map" onClick={() => setMenuOpen(false)} className="px-3 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-100">Geospatial Map</Link>
            <Link to="/about" onClick={() => setMenuOpen(false)} className="px-3 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-100">About Platform</Link>

            {(!user || user.role === 'citizen' || user.approval_status !== 'approved') && (
              <Link to="/report" onClick={() => setMenuOpen(false)} className="px-3 py-2.5 mt-2 rounded-xl font-bold text-sm text-white bg-blue-900 text-center shadow-xs">
                + Report Pothole
              </Link>
            )}

            <div className="mt-auto border-t border-slate-100 pt-4 text-xs text-slate-400 text-center">
              PaveTrack Civic Accountability v2.0
            </div>
          </div>
          <div className="flex-1" onClick={() => setMenuOpen(false)} />
        </div>
      )}
    </nav>
  );
}
