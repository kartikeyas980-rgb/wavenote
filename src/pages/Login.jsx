import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, createUser } from '../lib/storage';

export default function Login({ setUser }) {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      const user = loginUser(email, password);
      if (user) {
        setUser(user);
        navigate('/');
      } else {
        setError('Invalid email or password');
      }
    } else {
      if (!name.trim()) {
        setError('Name is required');
        return;
      }
      const user = createUser(email, password, name);
      if (user) {
        const loggedIn = loginUser(email, password);
        setUser(loggedIn);
        navigate('/');
      } else {
        setError('Email already exists');
      }
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-dark-100">WaveNote AI</h1>
          <p className="text-dark-400 mt-2">Intelligent audio workspace</p>
        </div>

        {/* Form */}
        <div className="bg-dark-900 border border-dark-800 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-semibold mb-6">{isLogin ? 'Welcome back' : 'Create account'}</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="text-sm text-dark-400 mb-1.5 block">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-2.5 text-dark-100 placeholder-dark-500 focus:outline-none focus:border-accent transition-colors"
                  placeholder="Your name"
                />
              </div>
            )}

            <div>
              <label className="text-sm text-dark-400 mb-1.5 block">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-2.5 text-dark-100 placeholder-dark-500 focus:outline-none focus:border-accent transition-colors"
                placeholder="you@email.com"
              />
            </div>

            <div>
              <label className="text-sm text-dark-400 mb-1.5 block">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-2.5 text-dark-100 placeholder-dark-500 focus:outline-none focus:border-accent transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-2.5">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-accent hover:bg-accent-dark text-white font-medium py-2.5 rounded-lg transition-all duration-200 shadow-lg shadow-accent/20"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-sm text-dark-400 hover:text-accent transition-colors"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>

          {isLogin && (
            <div className="mt-4 p-3 bg-dark-800/50 rounded-lg border border-dark-700">
              <p className="text-xs text-dark-500 mb-1">Demo credentials:</p>
              <p className="text-xs text-dark-400">demo@wavenote.ai / demo123</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
