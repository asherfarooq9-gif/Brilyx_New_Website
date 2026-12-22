export type DemoKey =
  | "knowledge"
  | "support"
  | "voice"
  | "documents"
  | "data"
  | "automation"
  | "chat"
  | "forecast"
  | "tuning"
  | "guard"
  | "web"
  | "app"

export type Service = {
  slug: string
  title: string
  group: "ai" | "build"
  tagline: string
  summary: string
  detail: string
  demo: DemoKey
  /** The real order data moves through the system. */
  pipeline: readonly string[]
  capabilities: readonly { title: string; description: string }[]
  fit: readonly string[]
}

export const services = [
  {
    slug: "rag-knowledge-agents",
    title: "Knowledge agents (RAG)",
    group: "ai",
    tagline: "Ask your company anything. Get the page number too.",
    summary: "An assistant trained on your documents that answers with citations and says so when it doesn't know.",
    detail:
      "Your policies, manuals and contracts already hold the answers. We build an agent that finds the right passage, answers in plain language and links back to the source. When the documents don't support an answer, it declines instead of guessing.",
    demo: "knowledge",
    pipeline: ["Your files", "Split and index", "Find passages", "Check support", "Answer and cite"],
    capabilities: [
      { title: "Search by meaning and by keyword", description: "Both methods run together, so product codes and vague questions each find the right page." },
      { title: "Citations on every answer", description: "Staff can open the exact file, page or section behind each sentence." },
      { title: "A real \"I don't know\"", description: "Answers need enough evidence behind them. Without it, the agent refuses and points to a person." },
      { title: "Graph RAG for connected facts", description: "For questions that span people, systems and documents, we link entities so the agent can follow relationships." },
      { title: "Your interface", description: "A page on your site, a panel in your product, or a chat your team already uses." },
      { title: "Measured quality", description: "We build a question set from your own documents and test every change against it." },
    ],
    fit: ["New staff ask the same questions every week", "Answers are buried in long PDFs", "People need proof, not just a reply"],
  },
  {
    slug: "ai-support-agents",
    title: "Support agents",
    group: "ai",
    tagline: "Tickets sorted, drafted and ready for a yes.",
    summary: "Agents that triage tickets, gather the evidence, apply your policy and wait for approval before money moves.",
    detail:
      "A support agent should do the legwork and leave the judgement to your team. Ours reads the ticket, looks up the order, checks your written policy in code, then drafts the reply. Refunds and other sensitive steps need a person to approve them.",
    demo: "support",
    pipeline: ["Ticket arrives", "Classify", "Gather evidence", "Apply policy", "Person approves"],
    capabilities: [
      { title: "Triage and routing", description: "Category, priority and queue set on arrival, with unclear tickets sent to a person." },
      { title: "Evidence from your systems", description: "Read-only access to orders, billing or shipping, so drafts use facts." },
      { title: "Policy written as code", description: "Refund limits and eligibility rules are enforced by software, not left to a prompt." },
      { title: "Human approval", description: "Sensitive actions wait for a named person and can only run once." },
      { title: "Reply drafts in your tone", description: "Your team edits and sends, or lets routine replies go out on their own." },
      { title: "Audit trail", description: "What the agent read, decided and proposed is recorded for review." },
    ],
    fit: ["Your inbox grows faster than your team", "Agents copy data between five tabs", "Refund rules are applied differently each time"],
  },
  {
    slug: "voice-ai-agents",
    title: "Voice agents",
    group: "ai",
    tagline: "Picks up the phone and books the slot.",
    summary: "Phone and web voice agents that listen, answer, check your calendar and stop talking when interrupted.",
    detail:
      "Voice is hard because people pause, interrupt and change their minds. We build agents around those moments: knowing when a caller has finished, stopping mid-sentence when they cut in, and confirming details before booking.",
    demo: "voice",
    pipeline: ["Caller speaks", "Detect the pause", "Speech to text", "Check calendar", "Speak and book"],
    capabilities: [
      { title: "Appointment booking", description: "Finds open slots, offers options and writes the booking to your calendar." },
      { title: "Natural interruptions", description: "Callers can cut in at any time and the agent stops to listen." },
      { title: "Call handover", description: "Passes the caller to your team with a summary when the request is out of scope." },
      { title: "Phone and web", description: "Connects to a phone number or runs from a button on your website." },
      { title: "Caller privacy", description: "We agree with you what is recorded, what is masked and how long it is kept." },
      { title: "Safe tools", description: "The agent can only do the actions you list, however the caller phrases it." },
    ],
    fit: ["Calls go unanswered after hours", "Reception spends the day on bookings", "Customers prefer talking to typing"],
  },
  {
    slug: "document-ai",
    title: "Document extraction",
    group: "ai",
    tagline: "Invoices in. Checked data out.",
    summary: "Reads invoices, receipts and forms, returns structured data and flags any total that doesn't add up.",
    detail:
      "Copying numbers from documents is slow, and mistakes hide well. We build pipelines that read the page, pull out the fields you need and check the arithmetic. Anything uncertain goes to a person with the exact line highlighted.",
    demo: "documents",
    pipeline: ["Scan or email", "Read the page", "Extract fields", "Check the maths", "Export or review"],
    capabilities: [
      { title: "Invoices and receipts", description: "Supplier, dates, line items, tax and totals as clean, structured data." },
      { title: "Scans and photos", description: "Image clean-up and text recognition before extraction begins." },
      { title: "Arithmetic checks", description: "Line totals, tax and grand totals are recalculated and compared." },
      { title: "Evidence for each field", description: "Every value points to the line it came from." },
      { title: "Review queue", description: "Your team sees only the documents that need a decision." },
      { title: "Export to your tools", description: "Spreadsheet, accounting system, database or API." },
    ],
    fit: ["Someone types invoices into a spreadsheet", "Errors surface at month end", "Documents arrive in many layouts"],
  },
  {
    slug: "data-analyst-agents",
    title: "Data analyst agents",
    group: "ai",
    tagline: "Ask in English. See the numbers and the query.",
    summary: "Your team asks a question in plain words and gets a table, a chart and the SQL behind it.",
    detail:
      "Most business questions wait in someone's queue. We connect an agent to a safe, read-only view of your database so people can ask directly. Every query is checked before it runs, and the SQL is always visible.",
    demo: "data",
    pipeline: ["Question", "Plan the query", "Validate SQL", "Read-only run", "Table and chart"],
    capabilities: [
      { title: "Plain-language questions", description: "No SQL needed for everyday questions about sales, stock or customers." },
      { title: "Approved tables only", description: "The agent sees the columns you choose and nothing else." },
      { title: "Validated queries", description: "Each query is parsed and checked before it reaches your database." },
      { title: "Read-only by design", description: "The connection cannot change or delete your data." },
      { title: "Live dashboards", description: "Pin useful answers to a dashboard your team can filter and share." },
      { title: "Shared definitions", description: "\"Revenue\" means the same thing to everyone, because we define it once." },
    ],
    fit: ["Reports take days to request", "Your data person is a bottleneck", "Two teams quote two different numbers"],
  },
  {
    slug: "ai-automation",
    title: "Workflow automation",
    group: "ai",
    tagline: "For the work nobody wants to do twice.",
    summary: "Leads, bookings, reminders and reports that move between your tools without copy and paste.",
    detail:
      "We map how the work moves today, then connect the steps. AI handles the parts that need reading or summarising, ordinary code handles the rest, and a person stays in the loop where it counts.",
    demo: "automation",
    pipeline: ["Something happens", "Validate", "Summarise", "Route", "Notify"],
    capabilities: [
      { title: "Lead intake", description: "New enquiries are checked, summarised and sent to the right person." },
      { title: "CRM and tool integrations", description: "Customer records stay in step across the apps you already use." },
      { title: "Multi-agent workflows", description: "For bigger jobs, a planner, specialists and a reviewer work together within a set budget." },
      { title: "Booking and reminders", description: "Calendars, confirmations and follow-ups connected end to end." },
      { title: "Automated reporting", description: "Figures collected and written up on a schedule." },
      { title: "Built in n8n or custom code", description: "Whichever your team can own afterwards." },
    ],
    fit: ["The same data is typed into three tools", "Leads sit unread overnight", "A process depends on one person remembering"],
  },
  {
    slug: "chatbot-integration",
    title: "Website and WhatsApp chatbots",
    group: "ai",
    tagline: "Assistants that know your business.",
    summary: "Chat assistants that answer customers, qualify leads and hand over to your team at the right moment.",
    detail:
      "We build chat assistants around your services, prices and tone, then connect them to your site or WhatsApp. They answer routine questions, collect the details your team needs and pass the conversation on when a person should step in.",
    demo: "chat",
    pipeline: ["Customer asks", "Find the answer", "Reply in your tone", "Collect details", "Hand over"],
    capabilities: [
      { title: "Website chat", description: "An assistant that matches your brand and lives on any page." },
      { title: "WhatsApp chat", description: "Customer conversations through official WhatsApp integrations." },
      { title: "Lead qualification", description: "Asks the right questions and sends your team a clear summary." },
      { title: "Urdu and English", description: "Replies in the language your customer writes in." },
      { title: "Bookings and orders", description: "Connects to calendars, catalogues and CRMs to finish the task." },
      { title: "Human handover", description: "Your team can take over any conversation with the full history." },
    ],
    fit: ["Customers message outside working hours", "Your team repeats prices all day", "Enquiries arrive without the details you need"],
  },
  {
    slug: "forecasting-recommendations",
    title: "Forecasting and recommendations",
    group: "ai",
    tagline: "Know what's likely next, and how sure to be.",
    summary: "Models for demand, risk and product suggestions, tested against simple baselines before you rely on them.",
    detail:
      "A prediction is useful when you know how far to trust it. We build forecasting, scoring and recommendation models from your history, compare them with simple methods and only ship the ones that earn their place.",
    demo: "forecast",
    pipeline: ["Your history", "Clean and split", "Beat the baseline", "Serve by API", "Watch for drift"],
    capabilities: [
      { title: "Demand forecasting", description: "Hourly, daily or weekly predictions with a range, not just one line." },
      { title: "Product recommendations", description: "Suggestions from what customers view and what items share, including for new visitors." },
      { title: "Risk and lead scoring", description: "Scores with thresholds set by what a wrong call costs you." },
      { title: "Honest testing", description: "Models are tested on later data they have never seen." },
      { title: "Drift alerts", description: "You hear about it when live data stops looking like the training data." },
      { title: "Ready to integrate", description: "Predictions arrive through an API your software can call." },
    ],
    fit: ["You order stock on instinct", "Every visitor sees the same products", "You have years of data and no use for it yet"],
  },
  {
    slug: "custom-ai-models",
    title: "Custom AI models",
    group: "ai",
    tagline: "A model that writes the way you do.",
    summary: "Fine-tuned language models and classifiers for your format, your vocabulary and your language, Urdu included.",
    detail:
      "Sometimes a prompt isn't enough. When you need a consistent format, a specialist vocabulary or a smaller model you can host yourself, we prepare the data, train and measure the result against the model you started with.",
    demo: "tuning",
    pipeline: ["Collect examples", "Clean and check", "Fine-tune", "Compare", "Deploy"],
    capabilities: [
      { title: "LoRA and QLoRA tuning", description: "Efficient training on open models, sized to your budget." },
      { title: "Text classification", description: "Sort messages, reviews or articles into your own categories." },
      { title: "Urdu, Roman Urdu and English", description: "Text handling designed for the way people here actually write." },
      { title: "Dataset preparation", description: "Cleaning, validation and leak checks before any training." },
      { title: "Before and after tests", description: "You see the base model and the tuned model side by side." },
      { title: "Private hosting options", description: "Run the finished model on infrastructure you control." },
    ],
    fit: ["Prompts give a different format each time", "Off-the-shelf models miss your language", "You want a model you can host"],
  },
  {
    slug: "ai-safety-operations",
    title: "AI guardrails and testing",
    group: "ai",
    tagline: "Already running AI? Make it safe to rely on.",
    summary: "Privacy filters, quality tests and cost control for AI features you already have in production.",
    detail:
      "A demo can look right while leaking data or quietly getting worse. We add the layer that catches it: personal details removed before they reach a model, answers scored on every change, and spending kept visible.",
    demo: "guard",
    pipeline: ["Message in", "Remove personal data", "Model", "Check the output", "Release"],
    capabilities: [
      { title: "Personal data redaction", description: "Emails, phone numbers and other identifiers removed on the way in and out." },
      { title: "RAG evaluation", description: "Faithfulness, citation and refusal scores, with confidence ranges, on every release." },
      { title: "LLM gateway", description: "One entry point with rate limits, per-team usage and a backup provider." },
      { title: "Semantic caching", description: "Repeated questions reuse a safe answer, which cuts cost and waiting." },
      { title: "Injection defence", description: "Instructions hidden in documents or messages are treated as text, not orders." },
      { title: "AI audit", description: "A written review of your current AI feature with fixes in priority order." },
    ],
    fit: ["Nobody can say if last week's change helped", "Customer data reaches a third-party model", "Your AI bill is a surprise"],
  },
  {
    slug: "website-development",
    title: "Websites",
    group: "build",
    tagline: "Custom-coded, fast and yours to keep.",
    summary: "Hand-coded websites and online stores with considered motion, quick loading and code you own.",
    detail:
      "We design and code websites from scratch, so the result fits your business instead of a theme. You get deliberate layout and motion, fast pages and a codebase that belongs to you.",
    demo: "web",
    pipeline: ["Goals and content", "Design", "Build", "Test on devices", "Launch"],
    capabilities: [
      { title: "Business and landing pages", description: "Pages shaped around what your visitors need to decide." },
      { title: "Motion and interaction", description: "Animation that explains your product and respects reduced-motion settings." },
      { title: "Online stores", description: "Catalogues, checkout and order flows that are easy to run." },
      { title: "Web apps and portals", description: "Dashboards, customer accounts and subscription products." },
      { title: "Redesign and speed", description: "Faster loading, better accessibility and cleaner search visibility." },
      { title: "Editing and care", description: "Content you can update yourself, with support when you want it." },
    ],
    fit: ["Your site looks like everyone else's", "Pages load slowly on phones", "You can't change it without a developer"],
  },
  {
    slug: "app-development",
    title: "Mobile and web apps",
    group: "build",
    tagline: "The screens, the backend and everything between.",
    summary: "Mobile, web and cross-platform apps with custom interfaces, solid backends and AI where it helps.",
    detail:
      "We build the whole application: the screens people use, the services behind them and the integrations that connect them to your business. Start with a focused first version and grow from real use.",
    demo: "app",
    pipeline: ["Map the journey", "Prototype", "Build", "Release", "Improve"],
    capabilities: [
      { title: "iOS and Android", description: "One Flutter codebase with a consistent feel on both platforms." },
      { title: "Backend and APIs", description: "Accounts, data, payments and integrations built to be maintained." },
      { title: "Live tracking and maps", description: "Real-time location and status for delivery, transport and field teams." },
      { title: "First versions", description: "A focused release you can put in front of real users." },
      { title: "AI inside the app", description: "Assistants, triage and document reading built into the product." },
      { title: "Admin dashboards", description: "The control panel your team needs behind the app." },
    ],
    fit: ["You have an idea and need a first version", "Your team works from the road", "A spreadsheet has become your product"],
  },
] as const satisfies readonly Service[]

export type ServiceSlug = (typeof services)[number]["slug"]

export function getService(slug: string): (Service & { slug: ServiceSlug }) | undefined {
  return services.find((service) => service.slug === slug)
}
