'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export default function DashboardSimplePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          router.push('/login');
        }
      } catch (error) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Please log in to continue.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                Medical Symptom Tracker
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {user.name}
              </span>
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                user.role === 'DOCTOR' 
                  ? 'bg-blue-100 text-blue-800' 
                  : 'bg-green-100 text-green-800'
              }`}>
                {user.role}
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg">
            
            {/* Welcome Section */}
            <div className="px-4 py-5 sm:p-6 sm:pb-3">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Welcome to Your Health Dashboard
              </h2>
              <p className="text-gray-600">
                Track your symptoms, monitor your health trends, and generate professional reports for your doctor.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="px-4 py-5 sm:p-6 sm:pt-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                      <div className="text-blue-600 text-2xl font-bold">SL</div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-900">Symptom Logs</h3>
                      <p className="text-sm text-gray-500">Track daily health data</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                      <div className="text-green-600 text-2xl font-bold">HT</div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-900">Health Trends</h3>
                      <p className="text-sm text-gray-500">Visualize your progress</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                      <div className="text-purple-600 text-2xl font-bold">PDF</div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-900">PDF Reports</h3>
                      <p className="text-sm text-gray-500">Doctor visit summaries</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="px-4 py-5 sm:p-6 sm:pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link
                  href="/symptoms/enhanced"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-lg text-center transition-colors"
                >
                  Log Symptoms
                </Link>

                <Link
                  href="/symptoms/history"
                  className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg text-center transition-colors"
                >
                  View History
                </Link>

                <Link
                  href="/visit-summary"
                  className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-4 rounded-lg text-center transition-colors"
                >
                  Generate PDF
                </Link>

                <Link
                  href="/admin/users"
                  className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-3 px-4 rounded-lg text-center transition-colors"
                >
                  Admin Panel
                </Link>
              </div>
            </div>

            {/* Getting Started */}
            <div className="px-4 py-5 sm:p-6 sm:pt-0">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Getting Started</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-blue-800 font-medium mb-2">Quick Start Guide:</h4>
                <ol className="list-decimal list-inside text-blue-700 space-y-1 text-sm">
                  <li>Log your daily symptoms and vitals</li>
                  <li>View your health trends over time</li>
                  <li>Generate PDF reports for doctor visits</li>
                  <li>Track your progress and share with healthcare providers</li>
                </ol>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
