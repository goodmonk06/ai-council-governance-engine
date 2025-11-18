# AI Council Governance Engine

A comprehensive governance engine for councils and elders in community organizations. This system facilitates structured deliberation, voting, and decision-making with AI-assisted summaries and insights.

## 🎯 Concept

The Governance Engine models the complete lifecycle of community proposals:

- **Proposals**: Ideas submitted by council members for deliberation
- **Deliberation**: Discussion through comments and debate
- **Voting**: Weighted voting system based on member roles
- **Decisions**: Final outcomes with AI-generated summaries and rationale

### Key Differentiators

1. **Proposals** are the ideas being considered
2. **Votes** are individual member responses (yes/no/abstain) with weighted influence
3. **Decisions** are the final recorded outcomes with comprehensive documentation
4. **AI Summaries** provide balanced analysis of arguments and suggested outcomes

## 🏗️ Architecture

### Monorepo Structure

```
ai-council-governance-engine/
├── apps/
│   ├── api/          # Fastify REST API server
│   └── web/          # Next.js admin UI
├── packages/
│   └── core/         # Shared types and validation schemas
├── pnpm-workspace.yaml
└── docker-compose.yml
```

### Technology Stack

**Backend (apps/api)**
- Runtime: Node.js 20+
- Framework: Fastify
- Database: PostgreSQL 16
- ORM: Prisma
- Language: TypeScript
- AI: OpenAI GPT-4

**Frontend (apps/web)**
- Framework: Next.js 14 (App Router)
- Styling: Tailwind CSS
- HTTP Client: Axios
- Markdown: react-markdown

**Shared (packages/core)**
- Validation: Zod
- Type Safety: Shared TypeScript types

## 📊 Domain Model

### Entities

#### Council
Represents a governing body with members and proposals.
- `id`, `slug`, `name`, `description`, `createdAt`

#### Member
Individuals who participate in council governance.
- `id`, `councilId`, `name`, `email`
- `role`: 'elder' | 'scribe' | 'observer'
- `weight`: Numeric voting weight (elders: 2.0, scribes: 1.0, observers: 0.5)

#### Proposal
Ideas submitted for council consideration.
- `id`, `councilId`, `title`, `descriptionMarkdown`
- `status`: 'draft' | 'open' | 'closed' | 'archived'
- `createdByMemberId`, `createdAt`

#### ProposalComment
Discussion entries on proposals.
- `id`, `proposalId`, `authorMemberId`, `bodyMarkdown`, `createdAt`

#### Vote
Member votes on proposals.
- `id`, `proposalId`, `voterMemberId`
- `choice`: 'yes' | 'no' | 'abstain'
- `weight`: Copy of member's voting weight at time of vote
- Unique constraint: one vote per member per proposal

#### DecisionRecord
Final recorded decisions on proposals.
- `id`, `proposalId`, `summaryMarkdown`, `rationaleMarkdown`
- `outcome`: 'accepted' | 'rejected' | 'tabled'
- `aiGeneratedSummaryJson`: AI analysis results
- `createdByMemberId`, `createdAt`

### Proposal Lifecycle Flow

```
                    ┌─────────┐
                    │  DRAFT  │
                    └────┬────┘
                         │ POST /proposals/:id/open
                         ↓
    ┌──────────────┬─────────┬──────────────┐
    │  Comments    │  OPEN   │   Votes      │
    │  added       │         │   cast       │
    └──────────────┴────┬────┴──────────────┘
                        │ POST /proposals/:id/close
                        ↓
                   ┌─────────┐
                   │ CLOSED  │
                   └────┬────┘
                        │ POST /proposals/:id/decision/ai-generate
                        │ (optional: get AI summary)
                        │
                        │ POST /proposals/:id/decision
                        ↓
              ┌───────────────────┐
              │ DecisionRecord    │
              │ Created           │
              └───────────────────┘
```

## 🔌 API Endpoints

### Councils
- `GET /councils` - List all councils
- `POST /councils` - Create a council
- `GET /councils/:slug` - Get council details with members and proposals

### Members
- `GET /councils/:councilId/members` - List council members
- `POST /councils/:councilId/members` - Add a member to council
- `GET /members/:id` - Get member details

