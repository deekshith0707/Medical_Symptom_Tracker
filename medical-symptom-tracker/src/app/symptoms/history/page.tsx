'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { format, subDays } from 'date-fns';

interface Symptom {
  id: string;
  date: string;
  painLevel: number;
  mood: number;
  heartRate?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  temperature?: number;
  weight?: number;
  notes?: string;
}

export default function SymptomHistoryPage() {
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState(30); // days
  const router = useRouter();

  useEffect(() => {
    fetchSymptoms();
  }, [timeRange]);

  const fetchSymptoms = async () => {
    try {
      const response = await fetch(`/api/symptoms?limit=${timeRange}`);
      if (response.ok) {
        const data = await response.json();
        setSymptoms(data.reverse()); // Show oldest first for charts
      } else {
        setError('Failed to fetch symptoms');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM dd');
  };

  const getChartData = () => {
    return symptoms.map(symptom => ({
      date: formatDate(symptom.date),
      fullDate: symptom.date,
      painLevel: symptom.painLevel,
      mood: symptom.mood,
      heartRate: symptom.heartRate || null,
      temperature: symptom.temperature ? (symptom.temperature - 32) * 5/9 : null, // Convert to Celsius
      bloodPressureSystolic: symptom.bloodPressureSystolic || null,
      bloodPressureDiastolic: symptom.bloodPressureDiastolic || null,
      weight: symptom.weight || null,
    }));
  };

  const getAverageStats = () => {
    if (symptoms.length === 0) return null;
    
    const stats = {
      avgPain: (symptoms.reduce((sum, s) => sum + s.painLevel, 0) / symptoms.length).toFixed(1),
      avgMood: (symptoms.reduce((sum, s) => sum + s.mood, 0) / symptoms.length).toFixed(1),
      avgHeartRate: symptoms.filter(s => s.heartRate).length > 0 
        ? (symptoms.filter(s => s.heartRate).reduce((sum, s) => sum + s.heartRate!, 0) / symptoms.filter(s => s.heartRate).length).toFixed(0)
        : 'N/A',
      avgTemperature: symptoms.filter(s => s.temperature).length > 0
        ? ((symptoms.filter(s => s.temperature).reduce((sum, s) => sum + s.temperature!, 0) / symptoms.filter(s => s.temperature).length - 32) * 5/9).toFixed(1)
        : 'N/A',
    };

    return stats;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  const chartData = getChartData();
  const stats = getAverageStats();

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

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Health History & Trends
          </h1>
          
          <div className="flex items-center space-x-4 mb-6">
            <label className="text-sm font-medium text-gray-700">Time Range:</label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(parseInt(e.target.value))}
              className="border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={365}>Last year</option>
            </select>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-sm font-medium text-gray-500">Average Pain Level</h3>
                <p className="text-2xl font-bold text-red-600">{stats.avgPain}/10</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-sm font-medium text-gray-500">Average Mood</h3>
                <p className="text-2xl font-bold text-green-600">{stats.avgMood}/10</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-sm font-medium text-gray-500">Avg Heart Rate</h3>
                <p className="text-2xl font-bold text-blue-600">{stats.avgHeartRate} bpm</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-sm font-medium text-gray-500">Avg Temperature</h3>
                <p className="text-2xl font-bold text-orange-600">{stats.avgTemperature}°C</p>
              </div>
            </div>
          )}
        </div>

        {chartData.length > 0 ? (
          <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Pain & Mood Trends</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="painLevel" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    name="Pain Level"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="mood" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Mood"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Vital Signs</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="heartRate" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="Heart Rate (bpm)"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="temperature" 
                    stroke="#f97316" 
                    strokeWidth={2}
                    name="Temperature (°C)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Blood Pressure</h2>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="bloodPressureSystolic" 
                    stackId="1"
                    stroke="#8b5cf6" 
                    fill="#8b5cf6"
                    fillOpacity={0.6}
                    name="Systolic"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="bloodPressureDiastolic" 
                    stackId="2"
                    stroke="#ec4899" 
                    fill="#ec4899"
                    fillOpacity={0.6}
                    name="Diastolic"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Detailed Timeline</h2>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {symptoms.map((symptom) => (
                  <div key={symptom.id} className="border-l-4 border-indigo-500 pl-4 py-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {format(new Date(symptom.date), 'MMMM d, yyyy')}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-4 text-sm text-gray-600">
                          <span>Pain: {symptom.painLevel}/10</span>
                          <span>Mood: {symptom.mood}/10</span>
                          {symptom.heartRate && <span>HR: {symptom.heartRate} bpm</span>}
                          {symptom.temperature && <span>Temp: {symptom.temperature}°F</span>}
                          {symptom.bloodPressureSystolic && symptom.bloodPressureDiastolic && (
                            <span>BP: {symptom.bloodPressureSystolic}/{symptom.bloodPressureDiastolic}</span>
                          )}
                          {symptom.weight && <span>Weight: {symptom.weight} lbs</span>}
                        </div>
                        {symptom.notes && (
                          <p className="mt-2 text-sm text-gray-700 italic">{symptom.notes}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4">No symptom data available</div>
            <Link
              href="/symptoms/log"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Log Your First Symptoms
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
