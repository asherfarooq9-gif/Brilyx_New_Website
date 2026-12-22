import type { ServiceSlug } from "./services"

type Block = { text: string } | { list: readonly string[] } | { table: { head: readonly string[]; rows: readonly (readonly string[])[] } }

export type Guide = {
  slug: string
  title: string
  /** Page title without the brand. */
  seoTitle: string
  description: string
  /** The short answer, shown first. */
  answer: string
  sections: readonly { heading: string; blocks: readonly Block[] }[]
  sources?: readonly { label: string; href: string }[]
  services: readonly ServiceSlug[]
  updated: string
}

export const guides: readonly Guide[] = [
  {
    slug: "ai-agent-vs-chatbot-vs-automation",
    title: "AI agent, chatbot or automation: which do you need?",
    seoTitle: "AI Agent vs Chatbot vs Automation",
    description: "The difference between an AI agent, a chatbot and plain automation, with examples and a simple way to pick the right one for your business.",
    answer: "Use plain automation when the steps never change. Use a chatbot when people need answers. Use an AI agent when a task needs reading, a decision and then an action in another system.",
    sections: [
      {
        heading: "The difference in one table",
        blocks: [
          {
            table: {
              head: ["", "Automation", "Chatbot", "AI agent"],
              rows: [
                ["What it does", "Follows fixed steps", "Answers questions", "Works towards a goal using tools"],
                ["Example", "Send a reminder a day before each booking", "Tell a customer your opening hours", "Read a refund request, check the order and draft the refund"],
                ["Handles surprises", "No", "Partly", "Yes, within limits you set"],
                ["Main risk", "Breaks when a form or tool changes", "Gives a wrong answer", "Takes a wrong action"],
                ["Cost to run", "Lowest", "Medium", "Highest"],
              ],
            },
          },
        ],
      },
      {
        heading: "Start with the least clever option",
        blocks: [
          { text: "Many jobs sold as AI agents are really three fixed steps. If you can write the rule on one line, a normal automation will be cheaper, faster and easier to trust." },
          { text: "Add AI only at the step that needs it. A lead form can be saved, assigned and followed up with ordinary code, while a model reads the free-text message and suggests a category." },
        ],
      },
      {
        heading: "Signs that you do need an agent",
        blocks: [
          { list: ["The input is messy: emails, calls, scans or long documents.", "The next step depends on what the input says.", "Someone has to look things up in two or more systems.", "The work is worth checking, but not worth doing by hand every time."] },
        ],
      },
      {
        heading: "Decide what it may do alone",
        blocks: [
          { text: "Before building, sort every action into three groups: do it, ask first, never do it. Reading an order is usually fine. Sending money should wait for a person. Deleting records should not be possible at all." },
          { text: "This list matters more than the choice of model. It decides how much damage a wrong answer can cause." },
        ],
      },
    ],
    services: ["ai-automation", "chatbot-integration", "ai-support-agents"],
    updated: "2026-12-22",
  },
  {
    slug: "what-is-rag",
    title: "What is RAG? A plain guide for business owners",
    seoTitle: "What Is RAG? A Plain Guide for Business",
    description: "RAG lets an AI answer from your own documents and show its source. How it works, where it fails, and how it compares with fine-tuning.",
    answer: "RAG means retrieval-augmented generation. The system first finds the relevant passages in your documents, then asks a language model to answer using only those passages. That is how it can show you the page.",
    sections: [
      {
        heading: "How it works, step by step",
        blocks: [
          { list: ["Your files are split into short passages and indexed.", "A question comes in, and the system finds the passages that match it.", "The model writes an answer from those passages.", "The answer is shown with links to the source, or the system says it couldn't find one."] },
          { text: "The model doesn't memorise your files. When a policy changes, you update the document and the next answer changes too." },
        ],
      },
      {
        heading: "RAG or fine-tuning?",
        blocks: [
          {
            table: {
              head: ["", "RAG", "Fine-tuning"],
              rows: [
                ["Best for", "Facts from your documents", "A fixed style, format or skill"],
                ["When information changes", "Update the file", "Train again"],
                ["Can show its source", "Yes", "No"],
                ["Needs", "Your documents", "Clean example pairs"],
              ],
            },
          },
          { text: "They can be combined. If you're unsure, start with RAG, because you can check its answers against the source." },
        ],
      },
      {
        heading: "Where RAG projects go wrong",
        blocks: [
          { list: ["Old and new versions of the same policy are both in the index.", "Tables and scanned pages were never read properly.", "Search looks only for meaning and misses exact product codes.", "Nobody wrote down test questions, so nobody knows if it got better."] },
          { text: "All four can be fixed, and none of them is about the model. Most of the work in a good RAG system is in the documents and the testing." },
        ],
      },
      {
        heading: "How to test one before you pay for it",
        blocks: [
          { text: "Write 30 real questions. Include ten with a clear answer, ten that need two documents and ten that your documents don't answer. A good system gets the first group right, is honest about the third, and shows the page every time." },
        ],
      },
    ],
    services: ["rag-knowledge-agents", "custom-ai-models", "ai-safety-operations"],
    updated: "2026-12-22",
  },
  {
    slug: "how-to-choose-an-ai-agent-development-company",
    title: "How to choose an AI agent development company",
    seoTitle: "How to Choose an AI Agent Development Company",
    description: "Ten questions to ask an AI agent development company before you sign, the answers you want to hear, and the warning signs to walk away from.",
    answer: "Pick the company that will show you a small working version on your own data, explain how it will be tested, and hand over the code. Be careful with anyone who promises accuracy before seeing your documents.",
    sections: [
      {
        heading: "Questions to ask before you sign",
        blocks: [
          { list: ["Can we see something similar that you built, and use it ourselves?", "Will you build a small version on our data first?", "How will we measure whether it works?", "What happens when the AI isn't sure?", "Which actions need a person's approval?", "Where will our data be stored, and which companies can see it?", "Who owns the code, the prompts and the test set?", "What will it cost to run each month at our volume?", "Who fixes it when a connected tool changes?", "Could a simpler automation do this instead?"] },
          { text: "The last question is the most useful one. An honest company will sometimes answer yes." },
        ],
      },
      {
        heading: "Warning signs",
        blocks: [
          { list: ["A promised accuracy figure before anyone has looked at your data.", "A demo that only works with their questions.", "No mention of testing, logging or permissions.", "A monthly fee with no way to take your system elsewhere."] },
        ],
      },
      {
        heading: "What a sensible project looks like",
        blocks: [
          { text: "It starts with one job, not a company-wide plan. You agree what good means in numbers, see a small version early, and only then pay for the full build. After launch, someone reads the logs and improves the weak spots." },
          { text: "We work this way ourselves, and our reference builds are public so you can read the code before you talk to us. The same questions are worth asking whoever you choose." },
        ],
      },
    ],
    services: ["ai-support-agents", "rag-knowledge-agents", "ai-automation"],
    updated: "2026-12-22",
  },
  {
    slug: "whatsapp-chatbot-for-business",
    title: "WhatsApp chatbot for business: how it works and what it costs to run",
    seoTitle: "WhatsApp Chatbot for Business: A Guide",
    description: "How a WhatsApp chatbot works in 2026: the official platform, the 24-hour window, Meta's message fees, the AI chatbot rule and what to automate first.",
    answer: "A business chatbot runs on the official WhatsApp Business Platform, not on the phone app. It can answer questions, take bookings and collect details. Since October 2026, Meta charges for most replies as well as for template messages, so plan short conversations.",
    sections: [
      {
        heading: "The 24-hour window",
        blocks: [
          { text: "When a customer writes to you, a 24-hour window opens, and each new message from them restarts it. Inside the window your bot can reply freely. Outside it, you can only send templates that Meta has approved." },
        ],
      },
      {
        heading: "What Meta charges for",
        blocks: [
          { list: ["Marketing, utility and login-code templates are charged per message.", "Since 1 October 2026, normal replies inside the 24-hour window are charged too. They used to be free.", "Rates depend on the country of the person receiving the message.", "Some messages stay free, such as a monthly allowance of replies. Check Meta's pricing page for the current numbers."] },
          { text: "This rewards a bot that solves the problem in three messages over one that sends ten short ones. Your provider and your chatbot developer may charge separately." },
        ],
      },
      {
        heading: "Are AI chatbots allowed?",
        blocks: [
          { text: "Yes, for your own business. Since January 2026 the rules bar general-purpose assistants, meaning products like ChatGPT offered inside WhatsApp. AI that helps your customers with support, orders or bookings is still allowed." },
        ],
      },
      {
        heading: "What to automate first",
        blocks: [
          { list: ["Opening hours, location, prices and delivery areas.", "Order status.", "Booking, moving and cancelling appointments.", "Collecting the details your team needs before a call."] },
          { text: "Leave complaints and payment disputes to people. Always give customers a clear way to reach a person." },
          { text: "In Pakistan, test with real messages. Many customers mix English, Urdu and Roman Urdu in one sentence, and a bot tested only in English will miss them." },
        ],
      },
    ],
    sources: [
      { label: "Meta: WhatsApp Business Platform pricing", href: "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing" },
      { label: "Meta: pricing for non-template messages", href: "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/non-template-messages/" },
      { label: "TechCrunch: WhatsApp bars general-purpose chatbots", href: "https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform/" },
    ],
    services: ["chatbot-integration", "ai-support-agents", "ai-automation"],
    updated: "2026-12-22",
  },
]

export const getGuide = (slug: string) => guides.find((guide) => guide.slug === slug)
export const guidesFor = (service: string) => guides.filter((guide) => (guide.services as readonly string[]).includes(service))
