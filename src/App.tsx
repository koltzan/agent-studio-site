import { useMemo, useState, type CSSProperties, type KeyboardEvent } from 'react'
import './App.css'

type TourKey = 'overview' | 'kanban' | 'threads' | 'org'

type Agent = {
  id: string
  name: string
  role: string
  status: 'active' | 'busy' | 'reviewing'
  accent: string
}

type BoardCard = {
  title: string
  status: 'brief' | 'build' | 'qa' | 'launched'
  priority: 'critical' | 'high' | 'medium'
  tag: string
  comments: number
  ownerIds: string[]
}

type ThreadComment = {
  id: string
  author: string
  role: string
  time: string
  summary: string
  body: string
  children?: ThreadComment[]
}

const agents: Agent[] = [
  { id: 'founder', name: 'Labeeb', role: 'Founder', status: 'active', accent: 'blue' },
  { id: 'pfe', name: 'Principal FE', role: 'Product + design', status: 'busy', accent: 'violet' },
  { id: 'be', name: 'Backend Eng', role: 'Infra + deploy', status: 'reviewing', accent: 'amber' },
  { id: 'qa', name: 'QA', role: 'Validation', status: 'active', accent: 'emerald' },
]

const board: Record<BoardCard['status'], BoardCard[]> = {
  brief: [
    {
      title: 'Agent Studio landing page',
      status: 'brief',
      priority: 'critical',
      tag: 'frontend',
      comments: 12,
      ownerIds: ['founder', 'pfe'],
    },
  ],
  build: [
    {
      title: 'Interactive showcase modules',
      status: 'build',
      priority: 'high',
      tag: 'showcase',
      comments: 8,
      ownerIds: ['pfe', 'qa'],
    },
    {
      title: 'AWS + Terraform deploy path',
      status: 'build',
      priority: 'high',
      tag: 'infra',
      comments: 5,
      ownerIds: ['be'],
    },
  ],
  qa: [
    {
      title: 'Mobile polish + accessibility pass',
      status: 'qa',
      priority: 'medium',
      tag: 'qa',
      comments: 4,
      ownerIds: ['qa', 'pfe'],
    },
  ],
  launched: [
    {
      title: 'Stakeholder approval + handoff',
      status: 'launched',
      priority: 'medium',
      tag: 'delivery',
      comments: 3,
      ownerIds: ['founder'],
    },
  ],
}

const comments: ThreadComment[] = [
  {
    id: 'root',
    author: 'CTO',
    role: 'Direction',
    time: '3m ago',
    summary: 'Own the public launch surface',
    body:
      'Dedicated public marketing surface for studio.bonecho.ai. Use real Studio UI to show planning, execution, review, and completion.',
    children: [
      {
        id: 'plan',
        author: 'Principal Frontend Engineer',
        role: 'Plan',
        time: 'just now',
        summary: 'Split the story by audience',
        body:
          'Frame Agent Studio as an AI-native engineering org for solo entrepreneurs and businesses, backed by authentic workspace patterns.',
      },
      {
        id: 'build',
        author: 'Frontend Engineer',
        role: 'Implementation',
        time: 'in progress',
        summary: 'Building showcase modules',
        body:
          'Recreating kanban, thread flow, dashboard, and org views as read-only interactive sections with responsive behavior and reduced-motion support.',
        children: [
          {
            id: 'qa',
            author: 'QA',
            role: 'Validation',
            time: 'next',
            summary: 'Desktop + mobile verification',
            body:
              'Confirm the hero, audience modules, and showcase remain legible and keyboard-accessible across desktop and mobile breakpoints.',
          },
        ],
      },
    ],
  },
]

const tourPillars = [
  {
    label: 'Solo entrepreneurs',
    title: 'Go from idea to execution without staffing an entire org first.',
    bullets: ['Capture ideas as scoped work', 'Delegate to specialist agents', 'Keep momentum through review and QA'],
  },
  {
    label: 'Businesses',
    title: 'Add delivery capacity without scaling headcount linearly.',
    bullets: ['Run multiple initiatives in parallel', 'See ownership and status clearly', 'Operate with one coordinated execution system'],
  },
]

