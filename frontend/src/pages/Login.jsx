import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { login, googleAuth } from '../api/complaints';
import GoogleAuthButton from '../components/GoogleAuthButton';

export default function Login() {
  const { loginContext } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // New Google User Role Selection Modal State
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [pendingGoogleCredential, setPendingGoogleCredential] = useState(null);
  const [googleUserInfo, setGoogleUserInfo] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login(form.email, form.password);
      loginContext(data.access_token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setError('');
    setLoading(true);
    try {
      const data = await googleAuth(credential);
      if (data.is_new_user) {
        // User not in DB yet - prompt them to choose a role
        setPendingGoogleCredential(credential);
        setGoogleUserInfo(data);
        setShowRoleModal(true);
        setLoading(false);
      } else {
        loginContext(data.access_token, data.user);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Google authentication failed.');
      setLoading(false);
    }
  };

  const handleRoleSelect = async (chosenRole) => {
    if (!pendingGoogleCredential) return;
    setLoading(true);
    setError('');
    try {
      const data = await googleAuth(pendingGoogleCredential, chosenRole);
      setShowRoleModal(false);
      loginContext(data.access_token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to complete registration with Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center flex-grow bg-gray-100 py-12 px-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-blue-900 mb-2 text-center">Welcome back</h2>
        <p className="text-gray-500 text-center mb-6">Sign in to your PaveTrack account</p>

        {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

        {/* Google Sign In */}
        <div className="mb-5">
          <GoogleAuthButton
            text="continue_with"
            onSuccess={handleGoogleSuccess}
            onError={(msg) => setError(msg)}
          />
        </div>

        <div className="flex items-center my-4">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="px-3 text-gray-400 text-xs font-semibold uppercase tracking-wider">Or with email</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="jane@example.com"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Your password"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-900 text-white font-bold py-3 rounded-lg hover:bg-blue-800 transition disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-500 text-sm">
          Don't have an account?{' '}
          <Link to="/signup" className="text-blue-700 font-semibold hover:underline">Sign up</Link>
        </p>

        <div className="mt-5 p-3.5 bg-blue-50/80 border border-blue-200 rounded-xl text-xs text-blue-900 space-y-1">
          <p className="font-bold text-blue-950 uppercase tracking-wider text-[10px] mb-1">Standard Demo Accounts:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
            <div><strong>🛡️ Admin:</strong> <span className="font-mono">admin@pavetrack.gov</span> / <span className="font-mono">admin123</span></div>
            <div><strong>🏛️ Municipal:</strong> <span className="font-mono">muncipal12@gmail.com</span> / <span className="font-mono">password</span></div>
            <div><strong>🛠️ Contractor:</strong> <span className="font-mono">contractor12@gmail.com</span> / <span className="font-mono">password</span></div>
            <div><strong>👤 Citizen:</strong> <span className="font-mono">jane@example.com</span> / <span className="font-mono">password</span></div>
          </div>
        </div>
      </div>

      {/* Role Selection Modal for First-Time Google Sign-In */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95">
            <div className="text-center mb-5">
              <span className="text-3xl mb-2 inline-block">👋</span>
              <h3 className="text-2xl font-bold text-gray-900">Welcome to PaveTrack!</h3>
              <p className="text-gray-500 text-sm mt-1">
                Signed in as <strong className="text-gray-800">{googleUserInfo?.email}</strong>
              </p>
              <p className="text-xs text-blue-800 font-semibold mt-2">
                Select your account type to complete registration:
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handleRoleSelect('citizen')}
                disabled={loading}
                className="w-full text-left p-4 rounded-xl border-2 border-gray-200 hover:border-blue-600 hover:bg-blue-50/50 transition flex items-start gap-3 group"
              >
                <span className="text-2xl">👤</span>
                <div>
                  <h4 className="font-bold text-gray-900 group-hover:text-blue-900">Citizen</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Report potholes, track repair progress, view live maps. Instant access.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('municipal')}
                disabled={loading}
                className="w-full text-left p-4 rounded-xl border-2 border-gray-200 hover:border-blue-600 hover:bg-blue-50/50 transition flex items-start gap-3 group"
              >
                <span className="text-2xl">🏛️</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-gray-900 group-hover:text-blue-900">Municipal Authority</h4>
                    <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold">Requires Approval</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Manage complaints, assign contractors, review AI verification.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('contractor')}
                disabled={loading}
                className="w-full text-left p-4 rounded-xl border-2 border-gray-200 hover:border-blue-600 hover:bg-blue-50/50 transition flex items-start gap-3 group"
              >
                <span className="text-2xl">🛠️</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-gray-900 group-hover:text-blue-900">Road Contractor</h4>
                    <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold">Requires Approval</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    View assignments, submit repair evidence, receive AI audit scores.
                  </p>
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowRoleModal(false);
                setPendingGoogleCredential(null);
              }}
              className="w-full mt-4 text-xs text-gray-400 hover:text-gray-600 py-2 text-center"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
