'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

interface Council {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  createdAt: string;
  _count: {
    members: number;
    proposals: number;
  };
}

export default function Home() {
  const [councils, setCouncils] = useState<Council[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCouncils();
  }, []);

  const fetchCouncils = async () => {
    try {
      setLoading(true);
      const response = await api.get('/councils');
      setCouncils(response.data);
    } catch (err) {
      setError('Failed to load councils');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="bg-indigo-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold">Council Governance Engine</h1>
          <p className="mt-2 text-indigo-100">Empowering communities through structured deliberation</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Councils</h2>
          <p className="mt-1 text-sm text-gray-600">
            Select a council to view proposals and participate in governance
          </p>
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="mt-4 text-gray-600">Loading councils...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {!loading && !error && councils.length === 0 && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
            <p className="text-gray-600">No councils found. Please seed the database.</p>
          </div>
        )}

        {!loading && !error && councils.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {councils.map(council => (
              <Link
                key={council.id}
                href={`/councils/${council.slug}`}
                className="block bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6"
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{council.name}</h3>
                {council.description && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{council.description}</p>
                )}
                <div className="flex gap-4 text-sm text-gray-500">
                  <span>{council._count.members} members</span>
                  <span>•</span>
                  <span>{council._count.proposals} proposals</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