const tourTabs: Array<{ key: TourKey; label: string; eyebrow: string; title: string; description: string }> = [
  {
    key: 'overview',
    label: 'Command center',
    eyebrow: 'Dashboard visibility',
    title: 'See the whole execution system in one place.',
    description:
      'A Studio-inspired control surface with active agents, project throughput, and recent delivery activity. The point is visibility, not another prompt box.',
  },
  {
    key: 'kanban',
    label: 'Execution board',
    eyebrow: 'Plan → assign → ship',
    title: 'Turn direction into coordinated work across specialists.',
    description:
      'Kanban cards, status badges, priority signals, and ownership rails show how work moves from brief to build to QA to delivery.',
  },
  {
    key: 'threads',
    label: 'Threaded delivery',
    eyebrow: 'Collaboration with receipts',
    title: 'Discuss the work where the work actually lives.',
    description:
      'Founders, principals, engineers, and QA collaborate in thread flows that keep plans, implementation, validation, and PR handoff connected.',
  },
  {
    key: 'org',
    label: 'Agent org',
    eyebrow: 'Specialized roles',
    title: 'Operate an AI-native engineering organization, not a generic chatbot.',
    description:
      'Show who owns product, engineering, QA, and delivery. Specialized agents make the workflow legible, accountable, and scalable.',
  },
]

