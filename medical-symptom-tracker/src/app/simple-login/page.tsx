'use client';

export default function SimpleLoginPage() {
  const testDirectAPI = async () => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        email: 'test3@example.com', 
        password: 'password123' 
      }),
    });

    const data = await response.json();
    alert(JSON.stringify(data, null, 2));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
      <div className="max-w-md w-full space-y-4">
        <h1 className="text-2xl font-bold text-center mb-4">Simple Login Test</h1>
        
        <button
          onClick={testDirectAPI}
          className="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
        >
          Test Direct API Call
        </button>
        
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <p className="text-sm">Click the button above to test API directly.</p>
          <p className="text-sm">If this works, the issue is with the form submission.</p>
          <p className="text-sm">Check the browser console for results.</p>
        </div>
      </div>
    </div>
  );
}
