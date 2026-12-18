# Studio HQ — Product Plan

A working tool to run a design studio: one room per client, an editable process,
paperwork, a public Brand Hub, and client work with feedback.

Status: draft for your approval. No code written yet.

Last updated: 9 December 2026

---

## 1. Goal

Give one studio one place to run every client project from the first brief to the
final invoice. The studio owner, the team and the client all work in the same room.

Success means:

- The owner can see the state of every project in one screen.
- The client never needs an email to know what is happening.
- Paperwork (proposal, contract, invoice) is made in the tool, not in Word and PDF.
- Feedback arrives on the work, not in a mail thread.
- The studio can send final files and brand guidelines as one link.

This is a single-studio product at first. It is not a multi-tenant SaaS like
Designer HQ. You run one copy for your studio. Add multi-studio later only if you
sell it.

---

## 2. Users and roles

| Role | Who | Can do |
|---|---|---|
| Owner | You | Everything, including settings, prices, team, and deleting data |
| Member | Your team | Work on projects, no billing settings |
| Client | The customer | See only their own room and the work you share |
| Guest | Public | See a Brand Hub link or a shared board, if you turn sharing on |

Rules:

- A client belongs to one or more projects, never to other clients.
- A client can only see items marked `shared`.
- Every action records who did it and when. Show this in the activity list.

---

## 3. Feature areas

### 3.1 One room per client

The room is the main screen. This is the core of the product.

**Screens**

1. **Overview** — client name, project name, due date, current stage, and a
   "needs you" list for both sides.
2. **Plan** — stages in order, with tasks and deliverables inside each stage.
3. **Timeline** — a simple Gantt view: stage start and end dates.
4. **Documents** — files the studio makes and shares (brief, strategy, deck).
5. **Library** — the final hand-over files, grouped, with "Download all".
6. **Conversation** — one thread per project, with system notes for events
   (for example "Invoice 027 paid").
7. **Approvals** — a queue of items that wait for a client decision.

**Data**

- Room has: client, project name, description, start date, due date, status,
  stage list, members.
- Item status values: `planned`, `in_progress`, `needs_you` (client side),
  `waiting_on_client`, `approved`, `done`.
- Each item has a `visibility` flag: `internal` or `shared`.

**Rules**

- Nothing in a room is visible to a client unless `shared` is true.
- A shared item can be `approved` or `changes requested` with one comment.
- The studio sees a badge for every item that waits on the client.

**Done when**

- I can add a client, make a project from a saved process, and see the plan,
  timeline and conversation on one page.
- A client logs in and sees only the shared parts.

---

### 3.2 Studio process

The process is a reusable template. Each project gets a copy that the team can
edit without changing the template.

**Screens**

1. **Process editor** — a list of stages. Each stage holds steps, tasks and
   deliverables. Drag to reorder.
2. **Default process** — Discovery, Strategy, Design, Delivery. Ships with the app.
3. **Apply to project** — copy the template into a new project.

**Data**

- `Process`: name, description, is_default.
- `Stage`: process_id, name, order, duration_days, color.
- `Task`: stage_id, title, assignee, due_offset_days, done.
- `Deliverable`: stage_id, name, type (`document`, `board`, `form`, `hub`,
  `folder`, `invoice`), is_client_facing.

**Rules**

- The default process is: Discovery (proposal, contract, deposit, workshop),
  Strategy (strategy document), Design (moodboard, concept), Delivery (brand
  hub, final invoice, final files).
- Editing a template does not move existing projects.
- A stage is complete when all its tasks are done. Show a progress count like
  `2/4`.
- Due dates come from stage dates plus `due_offset_days`, so you can move a whole
  project by moving the start date.

**Done when**

- I can build a custom process, start a project from it, and change one project's
  dates without changing the template.

---

### 3.3 Paperwork

Three document types, made from a template, sent to the client, and tracked.

**Screens**

1. **Proposal builder** — sections with text blocks plus a price table.
   Client can accept or decline with a name and a note.
2. **Contract** — text body, signature blocks for studio and client.
   Signature records: name, email, timestamp, IP, and a hash of the body text.
3. **Invoice** — line items, tax, total, due date, status, PDF export.
4. **Payments list** — money in and money out, with a running total.

**Data**

- `Proposal`: project_id, sections (order, heading, body), items
  (description, qty, unit_price), status, accepted_at, accepted_by.
