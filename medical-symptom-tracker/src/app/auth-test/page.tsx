'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthTestPage() {
  const [email, setEmail] = useState('test3@example.com');
  const [password, setPassword] = useState('password123');
  const [result, setResult] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('=== FORM SUBMISSION STARTED ===');
    console.log('Email:', email);
    console.log('Password:', password);

    try {
      console.log('Sending fetch request...');
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      const data = await response.json();
      console.log('Response data:', data);

      if (response.ok) {
        console.log('Login successful, redirecting...');
        setResult('SUCCESS: ' + JSON.stringify(data));
        setTimeout(() => router.push('/dashboard'), 1000);
      } else {
        console.log('Login failed');
        setResult('FAILED: ' + JSON.stringify(data));
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setResult('ERROR: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-center mb-6">Authentication Test</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="test3@example.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="password123"
            />
          </div>
          
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
          >
            Test Login
          </button>
        </form>
        
        {result && (
          <div className="mt-6 p-4 bg-gray-100 rounded">
            <h3 className="font-bold mb-2">Result:</h3>
            <pre className="text-sm overflow-auto bg-white p-2 rounded">{result}</pre>
          </div>
        )}
        
        <div className="mt-6 text-center">
          <a href="/login" className="text-blue-600 hover:text-blue-500">
            ← Back to Login Page
          </a>
        </div>
      </div>
    </div>
  );
}