### Proposals
- `GET /councils/:councilId/proposals` - List council proposals
- `POST /councils/:councilId/proposals` - Create a proposal
- `GET /proposals/:id` - Get proposal details
- `POST /proposals/:id/open` - Open proposal for voting
- `POST /proposals/:id/close` - Close voting on proposal

### Comments
- `GET /proposals/:id/comments` - List proposal comments
- `POST /proposals/:id/comments` - Add a comment

### Votes
- `GET /proposals/:id/votes` - List proposal votes
- `POST /proposals/:id/votes` - Cast or update a vote

### Decisions
- `GET /proposals/:id/decision` - Get decision record
- `POST /proposals/:id/decision` - Create decision record
- `POST /proposals/:id/decision/ai-generate` - Generate AI summary

## 🤖 AI-Assisted Features

The engine uses OpenAI GPT-4 to analyze proposals and provide:

1. **Key Arguments For**: Main supporting points from comments
2. **Key Arguments Against**: Main opposing points from comments
3. **Balanced Rationale**: Objective summary considering all perspectives
4. **Suggested Outcome**: AI recommendation (accepted/rejected/tabled)
5. **Confidence Score**: 0.0 to 1.0 confidence in the analysis

AI summaries help council leaders make informed decisions based on comprehensive analysis of all discussion and voting data.

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- PostgreSQL 16+ (or use Docker)
- OpenAI API key (for AI features)

### Local Development

1. **Clone and install dependencies:**

```bash
git clone <repository-url>
cd ai-council-governance-engine
pnpm install
```

2. **Configure environment:**

```bash
cp .env.example .env
# Edit .env with your DATABASE_URL and OPENAI_API_KEY
```

3. **Set up database:**

```bash
# Start PostgreSQL (if using Docker)
docker run -d \
  --name governance-postgres \
  -e POSTGRES_USER=governance \
  -e POSTGRES_PASSWORD=governance_password \
  -e POSTGRES_DB=governance \
  -p 5432:5432 \
  postgres:16-alpine

# Run migrations
pnpm db:push

# Seed demo data
pnpm db:seed
```

4. **Start development servers:**

```bash
# Start both API and Web concurrently
pnpm dev

# Or start individually:
pnpm --filter api dev    # API on http://localhost:3001
pnpm --filter web dev    # Web on http://localhost:3000
```

### Using Docker Compose

The easiest way to run the complete stack:

```bash
# Set your OpenAI API key
export OPENAI_API_KEY=sk-your-key-here

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop services
docker-compose down
```

Access:
- Web UI: http://localhost:3000
- API: http://localhost:3001
- API Health: http://localhost:3001/health

### Seeding Demo Data

After starting the services, seed the database:

```bash
# If running locally
pnpm db:seed

# If using Docker
docker-compose exec api pnpm db:seed
```

This creates:
- 1 Council: "High Council of Inner Circle"
- 5 Members: 3 elders, 1 scribe, 1 observer
- 3 Proposals: 1 closed with decision, 1 open for voting, 1 draft
- Comments and votes for demonstration

## 📱 Using the Web Interface

1. **View Councils**: Start at http://localhost:3000 to see all councils
2. **Council Detail**: Click a council to view members and proposals
3. **Proposal Detail**: Click a proposal to see:
   - Description and discussion
   - Voting results
   - Decision record (if closed)
   - AI-generated summary (if available)

## 🧪 Testing the Flow

### Complete Proposal Workflow

1. **View existing data** (after seeding):
   - Navigate to "High Council of Inner Circle"
   - See 3 proposals in different states

2. **Examine open proposal**:
   - Click "Implement Monthly Community Gatherings"
   - View discussion comments
   - See current vote tally

3. **View closed proposal with decision**:
   - Click "Establish Community Garden Initiative"
   - Review the decision record
   - Examine AI-generated summary showing:
     - Arguments for and against
     - Balanced rationale
     - Final outcome

### API Testing with curl

```bash
# List councils
curl http://localhost:3001/councils

# Get council details
curl http://localhost:3001/councils/high-council

# Get proposal with full context
curl http://localhost:3001/proposals/{proposal-id}

# Generate AI summary
curl -X POST http://localhost:3001/proposals/{proposal-id}/decision/ai-generate
```

## 🔗 Integration with Community Civilization OS Hub