- `Contract`: project_id, body, status, signatures[].
- `Invoice`: project_id, number (auto, sequential), issue_date, due_date,
  items[], tax_rate, total, status (`draft`, `sent`, `paid`, `overdue`),
  paid_at, method.
- `Payment`: studio-wide, type (`income`, `expense`), amount, date, note,
  project_id (optional).

**Rules**

- Invoice numbers never repeat and never skip. Format: `INV-0001`.
- Marking an invoice `paid` needs a date and a method. Only the owner can void
  an invoice.
- A contract is `signed` only when both signatures exist. Store the hash of the
  body so a later edit cannot fake it.
- Amounts are stored as integers (pence/cents). Never use floating point.
- Currency is set once in studio settings.

**Done when**

- I can send a proposal, the client accepts it, a contract is signed by both
  sides, and an invoice is marked paid. All three show on the project timeline.

**Note on payment:** real card payment (Stripe) is a later phase. Phase one
records the payment; it does not move money.

---

### 3.4 Brand Hub

A public, read-only page per client that holds the brand guidelines.

**Screens**

1. **Editor** — sections in order. Each section has a title and blocks.
2. **Public page** — clean page at `/hub/{slug}`, no studio chrome or login.
3. **Access control** — public, password-protected, or unlisted link.

**Block types for v1**

- Heading, paragraph, image, gallery, colour tiles (hex, click to copy),
  type specimen (font name, size scale), file list (download links),
  divider.

**Rules**

- A hub is versioned. Show "Updated: Month Year" from the last publish.
- Unpublished drafts are never visible on the public link.
- Image files go to storage, not the database.
- The public page needs no JavaScript to read the text. Colours copy to the
  clipboard with a small script.

**Done when**

- I can build Bloom-style hub with strategy, logo, type, colour and files, and
  send one link to the client.

---

### 3.5 Client work

Feedback and intake, so the studio does not chase email.

**Screens**

1. **Board / canvas** — an image or a set of images. Client clicks to place a
   numbered comment. Client and team reply in a thread under the pin.
2. **Forms** — a set of questions and field types. The client fills it in once.
   Show status `waiting on client` or `complete`.
3. **Moodboards** — a grid of images. The client marks a favourite and can
   leave one note per image.
4. **White label** — studio name, logo and colour shown on every client screen
   and in every email.

**Data**

- `Board`: project_id, title, images[], status.
- `Comment`: board_id, image_id, x, y (percent), author, body, thread_parent_id,
  resolved.
- `Form`: project_id, questions[] (type: `short`, `long`, `choice`, `file`),
  responses[].
- `Moodboard`: project_id, images[], likes[] (client id + image id).

**Rules**

- Comment pins are stored as a percentage of width and height, so they stay in
  place on any screen size.
- The client can reply but cannot delete team comments.
- A form answers copy into the project as one document when complete.
- The free/paid tier limits do not apply. This is your own studio.

**Done when**

- Client opens a shared board, leaves two pinned comments, and the team replies.
  The client fills a discovery form and the answers appear on the project.

---

## 4. Data model (first draft)

```
Studio        id, name, logo_url, brand_color, currency, domain
User          id, email, name, password_hash, role, avatar_url
Client        id, studio_id, name, contact_name, email, notes
Project       id, client_id, name, description, start_date, due_date, status
ProjectMember project_id, user_id
RoomItem      id, project_id, type, ref_id, stage_id, status, visibility, order
Process       id, studio_id, name, is_default
Stage         id, process_id, name, order, duration_days
Task          id, stage_id, title, assignee_id, due_offset_days, done
Deliverable   id, stage_id, name, type, is_client_facing
Document      id, project_id, title, body, visibility, version
File          id, studio_id, project_id, name, size, mime, storage_key, in_library
Proposal      id, project_id, sections, items, status, accepted_at, accepted_by
Contract      id, project_id, body, body_hash, status
Signature     id, contract_id, signer_name, signer_email, signed_at, ip, hash
Invoice       id, project_id, number, issue_date, due_date, items, tax_rate,
              total, status, paid_at, method
Payment       id, studio_id, type, amount, date, note, project_id
BrandHub      id, client_id, slug, access, password_hash, published_at
HubSection    id, hub_id, title, order, blocks
Board         id, project_id, title, status
BoardImage    id, board_id, file_id, order
Comment       id, board_id, image_id, x, y, author_id, body, parent_id, resolved
Moodboard     id, project_id, title
MoodboardItem id, moodboard_id, file_id, order
Like          id, moodboard_item_id, client_id
Form          id, project_id, title, status
Question      id, form_id, type, label, options, order
Answer        id, question_id, response_group, value
Activity      id, project_id, actor_id, verb, object_type, object_id, at
```

