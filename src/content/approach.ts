export const approach = [
  { title: "Find the job", body: "We look at how the work happens today and pick one task worth fixing. You get a written scope, a timeline and a price before anything is built." },
  { title: "Prove it small", body: "A working version on a sample of your own content. You test it with real questions and we agree what \"good\" means in numbers." },
  { title: "Build it properly", body: "Design, code, permissions, tests and the connections to your tools, with a regular check-in so you always know where it stands." },
  { title: "Hand it over", body: "We launch, train your team and give you the documented code. Stay with us for improvements, or take it from there." },
] as const

export const principles = [
  { title: "You own the code", body: "Readable, documented and handed over. No lock-in to us or to a builder." },
  { title: "People approve what matters", body: "Payments, refunds and anything hard to undo wait for a person to say yes." },
  { title: "\"I don't know\" is an answer", body: "We would rather an agent stop and ask than sound confident and be wrong." },
  { title: "Tested, then trusted", body: "Quality is scored against examples from your business, on every change." },
  { title: "Design is part of the engineering", body: "Type, spacing, motion and speed get the same care as the code behind them." },
] as const

export const faqs = [
  { q: "What is a RAG agent, in plain words?", a: "RAG stands for retrieval-augmented generation. The agent first looks up the relevant passages in your documents, then writes an answer using only those passages. That is why it can show you the source." },
  { q: "What happens when the AI is wrong?", a: "We design for it. Answers carry sources, low-confidence cases go to a person, and sensitive actions need approval. Before launch we also test the agent on questions from your business, so you know where it is weak." },
  { q: "Where does our data go?", a: "That is your decision, and we settle it in the first stage. Options range from a hosted model provider to models running on servers you control. We can also remove personal details before any text reaches a model." },
  { q: "Do we need clean data to start?", a: "No. Most companies start with a folder of PDFs and a few spreadsheets. We check what you have during the first stage and tell you if something needs fixing." },
  { q: "Can it work with the tools we already use?", a: "Usually, yes. If a tool has an API, a database or even a reliable export, we can normally connect it. We confirm this before you commit." },
  { q: "Do you still build ordinary websites and apps?", a: "Yes. Websites, online stores and mobile apps are half of what we do, with or without AI inside." },
] as const
