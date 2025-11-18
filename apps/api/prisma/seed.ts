import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.decisionRecord.deleteMany();
  await prisma.vote.deleteMany();
  await prisma.proposalComment.deleteMany();
  await prisma.proposal.deleteMany();
  await prisma.member.deleteMany();
  await prisma.council.deleteMany();

  // Create council
  const council = await prisma.council.create({
    data: {
      slug: 'high-council',
      name: 'High Council of Inner Circle',
      description:
        'The supreme governing body of the Inner Circle, responsible for making key decisions that shape our community.',
    },
  });

  console.log(`✅ Created council: ${council.name}`);

  // Create members
  const elder1 = await prisma.member.create({
    data: {
      councilId: council.id,
      name: 'Elder Marcus',
      email: 'marcus@innercircle.org',
      role: 'elder',
      weight: 2.0,
    },
  });

  const elder2 = await prisma.member.create({
    data: {
      councilId: council.id,
      name: 'Elder Sophia',
      email: 'sophia@innercircle.org',
      role: 'elder',
      weight: 2.0,
    },
  });

  const elder3 = await prisma.member.create({
    data: {
      councilId: council.id,
      name: 'Elder James',
      email: 'james@innercircle.org',
      role: 'elder',
      weight: 2.0,
    },
  });

  const scribe = await prisma.member.create({
    data: {
      councilId: council.id,
      name: 'Scribe Aria',
      email: 'aria@innercircle.org',
      role: 'scribe',
      weight: 1.0,
    },
  });

  const observer = await prisma.member.create({
    data: {
      councilId: council.id,
      name: 'Observer Leon',
      email: 'leon@innercircle.org',
      role: 'observer',
      weight: 0.5,
    },
  });

  console.log(`✅ Created ${5} members`);

  // Proposal 1: Closed with decision (accepted)
  const proposal1 = await prisma.proposal.create({
    data: {
      councilId: council.id,
      title: 'Establish Community Garden Initiative',
      descriptionMarkdown: `## Overview
We propose creating a community garden in the eastern meadow to promote sustainable living and community bonding.

## Benefits
- Fresh organic produce for all members
- Educational opportunities for youth
- Enhanced community engagement
- Environmental sustainability

## Resources Required
- Initial investment: $5,000
- Monthly maintenance: $200
- 5 volunteer coordinators`,
      status: 'closed',
      createdByMemberId: elder1.id,
    },
  });

  await prisma.proposalComment.create({
    data: {
      proposalId: proposal1.id,
      authorMemberId: elder2.id,
      bodyMarkdown:
        'Excellent initiative! The eastern meadow has perfect sunlight and soil conditions. I fully support this proposal.',
    },
  });

  await prisma.proposalComment.create({
    data: {
      proposalId: proposal1.id,
      authorMemberId: scribe.id,
      bodyMarkdown:
        'I can help coordinate volunteers and maintain documentation. We should also consider rainwater harvesting.',
    },
  });

  await prisma.proposalComment.create({
    data: {
      proposalId: proposal1.id,
      authorMemberId: elder3.id,
      bodyMarkdown:
        'Good idea overall, but $5,000 seems high. Can we get detailed cost breakdown?',
    },
  });

  await prisma.vote.create({
    data: {
      proposalId: proposal1.id,
      voterMemberId: elder1.id,
      choice: 'yes',
      weight: elder1.weight,
    },
  });

  await prisma.vote.create({
    data: {
      proposalId: proposal1.id,
      voterMemberId: elder2.id,
      choice: 'yes',
      weight: elder2.weight,
    },
  });

  await prisma.vote.create({
    data: {
      proposalId: proposal1.id,
      voterMemberId: elder3.id,
      choice: 'yes',
      weight: elder3.weight,
    },
  });

  await prisma.vote.create({
    data: {
      proposalId: proposal1.id,
      voterMemberId: scribe.id,
      choice: 'yes',
      weight: scribe.weight,
    },
  });

  const aiSummary1 = {
    keyArgumentsFor: [
      'Promotes sustainable living and self-sufficiency',
      'Creates educational opportunities for community members',
      'Enhances community bonding through shared activities',
      'Provides access to fresh organic produce',
    ],
    keyArgumentsAgainst: ['Initial investment cost may be high', 'Requires ongoing maintenance'],
    balancedRationale:
      'The proposal demonstrates strong community support with unanimous approval. While the initial investment is significant, the long-term benefits in sustainability, education, and community engagement justify the cost. The addition of rainwater harvesting can further enhance sustainability.',
    suggestedOutcome: 'accepted',
    confidence: 0.95,
  };

  await prisma.decisionRecord.create({
    data: {
      proposalId: proposal1.id,
      summaryMarkdown: `# Decision: Community Garden Initiative Approved

The council has unanimously approved the establishment of a community garden in the eastern meadow.

**Vote Results:**
- Yes: 7.0 (weighted)
- No: 0
- Abstain: 0

**Total Participation:** 4 members`,
      rationaleMarkdown: aiSummary1.balancedRationale,
      outcome: 'accepted',
      createdByMemberId: elder1.id,
      aiGeneratedSummaryJson: JSON.stringify(aiSummary1),
    },
  });

  console.log(`✅ Created proposal 1 with decision: ${proposal1.title}`);

  // Proposal 2: Open for voting
  const proposal2 = await prisma.proposal.create({
    data: {
      councilId: council.id,
      title: 'Implement Monthly Community Gatherings',
      descriptionMarkdown: `## Proposal
Institute mandatory monthly gatherings for all community members to discuss important matters and strengthen bonds.

## Schedule
- First Saturday of each month
- 10 AM - 2 PM
- Main gathering hall

## Agenda
1. Community updates (30 min)
2. Open forum (1 hour)
3. Shared meal (1.5 hours)
4. Cultural activities (1 hour)`,
      status: 'open',
      createdByMemberId: elder2.id,
    },
  });

  await prisma.proposalComment.create({
    data: {
      proposalId: proposal2.id,
      authorMemberId: elder1.id,
      bodyMarkdown:
        'I support regular gatherings, but "mandatory" might be too strict. What about making it strongly encouraged instead?',
    },
  });

  await prisma.proposalComment.create({
    data: {
      proposalId: proposal2.id,
      authorMemberId: observer.id,
      bodyMarkdown:
        'As an observer, I appreciate the intention. However, some members have work commitments on Saturdays. Could we rotate days?',
    },
  });

  await prisma.vote.create({
    data: {
      proposalId: proposal2.id,
      voterMemberId: elder2.id,
      choice: 'yes',
      weight: elder2.weight,
    },
  });

  await prisma.vote.create({
    data: {
      proposalId: proposal2.id,
      voterMemberId: scribe.id,
      choice: 'yes',
      weight: scribe.weight,
    },
  });

  await prisma.vote.create({
    data: {
      proposalId: proposal2.id,
      voterMemberId: elder1.id,
      choice: 'abstain',
      weight: elder1.weight,
    },
  });

  console.log(`✅ Created proposal 2 (open): ${proposal2.title}`);

  // Proposal 3: Draft
  const proposal3 = await prisma.proposal.create({
    data: {
      councilId: council.id,
      title: 'Establish Apprenticeship Program',
      descriptionMarkdown: `## Vision
Create a structured apprenticeship program to pass down traditional knowledge and skills to younger members.

## Program Structure
- Duration: 2 years
- Areas: Craftsmanship, Agriculture, Governance, Healing Arts
- Master-apprentice ratio: 1:3
- Monthly stipend for apprentices

## Expected Outcomes
- Preservation of traditional knowledge
- Skill development for youth
- Stronger intergenerational bonds

*Note: This is still in draft. Feedback welcome before opening for vote.*`,
      status: 'draft',
      createdByMemberId: elder3.id,
    },
  });

  await prisma.proposalComment.create({
    data: {
      proposalId: proposal3.id,
      authorMemberId: scribe.id,
      bodyMarkdown:
        'This is wonderful! I would love to participate as a master in the Documentation & Record-Keeping track.',
    },
  });

  console.log(`✅ Created proposal 3 (draft): ${proposal3.title}`);

  console.log('\n🎉 Seeding completed successfully!');
  console.log(`\nCreated:
  - 1 Council: ${council.name}
  - 5 Members (3 elders, 1 scribe, 1 observer)
  - 3 Proposals (1 closed with decision, 1 open, 1 draft)
  - 7 Comments
  - 7 Votes
  - 1 Decision Record with AI summary
  `);
}

main()
  .catch(e => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