Notes:

- Keep money in integers (pence/cents).
- Every table gets `created_at` and `updated_at`.
- Soft delete on `Client`, `Project`, `File` so a mistake is recoverable.

---

## 5. Suggested stack

Chosen for one developer and fast delivery. Change it if you have a preference.

| Part | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | One codebase for screens and server |
| Style | Tailwind CSS | Fast, consistent |
| Database | PostgreSQL + Prisma | Relational data, typed queries |
| Auth | Auth.js with email + password | Client and team login in one system |
| Files | S3-compatible storage (Cloudflare R2) | Cheap, signed links |
| Email | Resend or Postmark | Invoices and notifications |
| PDF | React-PDF or Playwright print route | Invoice and contract PDFs |
| Payments | Stripe (phase 4 only) | Cards and receipts |
| Host | Vercel (app) + Neon (database) | Little setup |

Auth rules:

- Team login by email and password, with an invite link.
- Client login by magic link (email only). Fewer passwords to chase.
- Every server action checks the session and the project membership.

---

## 6. Build order

Each phase must work end to end before the next one starts.

**Phase 0 — Foundation (about 3 days)**

- Repo, Next.js, Tailwind, Prisma, local Postgres.
- Studio settings, auth, team invites.
- Base layout: sidebar, room header, empty states.

**Phase 1 — Room and process (about 6 days)**

- Client and project create, edit, archive.
- Process template editor, apply to project.
- Plan, overview and timeline views.
- Tasks, assignees, task status.
- Activity log.

**Phase 2 — Client access and conversation (about 5 days)**

- Client magic link login.
- Visibility rules and "needs you" queue.
- Conversation thread with system events.
- Email notifications for new comments and approvals.

**Phase 3 — Documents, library and feedback (about 7 days)**

- File upload to storage, signed download links.
- Documents (rich text) and Library with "Download all".
- Boards with pinned comments.
- Moodboards.
- Forms.

**Phase 4 — Paperwork (about 7 days)**

- Proposal builder and client accept.
- Contract with both signatures and a body hash.
- Invoice builder, numbering, PDF export, mark as paid.
- Payments and expenses list.
- Stripe card payment (optional in this phase).

**Phase 5 — Brand Hub (about 5 days)**

- Hub editor with the block types.
- Public page, publish, password option.
- "Download all" for the hub file list.

**Phase 6 — White label and polish (about 4 days)**

- Studio logo, colour, name on all client screens.
- Emails from your own name and address.
- Empty states, keyboard shortcuts, mobile check.
- Backups and a restore test.

**Total: about 5 to 6 weeks of focused work.**

---

## 7. Not in v1

Say no to these now, so v1 ships:

- Multi-studio billing and plan limits.
- AI agents and MCP. (Add later, as in Designer HQ. Note it in the schema.)
- Real-time cursors on a canvas.
- Video feedback or frame-accurate video comments.
- Native mobile apps.
- Accounting sync (Xero, QuickBooks).
- Calendar sync (Google, Apple).
- Custom domains per studio. One domain is enough for your own studio.
- Slack or Notion integration.

---

## 8. Decisions (answered)

1. **Stack:** Next.js + Prisma + Tailwind, as suggested. Local dev uses SQLite;
   production uses Postgres (Neon) — switch the `datasource` provider in
   `prisma/schema.prisma` when you provision a database.
2. **Client login:** email and password for now. Magic link can replace it later.
3. **Money:** South African Rand (ZAR). Tax/VAT on invoices: not yet decided.
4. **Phase order:** start with Phase 0, then Phase 1, as planned.
5. **Studio name and look:** PursuitStudio, brand colour #FC3E1C, logos in
   `public/brand/`.

## 9. Status

- Phase 0 (foundation) is built and runs: auth, studio settings, clients,
  projects, tasks, dashboard. Run `bun run dev` and open `http://localhost:3000`.
  First visit: go to `/setup` to create your studio and owner account.
- Phases 1 to 6 are not built yet.

---

## 10. First step after you approve

Start Phase 0: set up the repo, schema and login. Then build the room and the
process editor, because every other feature hangs off them.
