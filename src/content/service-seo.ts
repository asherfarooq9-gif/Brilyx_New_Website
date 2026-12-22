import type { ServiceSlug } from "./services"

export type ServiceSeo = {
  /** What people search for. Shown as the first line of the page heading. */
  heading: string
  /** Page title without the brand. Keep it under 51 characters. */
  title: string
  /** Search result text. Keep it between 110 and 160 characters. */
  description: string
  faqs: readonly { q: string; a: string }[]
  related: readonly ServiceSlug[]
}

export const serviceSeo: Record<ServiceSlug, ServiceSeo> = {
  "rag-knowledge-agents": {
    heading: "RAG development services",
    title: "RAG Development Services for Your Documents",
    description: "Custom RAG development: a knowledge agent that answers from your company documents, cites the page and says when it doesn't know. Try the live demo.",
    faqs: [
      { q: "What do RAG development services include?", a: "Loading and cleaning your documents, building the search index, writing the answering step with citations, a screen or chat to use it in, and a test set made from your own questions. We also set up access rules, so people only get answers from files they are allowed to open." },
      { q: "Which file types can a RAG agent read?", a: "PDFs, Word files, spreadsheets, web pages, help-centre articles and text exports are all normal. Scanned pages need text recognition first, which we can add." },
      { q: "Can the documents stay on our own servers?", a: "Yes. The index and the model can both run on infrastructure you control. It costs more to run than a hosted model, so we compare both with you before deciding." },
    ],
    related: ["ai-support-agents", "data-analyst-agents", "ai-safety-operations"],
  },
  "ai-support-agents": {
    heading: "AI customer support agents",
    title: "AI Customer Support Agent Development",
    description: "AI customer service agents that sort tickets, gather order details, follow your refund policy and draft replies. A person approves anything sensitive.",
    faqs: [
      { q: "Will an AI support agent replace our team?", a: "It takes over the sorting, looking up and first drafts. People still handle judgement calls, upset customers and anything your policy says needs approval." },
      { q: "Which help desks can it work with?", a: "Any help desk with an API can normally be connected. If yours has no API, a shared inbox or a regular export is often enough to start." },
      { q: "How do you stop it promising a refund it shouldn't?", a: "Refund limits live in ordinary code, not in the AI's instructions. The agent can propose a refund, but the rule check and the human approval sit between the proposal and the payment." },
    ],
    related: ["chatbot-integration", "voice-ai-agents", "rag-knowledge-agents"],
  },
  "voice-ai-agents": {
    heading: "AI voice agent development",
    title: "AI Voice Agents & AI Receptionist Development",
    description: "An AI voice agent that answers calls, checks your calendar and books appointments. It handles interruptions and passes hard calls to a person.",
    faqs: [
      { q: "What is an AI receptionist?", a: "A voice agent that picks up the phone, answers common questions and books, moves or cancels appointments in your calendar. Calls it can't handle go to a person with a short summary." },
      { q: "Does it work after hours?", a: "Yes. You can use it only when nobody is available, only when lines are busy, or for every call. Most businesses should start with after-hours calls, where the risk is lowest." },
      { q: "Can callers interrupt it?", a: "Yes. It stops speaking when the caller starts, listens, and carries on from the new information. You can try this behaviour in the demo on this page." },
    ],
    related: ["ai-support-agents", "chatbot-integration", "ai-automation"],
  },
  "document-ai": {
    heading: "AI document and invoice processing",
    title: "AI Document & Invoice Processing Services",
    description: "AI document extraction for invoices, receipts and forms. Get checked, structured data with a source for each field, and a flag when totals don't add up.",
    faqs: [
      { q: "Can it read scanned and photographed invoices?", a: "Yes. Text recognition runs first, then extraction. Very poor scans are flagged for a person instead of being guessed at." },
      { q: "Does every supplier layout need a template?", a: "No. The model reads the document by meaning, so a new layout normally works without setup. We test it on a sample of your real suppliers before launch." },
      { q: "Where does the data go afterwards?", a: "Into a spreadsheet, database or accounting tool with an API. Nothing is posted until the checks pass or a person approves it." },
    ],
    related: ["ai-automation", "data-analyst-agents", "rag-knowledge-agents"],
  },
  "data-analyst-agents": {
    heading: "AI data analyst agents",
    title: "AI Data Analyst Agents (Text to SQL)",
    description: "Ask your database a question in plain English and get a table, a chart and the SQL behind it. Read-only, validated and built around your own definitions.",
    faqs: [
      { q: "Can the agent change or delete our data?", a: "No. It connects with a read-only account, and every query is checked before it runs. Queries that try to write, or that would scan too much, are refused." },
      { q: "How does it know what our terms mean?", a: "We write down your definitions first, such as what counts as an active customer or net revenue. The agent uses those definitions, so two teams asking the same question get the same number." },
      { q: "Which databases does it support?", a: "Common SQL databases and warehouses, including PostgreSQL, MySQL, SQL Server and BigQuery. Spreadsheets can be loaded into one of these." },
    ],
    related: ["forecasting-recommendations", "document-ai", "rag-knowledge-agents"],
  },
  "ai-automation": {
    heading: "AI workflow automation services",
    title: "AI Workflow Automation Services",
    description: "AI automation services for leads, bookings, invoices and reports. We connect the tools you already use and keep a person in charge of key steps.",
    faqs: [
      { q: "What does an AI automation agency do?", a: "It finds repetitive work, connects the tools involved and adds AI only where a step needs reading or writing. The rest is ordinary, predictable code. You should end up with a process you can see, test and switch off." },
      { q: "Which process should we automate first?", a: "One that happens often, follows clear rules and is annoying rather than dangerous when it goes wrong. Lead follow-up, appointment reminders and weekly reports are good first choices." },
      { q: "Do you use n8n, Zapier or custom code?", a: "Whichever fits. Visual tools suit simple flows that your team wants to edit. Custom code suits high volume, sensitive data or complex rules." },
    ],
    related: ["ai-support-agents", "document-ai", "chatbot-integration"],
  },
  "chatbot-integration": {
    heading: "AI chatbot development",
    title: "AI Chatbot Development: Website & WhatsApp",
    description: "AI chatbot development for websites and WhatsApp. Answer customers day and night, collect enquiry details and hand over to your team. English and Urdu.",
    faqs: [
      { q: "Can you build a WhatsApp chatbot for our business?", a: "Yes, on the official WhatsApp Business Platform. It can answer questions, take bookings and collect enquiry details. Meta charges its own message fees, which are separate from our work." },
      { q: "Does the chatbot understand Urdu and Roman Urdu?", a: "It can. Customers in Pakistan often mix English, Urdu and Roman Urdu in one message, so we test with real examples of all three." },
      { q: "What happens when the bot can't help?", a: "It says so, collects the customer's details and passes the conversation to your team with the history attached. The customer doesn't have to repeat anything." },
    ],
    related: ["ai-support-agents", "voice-ai-agents", "ai-automation"],
  },
  "forecasting-recommendations": {
    heading: "Demand forecasting and recommendations",
    title: "Demand Forecasting & Recommendation Engines",
    description: "Demand and sales forecasting plus product recommendation engines, built on your own data and tested against simple methods before you rely on them.",
    faqs: [
      { q: "How much history do we need for a forecast?", a: "Two full years is a comfortable start if your sales are seasonal, because the model needs to see each season more than once. With less, we can still build a simpler forecast and tell you how uncertain it is." },
      { q: "How do we know the forecast is any good?", a: "We hide recent months, forecast them and compare with what really happened. If a complex model can't beat a simple rule such as last year's figure, we recommend the simple rule." },
      { q: "Do recommendations work for a small shop?", a: "Often, yes. With little visitor data we lean on how products relate to each other, then add behaviour as it builds up." },
    ],
    related: ["data-analyst-agents", "custom-ai-models", "website-development"],
  },
  "custom-ai-models": {
    heading: "Custom AI model development",
    title: "Custom AI Models & LLM Fine-Tuning Services",
    description: "Custom AI model development and LLM fine-tuning for your format, vocabulary and language, including Urdu and Roman Urdu. Compared before and after.",
    faqs: [
      { q: "Do we need fine-tuning or RAG?", a: "Use RAG when the model needs facts that change, such as prices or policies. Use fine-tuning when it needs a consistent style, format or skill. Many projects need only good prompts, and we check that first because it is cheaper." },
      { q: "How many examples does fine-tuning need?", a: "It depends on the task. A few hundred clean, consistent examples can be enough for a narrow format. Quality matters more than quantity, so we review the examples with you before training." },
      { q: "Do we own the model?", a: "You own your training data and the trained adapter. The base model keeps its own licence, and we explain what that allows before you choose one." },
    ],
    related: ["ai-safety-operations", "rag-knowledge-agents", "forecasting-recommendations"],
  },
  "ai-safety-operations": {
    heading: "AI guardrails and LLM evaluation",
    title: "AI Guardrails & LLM Evaluation Services",
    description: "AI guardrails, LLM evaluation and cost control for AI you already run. Remove personal data, test every change and catch wrong answers early.",
    faqs: [
      { q: "What are AI guardrails?", a: "Checks around a model that decide what may go in and what may come out. Typical ones remove personal details, block off-topic requests, verify that answers have a source and stop risky actions." },
      { q: "Can you test an AI system someone else built?", a: "Yes. We build a question set from your real use, score the current system and show where it fails. You get the tests as well as the results." },
      { q: "How do you reduce AI running costs?", a: "By reusing answers to repeated questions, sending easy requests to smaller models, and trimming what is sent each time. We measure quality alongside cost, so savings don't quietly make answers worse." },
    ],
    related: ["rag-knowledge-agents", "custom-ai-models", "ai-support-agents"],
  },
  "website-development": {
    heading: "Custom website development",
    title: "Custom Website Development Services",
    description: "Custom website development in Next.js for companies in Pakistan and abroad. Fast on phones, built for search and yours to keep. See our work.",
    faqs: [
      { q: "What decides the price of a website?", a: "The number of different page designs, whether you sell online, how much content needs writing, and what it must connect to. We give you a written scope and price before building anything." },
      { q: "Is SEO included?", a: "The technical part is: fast pages, clean structure, titles, descriptions, sitemap and structured data. Ranking also depends on content, reviews and links from other sites, which take ongoing work." },
      { q: "Can we update the site ourselves?", a: "Yes. If you expect to edit often, we add a content editor. If you rarely change anything, a simpler site without one is faster and cheaper to run." },
    ],
    related: ["app-development", "chatbot-integration", "ai-automation"],
  },
  "app-development": {
    heading: "Mobile app development",
    title: "Mobile App Development Services",
    description: "Mobile app development with Flutter, plus web apps and backends. From first version to store release, with AI features where they help. See SmartRide.",
    faqs: [
      { q: "Do you build for both iPhone and Android?", a: "Yes. We usually use Flutter, which runs on both from one codebase. That saves time compared with building two separate apps." },
      { q: "Can you build only a first version?", a: "Yes, and we recommend it. A small version with one complete task teaches you more than a long feature list." },
      { q: "Do you handle the backend and the app stores?", a: "Yes. That covers accounts, data, notifications, an admin screen and the store submission. Your developer accounts stay in your name." },
    ],
    related: ["website-development", "ai-automation", "data-analyst-agents"],
  },
}