This governance engine is designed as a standalone service but can integrate with the broader **community-civilization-os-hub** ecosystem:

### Integration Points

1. **Member Management**: Sync member data from central identity service
2. **Notification System**: Send alerts when proposals open, close, or require attention
3. **Event Bus**: Publish decision records to community event stream
4. **Analytics Dashboard**: Feed governance metrics to central analytics
5. **Permission System**: Respect organization-wide role hierarchies

### Recommended Integration Pattern

```typescript
// Example: Publishing decision events
interface GovernanceEvent {
  type: 'proposal.opened' | 'proposal.closed' | 'decision.created';
  councilId: string;
  proposalId: string;
  timestamp: string;
  data: any;
}

// Publish to central event bus
eventBus.publish('governance', governanceEvent);
```

The governance engine maintains its own database for proposal-specific data while delegating identity, permissions, and cross-service communication to the hub.

## 📂 Project Scripts

### Root Level
- `pnpm dev` - Run API + Web in development
- `pnpm build` - Build all packages and apps
- `pnpm test` - Run tests across all packages
- `pnpm db:generate` - Generate Prisma client
- `pnpm db:push` - Push schema to database (dev)
- `pnpm db:migrate` - Create and run migrations (production)
- `pnpm db:seed` - Seed database with demo data
- `pnpm db:studio` - Open Prisma Studio

### Individual Apps
```bash
pnpm --filter api <command>    # API-specific commands
pnpm --filter web <command>    # Web-specific commands
pnpm --filter @governance/core <command>  # Core package commands
```

## 🗄️ Database Management

### Migrations

```bash
# Create a new migration
cd apps/api
pnpm prisma migrate dev --name describe_changes

# Apply migrations in production
pnpm prisma migrate deploy

# Reset database (warning: deletes all data)
pnpm prisma migrate reset
```

### Prisma Studio

Visual database browser:

```bash
pnpm db:studio
# Opens at http://localhost:5555
```

## 🔒 Security Considerations

1. **Authentication**: Currently not implemented - add JWT or session-based auth before production
2. **Authorization**: Implement role-based access control (RBAC)
3. **Input Validation**: All inputs validated with Zod schemas
4. **SQL Injection**: Protected by Prisma's parameterized queries
5. **CORS**: Configure `CORS_ORIGIN` environment variable appropriately
6. **Rate Limiting**: Recommended for production deployments
7. **API Keys**: Store `OPENAI_API_KEY` securely, never commit to git

## 🎨 Customization

### Adding New Member Roles

1. Update `MemberRole` enum in `packages/core/src/types.ts`
2. Update Prisma schema validation if needed
3. Add role badge styling in web components

### Custom AI Prompts

Modify `buildPrompt()` in `apps/api/src/lib/ai-service.ts` to:
- Adjust analysis focus areas
- Change tone or perspective
- Add domain-specific context

### Extending the Decision Model

Add new fields to `DecisionRecord`:
1. Update Prisma schema
2. Create and run migration
3. Update DTO in core package
4. Modify API endpoints and UI

## 📝 Development Guidelines

### Code Style
- Use TypeScript strict mode
- Follow ESLint rules
- Format with Prettier
- Prefer functional patterns

### Git Workflow
1. Create feature branch from main
2. Make atomic commits
3. Write descriptive commit messages
4. Submit PR for review

### Adding Features
1. Update domain model in Prisma schema
2. Generate types and client
3. Add validation schemas to core package
4. Implement API endpoints
5. Update web UI
6. Add to README

## 🐛 Troubleshooting

**Database connection fails:**
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Ensure database exists

**Prisma client errors:**
```bash
pnpm db:generate
```

**Port already in use:**
- Change `PORT` in `.env`
- Kill process: `lsof -ti:3001 | xargs kill`

**AI summary fails:**
- Verify `OPENAI_API_KEY` is set
- Check OpenAI API quota/billing
- Review API error logs

**Docker build fails:**
- Clear Docker cache: `docker-compose build --no-cache`
- Ensure Docker has enough memory (4GB+)

## 📚 Further Reading

- [Fastify Documentation](https://www.fastify.io/)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Prisma Guides](https://www.prisma.io/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [pnpm Workspaces](https://pnpm.io/workspaces)

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.

---

Built with ❤️ for community governance
