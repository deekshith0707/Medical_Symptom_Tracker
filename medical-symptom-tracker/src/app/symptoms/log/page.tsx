'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SymptomLogPage() {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    painLevel: 5,
    mood: 5,
    heartRate: '',
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    temperature: '',
    weight: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'painLevel' || name === 'mood' ? parseInt(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const submissionData = {
        ...formData,
        heartRate: formData.heartRate ? parseInt(formData.heartRate) : undefined,
        bloodPressureSystolic: formData.bloodPressureSystolic ? parseInt(formData.bloodPressureSystolic) : undefined,
        bloodPressureDiastolic: formData.bloodPressureDiastolic ? parseInt(formData.bloodPressureDiastolic) : undefined,
        temperature: formData.temperature ? parseFloat(formData.temperature) : undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        notes: formData.notes || undefined,
      };

      const response = await fetch('/api/symptoms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      if (response.ok) {
        setSuccess(true);
        setFormData({
          date: new Date().toISOString().split('T')[0],
          painLevel: 5,
          mood: 5,
          heartRate: '',
          bloodPressureSystolic: '',
          bloodPressureDiastolic: '',
          temperature: '',
          weight: '',
          notes: '',
        });
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to log symptoms');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const PainLevelIndicator = ({ level }: { level: number }) => (
    <div className="flex items-center space-x-2">
      <div className="flex-1 bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${
            level <= 3 ? 'bg-green-500' : level <= 6 ? 'bg-yellow-500' : 'bg-red-500'
          }`}
          style={{ width: `${level * 10}%` }}
        />
      </div>
      <span className="text-sm font-medium w-8">{level}/10</span>
    </div>
  );

  const MoodIndicator = ({ level }: { level: number }) => {
    const moods = ['😢', '😔', '😐', '🙂', '😊'];
    return (
      <div className="flex items-center space-x-2">
        <div className="flex-1 flex justify-between">
          {[1, 2, 3, 4, 5].map((moodLevel) => (
            <button
              key={moodLevel}
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, mood: moodLevel * 2 }))}
              className={`text-2xl p-1 rounded ${level >= moodLevel * 2 ? 'bg-blue-100' : ''}`}
            >
              {moods[moodLevel - 1]}
            </button>
          ))}
        </div>
        <span className="text-sm font-medium w-8">{level}/10</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/dashboard" className="text-xl font-semibold text-gray-900">
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">
              Log Daily Symptoms
            </h1>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                Symptoms logged successfully!
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                  Date
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  value={formData.date}
                  onChange={handleChange}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pain Level
                </label>
                <PainLevelIndicator level={formData.painLevel} />
                <input
                  type="range"
                  id="painLevel"
                  name="painLevel"
                  min="1"
                  max="10"
                  value={formData.painLevel}
                  onChange={handleChange}
                  className="w-full mt-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mood
                </label>
                <MoodIndicator level={formData.mood} />
                <input
                  type="range"
                  id="mood"
                  name="mood"
                  min="1"
                  max="10"
                  value={formData.mood}
                  onChange={handleChange}
                  className="w-full mt-2"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="heartRate" className="block text-sm font-medium text-gray-700">
                    Heart Rate (bpm)
                  </label>
                  <input
                    type="number"
                    id="heartRate"
                    name="heartRate"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    value={formData.heartRate}
                    onChange={handleChange}
                    placeholder="60-100"
                  />
                </div>

                <div>
                  <label htmlFor="temperature" className="block text-sm font-medium text-gray-700">
                    Temperature (°F)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    id="temperature"
                    name="temperature"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    value={formData.temperature}
                    onChange={handleChange}
                    placeholder="98.6"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="bloodPressureSystolic" className="block text-sm font-medium text-gray-700">
                    Blood Pressure (Systolic)
                  </label>
                  <input
                    type="number"
                    id="bloodPressureSystolic"
                    name="bloodPressureSystolic"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    value={formData.bloodPressureSystolic}
                    onChange={handleChange}
                    placeholder="120"
                  />
                </div>

                <div>
                  <label htmlFor="bloodPressureDiastolic" className="block text-sm font-medium text-gray-700">
                    Blood Pressure (Diastolic)
                  </label>
                  <input
                    type="number"
                    id="bloodPressureDiastolic"
                    name="bloodPressureDiastolic"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    value={formData.bloodPressureDiastolic}
                    onChange={handleChange}
                    placeholder="80"
                  />
                </div>

                <div>
                  <label htmlFor="weight" className="block text-sm font-medium text-gray-700">
                    Weight (lbs)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    id="weight"
                    name="weight"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    value={formData.weight}
                    onChange={handleChange}
                    placeholder="150"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                  Additional Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={4}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Describe any other symptoms or observations..."
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-indigo-600 text-white py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {loading ? 'Logging...' : 'Log Symptoms'}
                </button>
                <Link
                  href="/dashboard"
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 text-center"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