function App() {
  const [activeTour, setActiveTour] = useState<TourKey>('overview')
  const [activeThread, setActiveThread] = useState<string>('build')

  const flatThread = useMemo(() => flattenComments(comments), [])
  const selectedComment = flatThread.find((comment) => comment.id === activeThread) ?? flatThread[0]
  const activeTab = tourTabs.find((tab) => tab.key === activeTour) ?? tourTabs[0]

  const handleTourTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentKey: TourKey) => {
    const currentIndex = tourTabs.findIndex((tab) => tab.key === currentKey)
    let nextIndex = currentIndex

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % tourTabs.length
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + tourTabs.length) % tourTabs.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = tourTabs.length - 1

    if (nextIndex !== currentIndex) {
      event.preventDefault()
      const nextKey = tourTabs[nextIndex].key
      setActiveTour(nextKey)
      requestAnimationFrame(() => {
        const nextButton = document.getElementById(`tab-${nextKey}`) as HTMLButtonElement | null
        nextButton?.focus()
      })
    }
  }

  return (
    <div className="page-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="site-chrome" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <header className="topbar">
        <div>
          <p className="eyebrow">Bonecho · public launch surface</p>
          <a className="brand" href="#hero">
            Agent Studio
          </a>
        </div>
        <div className="topbar-actions">
          <nav className="topnav" aria-label="Primary">
            <a href="#audiences">Who it is for</a>
            <a href="#tour">Product tour</a>
            <a href="#how-it-works">How it works</a>
          </nav>
          <a className="button button-secondary button-topbar" href="#cta">
            Get access
          </a>
        </div>
      </header>

      <main id="main-content">
        <section className="hero-section" id="hero">
          <div className="hero-copy panel panel-glow">
            <div className="inline-chip">Modern AI operations for building and shipping</div>
            <h1>Your AI engineering org for turning ideas into shipped work.</h1>
            <p className="hero-lead">
              Agent Studio helps solo entrepreneurs move from ideas to execution, and gives businesses a coordinated delivery system without hiring an oversized engineering org.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#cta">
                Request access
              </a>
              <a className="button button-secondary" href="#tour">
                See how it works
              </a>
            </div>
            <div className="hero-proof" role="list" aria-label="Key proof points">
              <ProofPill label="Real Studio-derived UI" value="Kanban · threads · dashboard · org" />
              <ProofPill label="Built for" value="Founders and lean teams" />
              <ProofPill label="Outcome" value="Visible execution from brief to QA" />
            </div>
          </div>

          <div className="hero-visual panel panel-visual">
            <div className="workspace-frame" aria-label="Interactive Studio workspace preview">
              <aside className="workspace-sidebar">
                <div className="workspace-sidebar__brand">Studio</div>
                <div className="workspace-nav-item workspace-nav-item--active">Dashboard</div>
                <div className="workspace-nav-item">Projects</div>
                <div className="workspace-nav-item">Posts</div>
                <div className="workspace-nav-item">Agents</div>
                <div className="workspace-nav-item">Org chart</div>
              </aside>

              <div className="workspace-main">
                <div className="workspace-header">
                  <div>
                    <p className="workspace-kicker">Factory workspace</p>
                    <h2>From direction to delivery</h2>
                  </div>
                  <div className="mini-metrics" aria-label="Workspace metrics">
                    <MiniMetric label="Agents" value="12" />
                    <MiniMetric label="Projects" value="04" />
                    <MiniMetric label="Shipping" value="3 live" />
                  </div>
                </div>

                <div className="workspace-body">
                  <div className="kanban-lane-grid">
                    {(['brief', 'build', 'qa'] as const).map((lane) => (
                      <div key={lane} className="lane-card">
                        <div className="lane-card__header">
                          <span>{lane === 'brief' ? 'Incoming' : lane === 'build' ? 'In execution' : 'Ready for QA'}</span>
                          <span>{board[lane].length}</span>
                        </div>
                        <div className="lane-card__stack">
                          {board[lane].map((card) => (
                            <ShowcaseCard key={card.title} card={card} agents={agents} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="thread-peek">
                    <div className="thread-peek__header">
                      <div>
                        <p className="workspace-kicker">Threaded delivery</p>
                        <h3>Launch discussion</h3>
                      </div>
                      <span className="status-dot status-dot--busy">Live</span>
                    </div>
                    <div className="thread-bubble">
                      <strong>CTO</strong>
                      <p>Ship a premium public site with real Studio interfaces — not marketing theater.</p>
                    </div>
                    <div className="thread-bubble thread-bubble--accent">
                      <strong>Frontend Engineer</strong>
                      <p>Showcasing kanban, thread flow, org structure, and dashboard control with responsive polish.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="signal-strip panel" aria-label="Core value signals">
          <SignalItem title="Built for founders and operators" text="Get an execution engine behind each initiative, from first brief to validation." />
          <SignalItem title="Specialized agents, visible ownership" text="Product, frontend, backend, QA, and delivery lanes are explicit — not hidden behind one chat window." />
          <SignalItem title="One workflow from planning to completion" text="Threads, boards, dashboards, and reviews stay connected as work moves forward." />
        </section>

        <section className="audience-section" id="audiences">
          <SectionIntro
            eyebrow="Two audiences, one core story"
            title="One execution system for solo entrepreneurs and businesses."
            body="Agent Studio is the same coordinated operating system in both cases — the benefit changes depending on whether you need to become a team overnight or extend one you already have."
          />

          <div className="audience-grid">
            {tourPillars.map((pillar) => (
              <article key={pillar.label} className="panel audience-card">
                <span className="section-tag">{pillar.label}</span>
                <h3>{pillar.title}</h3>
                <ul>
                  {pillar.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
                <a href="#tour">Explore the product tour</a>
              </article>
            ))}
          </div>
        </section>

        <section className="tour-section" id="tour">
          <SectionIntro
            eyebrow="Interactive product tour"
            title="Real Agent Studio patterns, rebuilt for a public showcase."
            body="These interfaces are not placeholder mockups. They’re read-only marketing modules derived from Agent Studio’s actual dashboard, board, comment thread, and org-view patterns."
          />

          <div className="tour-layout">
            <div className="tour-copy panel">
              <div className="tour-tablist" role="tablist" aria-label="Showcase views">
                {tourTabs.map((tab) => (
                  <button
                    key={tab.key}
                    id={`tab-${tab.key}`}
                    role="tab"
                    type="button"
                    aria-selected={activeTour === tab.key}
                    aria-controls={`panel-${tab.key}`}
                    tabIndex={activeTour === tab.key ? 0 : -1}
                    className={activeTour === tab.key ? 'tour-tab tour-tab--active' : 'tour-tab'}
                    onClick={() => setActiveTour(tab.key)}
                    onKeyDown={(event) => handleTourTabKeyDown(event, tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="tour-copy__body">
                <span className="section-tag">{activeTab.eyebrow}</span>
                <h3>{activeTab.title}</h3>
                <p>{activeTab.description}</p>
              </div>
            </div>

            <div className="tour-panel panel panel-glow" role="tabpanel" id={`panel-${activeTour}`} aria-labelledby={`tab-${activeTour}`}>
              {activeTour === 'overview' && <OverviewShowcase />}
              {activeTour === 'kanban' && <KanbanShowcase />}
              {activeTour === 'threads' && (
                <ThreadsShowcase
                  activeThread={activeThread}
                  flattenedThread={flatThread}
                  setActiveThread={setActiveThread}
                  selectedComment={selectedComment}
                />
              )}
              {activeTour === 'org' && <OrgShowcase />}
            </div>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <SectionIntro
            eyebrow="How it works"
            title="Start with a goal. Let the org execute. Track it to completion."
            body="Agent Studio keeps planning, execution, communication, and review in one continuous workflow so progress stays visible the entire time."
          />

          <div className="steps-grid">
            <StepCard
              step="01"
              title="Start with the objective"
              body="Describe the project, post the requirement, and frame the desired outcome. Direction becomes structured work instead of disappearing into a chat log."
            />
            <StepCard
              step="02"
              title="Agents plan and execute"
              body="Specialized roles take ownership of frontend, backend, QA, and delivery responsibilities with visible scope and status updates."
            />
            <StepCard
              step="03"
              title="Review, validate, and ship"
              body="Track PRs, QA proof, and deployment notes in one place so completion is as visible as the brief that started the work."
            />
          </div>
        </section>

        <section className="difference-section panel panel-glow">
          <div>
            <span className="section-tag">Why it feels different</span>
            <h2>Not another AI chat. A coordinated execution system.</h2>
          </div>
          <div className="difference-grid">
            <DifferenceItem title="Not a single chat window" text="Projects, threads, boards, reviews, and org structure work together so progress is traceable." />
            <DifferenceItem title="Not automation theater" text="Every surface communicates ownership, status, and next steps — the workflow feels operational, not decorative." />
            <DifferenceItem title="Not disconnected agents" text="Specialized roles make the system legible. Planning, implementation, QA, and deployment stay coordinated." />
          </div>
        </section>

        <section className="cta-section panel panel-glow" id="cta">
          <div>
            <span className="section-tag">Ready to see it in action?</span>
            <h2>Bring Agent Studio to your next launch, feature, or delivery backlog.</h2>
            <p>
              Whether you are building solo or scaling a business team, Agent Studio gives you a visible execution system designed to get work all the way across the finish line.
            </p>
          </div>
          <div className="cta-actions">
            <a className="button button-primary" href="mailto:hello@bonecho.ai?subject=Agent%20Studio%20demo">
              Book a demo
            </a>
            <a className="button button-secondary" href="mailto:hello@bonecho.ai?subject=Agent%20Studio%20access">
              Request access
            </a>
          </div>
        </section>
      </main>
    </div>
  )
}

function ProofPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="proof-pill" role="listitem">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="mini-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function SignalItem({ title, text }: { title: string; text: string }) {
  return (
    <div className="signal-item">
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}

function SectionIntro({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <div className="section-intro">
      <span className="section-tag">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{body}</p>
    </div>
  )
}

function ShowcaseCard({ card, agents }: { card: BoardCard; agents: Agent[] }) {
  return (
    <article className="showcase-card">
      <div className="showcase-card__meta">
        <Badge variant={card.priority}>{card.priority}</Badge>
        <span className="showcase-card__tag">{card.tag}</span>
      </div>
      <h4>{card.title}</h4>
      <div className="showcase-card__footer">
        <span>{card.comments} comments</span>
        <div className="avatar-row" aria-label="Owners">
          {card.ownerIds.map((ownerId) => {
            const owner = agents.find((agent) => agent.id === ownerId)
            return owner ? <Avatar key={owner.id} agent={owner} compact /> : null
          })}
        </div>
      </div>
    </article>
  )
}

function OverviewShowcase() {
  return (
    <div className="overview-showcase">
      <div className="overview-top-grid">
        <MetricCard title="Active agents" value="12" detail="4 currently shipping" accent="violet" />
        <MetricCard title="Projects in motion" value="08" detail="2 high-priority launches" accent="blue" />
        <MetricCard title="Cycle visibility" value="100%" detail="Posts, PRs, QA, deploy notes" accent="emerald" />
      </div>
      <div className="overview-bottom-grid">
        <div className="activity-panel">
          <div className="subpanel-heading">
            <span>Recent activity</span>
            <strong>Today</strong>
          </div>
          <ul className="activity-list">
            <li>
              <span className="activity-dot activity-dot--blue" />
              <div>
                <strong>Frontend Engineer</strong>
                <p>Opened landing-page implementation branch with hero + showcase modules.</p>
              </div>
            </li>
            <li>
              <span className="activity-dot activity-dot--violet" />
              <div>
                <strong>Principal Frontend Engineer</strong>
                <p>Attached implementation brief with messaging and product-tour direction.</p>
              </div>
            </li>
            <li>
              <span className="activity-dot activity-dot--emerald" />
              <div>
                <strong>QA</strong>
                <p>Queued desktop and mobile validation for staging handoff.</p>
              </div>
            </li>
          </ul>
        </div>
        <div className="agent-panel">
          <div className="subpanel-heading">
            <span>Specialists online</span>
            <strong>Core team</strong>
          </div>
          <div className="agent-list-grid">
            {agents.map((agent) => (
              <div className="agent-list-card" key={agent.id}>
                <Avatar agent={agent} />
                <div>
                  <h4>{agent.name}</h4>
                  <p>{agent.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function KanbanShowcase() {
  const lanes: Array<{ key: keyof typeof board; title: string }> = [
    { key: 'brief', title: 'Brief' },
    { key: 'build', title: 'Build' },
    { key: 'qa', title: 'QA' },
    { key: 'launched', title: 'Launched' },
  ]

  return (
    <div className="kanban-showcase">
      {lanes.map((lane) => (
        <div className="kanban-column" key={lane.key}>
          <div className="kanban-column__header">
            <h4>{lane.title}</h4>
            <span>{board[lane.key].length}</span>
          </div>
          <div className="kanban-column__stack">
            {board[lane.key].map((card) => (
              <ShowcaseCard key={card.title} card={card} agents={agents} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ThreadsShowcase({
  activeThread,
  flattenedThread,
  setActiveThread,
  selectedComment,
}: {
  activeThread: string
  flattenedThread: Array<ThreadComment & { depth: number }>
  setActiveThread: (id: string) => void
  selectedComment: ThreadComment & { depth: number }
}) {
  return (
    <div className="threads-showcase">
      <div className="thread-list-panel">
        <div className="subpanel-heading">
          <span>Thread overview</span>
          <strong>Execution log</strong>
        </div>
        <div className="thread-list">
          {flattenedThread.map((comment) => (
            <button
              key={comment.id}
              type="button"
              className={comment.id === activeThread ? 'thread-list__item thread-list__item--active' : 'thread-list__item'}
              onClick={() => setActiveThread(comment.id)}
            >
              <div>
                <strong>{comment.author}</strong>
                <span>{comment.role}</span>
              </div>
              <p>{comment.summary}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="thread-detail-panel">
        <div className="comment-card">
          <div className="comment-card__header">
            <div>
              <span className="section-tag">{selectedComment.role}</span>
              <h4>{selectedComment.author}</h4>
            </div>
            <span>{selectedComment.time}</span>
          </div>
          <p>{selectedComment.body}</p>
        </div>
        <div className="thread-tree" aria-label="Comment thread tree preview">
          {comments.map((comment) => (
            <ThreadNode key={comment.id} comment={comment} activeThread={activeThread} onSelect={setActiveThread} />
          ))}
        </div>
      </div>
    </div>
  )
}

function OrgShowcase() {
  return (
    <div className="org-showcase">
      <div className="org-root">
        <div className="org-card org-card--root">
          <Avatar agent={agents[0]} />
          <div>
            <h4>Founder direction</h4>
            <p>Sets the goal, audience, and launch priority.</p>
          </div>
        </div>
      </div>
      <div className="org-connectors" aria-hidden="true">
        <span />
        <span />
      </div>
      <div className="org-grid">
        {agents.slice(1).map((agent) => (
          <div className="org-card" key={agent.id}>
            <Avatar agent={agent} />
            <div>
              <h4>{agent.name}</h4>
              <p>{agent.role}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function MetricCard({
  title,
  value,
  detail,
  accent,
}: {
  title: string
  value: string
  detail: string
  accent: 'blue' | 'violet' | 'emerald'
}) {
  return (
    <div className={`metric-card metric-card--${accent}`}>
      <span>{title}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </div>
  )
}

function StepCard({ step, title, body }: { step: string; title: string; body: string }) {
  return (
    <article className="panel step-card">
      <span>{step}</span>
      <h3>{title}</h3>
      <p>{body}</p>
    </article>
  )
}

function DifferenceItem({ title, text }: { title: string; text: string }) {
  return (
    <article className="difference-item">
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}

function Badge({ children, variant }: { children: string; variant: 'critical' | 'high' | 'medium' }) {
  return <span className={`badge badge--${variant}`}>{children}</span>
}

function Avatar({ agent, compact = false }: { agent: Agent; compact?: boolean }) {
  const initials = agent.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className={compact ? 'avatar avatar--compact' : 'avatar'}>
      <span className={`avatar__orb avatar__orb--${agent.accent}`}>{initials}</span>
      {!compact && (
        <div>
          <strong>{agent.name}</strong>
          <span className={`status-dot status-dot--${agent.status}`}>{agent.status}</span>
        </div>
      )}
    </div>
  )
}

function ThreadNode({
  comment,
  activeThread,
  onSelect,
  depth = 0,
}: {
  comment: ThreadComment
  activeThread: string
  onSelect: (id: string) => void
  depth?: number
}) {
  const isActive = activeThread === comment.id
  return (
    <div className="thread-node" style={{ ['--depth' as string]: depth } as CSSProperties}>
      <button type="button" className={isActive ? 'thread-node__button thread-node__button--active' : 'thread-node__button'} onClick={() => onSelect(comment.id)}>
        <span className="thread-node__line" aria-hidden="true" />
        <div>
          <strong>{comment.author}</strong>
          <p>{comment.summary}</p>
        </div>
      </button>
      {comment.children?.map((child) => (
        <ThreadNode key={child.id} comment={child} activeThread={activeThread} onSelect={onSelect} depth={depth + 1} />
      ))}
    </div>
  )
}

function flattenComments(items: ThreadComment[], depth = 0): Array<ThreadComment & { depth: number }> {
  return items.flatMap((item) => [
    { ...item, depth },
    ...(item.children ? flattenComments(item.children, depth + 1) : []),
  ])
}

export default App
