'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { api } from '@/lib/api';
import { AISummary } from '@governance/core';

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  weight: number;
}

interface Comment {
  id: string;
  bodyMarkdown: string;
  createdAt: string;
  author: Member;
}

interface Vote {
  id: string;
  choice: string;
  weight: number;
  createdAt: string;
  voter: Member;
}

interface DecisionRecord {
  id: string;
  summaryMarkdown: string;
  rationaleMarkdown: string;
  outcome: string;
  aiGeneratedSummaryJson: string | null;
  createdAt: string;
  createdBy: Member;
}

interface Proposal {
  id: string;
  title: string;
  descriptionMarkdown: string;
  status: string;
  createdAt: string;
  council: {
    id: string;
    slug: string;
    name: string;
  };
  createdBy: Member;
  comments: Comment[];
  votes: Vote[];
  decision: DecisionRecord | null;
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-800',
  open: 'bg-green-100 text-green-800',
  closed: 'bg-blue-100 text-blue-800',
  archived: 'bg-purple-100 text-purple-800',
};

const VOTE_COLORS: Record<string, string> = {
  yes: 'bg-green-100 text-green-800',
  no: 'bg-red-100 text-red-800',
  abstain: 'bg-gray-100 text-gray-800',
};

export default function ProposalDetail() {
  const params = useParams();
  const id = params.id as string;
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProposal();
  }, [id]);

  const fetchProposal = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/proposals/${id}`);
      setProposal(response.data);
    } catch (err) {
      setError('Failed to load proposal');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateVoteResults = () => {
    if (!proposal) return { yes: 0, no: 0, abstain: 0 };
    return proposal.votes.reduce(
      (acc, vote) => {
        acc[vote.choice as keyof typeof acc] += vote.weight;
        return acc;
      },
      { yes: 0, no: 0, abstain: 0 }
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Loading proposal...</p>
        </div>
      </div>
    );
  }

  if (error || !proposal) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error || 'Proposal not found'}</p>
        </div>
      </div>
    );
  }

  const voteResults = calculateVoteResults();
  const aiSummary: AISummary | null = proposal.decision?.aiGeneratedSummaryJson
    ? JSON.parse(proposal.decision.aiGeneratedSummaryJson)
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            href={`/councils/${proposal.council.slug}`}
            className="text-indigo-600 hover:text-indigo-800 text-sm mb-2 inline-block"
          >
            ← Back to {proposal.council.name}
          </Link>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{proposal.title}</h1>
              <p className="mt-2 text-gray-600">
                Proposed by {proposal.createdBy.name} •{' '}
                {new Date(proposal.createdAt).toLocaleDateString()}
              </p>
            </div>
            <span
              className={`px-4 py-2 text-sm font-medium rounded-full ${
                STATUS_COLORS[proposal.status]
              }`}
            >
              {proposal.status}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
              <div className="prose prose-sm max-w-none">
                <ReactMarkdown>{proposal.descriptionMarkdown}</ReactMarkdown>
              </div>
            </div>

            {/* Comments */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Discussion ({proposal.comments.length})
              </h2>
              {proposal.comments.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No comments yet</p>
              ) : (
                <div className="space-y-4">
                  {proposal.comments.map(comment => (
                    <div key={comment.id} className="border-b border-gray-200 pb-4 last:border-0">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium text-gray-900">{comment.author.name}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="prose prose-sm max-w-none text-gray-700">
                        <ReactMarkdown>{comment.bodyMarkdown}</ReactMarkdown>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Decision */}
            {proposal.decision && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Decision</h2>
                <div className="mb-4">
                  <span
                    className={`px-4 py-2 text-sm font-medium rounded ${
                      proposal.decision.outcome === 'accepted'
                        ? 'bg-green-100 text-green-800'
                        : proposal.decision.outcome === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {proposal.decision.outcome.toUpperCase()}
                  </span>
                </div>
                <div className="prose prose-sm max-w-none mb-6">
                  <ReactMarkdown>{proposal.decision.summaryMarkdown}</ReactMarkdown>
                </div>
                {aiSummary && (
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mt-4">
                    <h3 className="font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z" />
                      </svg>
                      AI-Generated Summary
                    </h3>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="font-medium text-indigo-900 mb-1">Key Arguments For:</p>
                        <ul className="list-disc list-inside text-indigo-800 space-y-1">
                          {aiSummary.keyArgumentsFor.map((arg, i) => (
                            <li key={i}>{arg}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium text-indigo-900 mb-1">Key Arguments Against:</p>
                        <ul className="list-disc list-inside text-indigo-800 space-y-1">
                          {aiSummary.keyArgumentsAgainst.map((arg, i) => (
                            <li key={i}>{arg}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium text-indigo-900 mb-1">Balanced Rationale:</p>
                        <p className="text-indigo-800">{aiSummary.balancedRationale}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Voting Results */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Voting Results ({proposal.votes.length})
              </h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Yes</span>
                  <span className="font-bold text-green-600">{voteResults.yes.toFixed(1)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">No</span>
                  <span className="font-bold text-red-600">{voteResults.no.toFixed(1)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Abstain</span>
                  <span className="font-bold text-gray-600">{voteResults.abstain.toFixed(1)}</span>
                </div>
              </div>
              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-medium text-gray-900 mb-3">Individual Votes</h3>
                <div className="space-y-2">
                  {proposal.votes.map(vote => (
                    <div key={vote.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{vote.voter.name}</span>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${
                          VOTE_COLORS[vote.choice]
                        }`}
                      >
                        {vote.choice}
                      </span>
                    </div>
                  ))}
                  {proposal.votes.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No votes yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
