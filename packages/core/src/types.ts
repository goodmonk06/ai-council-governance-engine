import { z } from 'zod';

// Member role enum
export const MemberRole = z.enum(['elder', 'scribe', 'observer']);
export type MemberRole = z.infer<typeof MemberRole>;

// Proposal status enum
export const ProposalStatus = z.enum(['draft', 'open', 'closed', 'archived']);
export type ProposalStatus = z.infer<typeof ProposalStatus>;

// Vote choice enum
export const VoteChoice = z.enum(['yes', 'no', 'abstain']);
export type VoteChoice = z.infer<typeof VoteChoice>;

// Decision outcome enum
export const DecisionOutcome = z.enum(['accepted', 'rejected', 'tabled']);
export type DecisionOutcome = z.infer<typeof DecisionOutcome>;

// Council schemas
export const CreateCouncilSchema = z.object({
  slug: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
});
export type CreateCouncilDto = z.infer<typeof CreateCouncilSchema>;

// Member schemas
export const CreateMemberSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  role: MemberRole,
  weight: z.number().min(0).default(1),
});
export type CreateMemberDto = z.infer<typeof CreateMemberSchema>;

// Proposal schemas
export const CreateProposalSchema = z.object({
  title: z.string().min(1).max(500),
  descriptionMarkdown: z.string(),
  createdByMemberId: z.string(),
});
export type CreateProposalDto = z.infer<typeof CreateProposalSchema>;

// Comment schemas
export const CreateCommentSchema = z.object({
  authorMemberId: z.string(),
  bodyMarkdown: z.string().min(1),
});
export type CreateCommentDto = z.infer<typeof CreateCommentSchema>;

// Vote schemas
export const CreateVoteSchema = z.object({
  voterMemberId: z.string(),
  choice: VoteChoice,
});
export type CreateVoteDto = z.infer<typeof CreateVoteSchema>;

// Decision schemas
export const CreateDecisionSchema = z.object({
  summaryMarkdown: z.string(),
  rationaleMarkdown: z.string(),
  outcome: DecisionOutcome,
  createdByMemberId: z.string(),
  aiGeneratedSummaryJson: z.string().optional(),
});
export type CreateDecisionDto = z.infer<typeof CreateDecisionSchema>;

// AI Summary structure
export interface AISummary {
  keyArgumentsFor: string[];
  keyArgumentsAgainst: string[];
  balancedRationale: string;
  suggestedOutcome: DecisionOutcome;
  confidence: number;
}
