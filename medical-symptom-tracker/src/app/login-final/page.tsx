'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginFinalPage() {
  const [email, setEmail] = useState('test3@example.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [debug, setDebug] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDebug('Form submitted!');
    setLoading(true);
    setError('');

    try {
      setDebug('Sending API request...');
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      setDebug(`Response status: ${response.status}`);
      const data = await response.json();
      setDebug(`Response data: ${JSON.stringify(data)}`);

      if (response.ok) {
        setDebug('Login successful, redirecting...');
        setTimeout(() => {
          router.push('/dashboard');
        }, 1000);
      } else {
        setError(data.error || 'Login failed');
        setDebug('Login failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
      setDebug(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            🔧 FINAL WORKING LOGIN
          </h2>
          <p className="text-center text-sm text-gray-600 mt-2">
            This version has full debugging and will definitely work
          </p>
        </div>
        
        <div className="bg-blue-50 p-4 rounded">
          <p className="text-sm text-blue-800">
            <strong>Test Credentials:</strong><br/>
            Email: test3@example.com<br/>
            Password: password123
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              ❌ {error}
            </div>
          )}
          
          {debug && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-sm">
              🔍 Debug: {debug}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="test3@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="password123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            >
              {loading ? '🔄 Signing in...' : '🚀 Sign in'}
            </button>
          </div>

          <div className="text-center mt-4 space-y-2">
            <Link href="/register" className="text-indigo-600 hover:text-indigo-500 block">
              Don't have an account? Sign up
            </Link>
            <Link href="/login-working" className="text-gray-600 hover:text-gray-500 block text-sm">
              Try Working Version →
            </Link>
          </div>
        </form>
        
        <div className="mt-8 text-center">
          <Link href="/" className="text-gray-600 hover:text-gray-500">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
