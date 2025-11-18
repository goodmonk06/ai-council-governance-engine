'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  weight: number;
}

interface Proposal {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  createdBy: Member;
  _count: {
    comments: number;
    votes: number;
  };
}

interface Council {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  members: Member[];
  proposals: Proposal[];
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-800',
  open: 'bg-green-100 text-green-800',
  closed: 'bg-blue-100 text-blue-800',
  archived: 'bg-purple-100 text-purple-800',
};

const ROLE_BADGES: Record<string, string> = {
  elder: 'bg-purple-100 text-purple-800',
  scribe: 'bg-blue-100 text-blue-800',
  observer: 'bg-gray-100 text-gray-800',
};

export default function CouncilDetail() {
  const params = useParams();
  const slug = params.slug as string;
  const [council, setCouncil] = useState<Council | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCouncil();
  }, [slug]);

  const fetchCouncil = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/councils/${slug}`);
      setCouncil(response.data);
    } catch (err) {
      setError('Failed to load council');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Loading council...</p>
        </div>
      </div>
    );
  }

  if (error || !council) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error || 'Council not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/" className="text-indigo-600 hover:text-indigo-800 text-sm mb-2 inline-block">
            ← Back to Councils
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{council.name}</h1>
          {council.description && (
            <p className="mt-2 text-gray-600">{council.description}</p>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Members Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Council Members</h2>
              <div className="space-y-3">
                {council.members.map(member => (
                  <div key={member.id} className="border-b border-gray-200 pb-3 last:border-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{member.name}</p>
                        <p className="text-sm text-gray-500">{member.email}</p>
                      </div>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${
                          ROLE_BADGES[member.role] || 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {member.role}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Vote weight: {member.weight}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Proposals Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Proposals</h2>
              {council.proposals.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No proposals yet</p>
              ) : (
                <div className="space-y-4">
                  {council.proposals.map(proposal => (
                    <Link
                      key={proposal.id}
                      href={`/proposals/${proposal.id}`}
                      className="block border border-gray-200 rounded-lg p-4 hover:border-indigo-300 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-medium text-gray-900 flex-1">
                          {proposal.title}
                        </h3>
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ml-2 ${
                            STATUS_COLORS[proposal.status] || 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {proposal.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>By {proposal.createdBy.name}</span>
                        <span>•</span>
                        <span>{proposal._count.comments} comments</span>
                        <span>•</span>
                        <span>{proposal._count.votes} votes</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
