import type { DemoKey } from "@/content/services"
import { AppDemo } from "./AppDemo"
import { AutomationDemo } from "./AutomationDemo"
import { ChatDemo } from "./ChatDemo"
import { DataDemo } from "./DataDemo"
import { DocumentsDemo } from "./DocumentsDemo"
import { ForecastDemo } from "./ForecastDemo"
import { GuardDemo } from "./GuardDemo"
import { KnowledgeDemo } from "./KnowledgeDemo"
import { SupportDemo } from "./SupportDemo"
import { TuningDemo } from "./TuningDemo"
import { VoiceDemo } from "./VoiceDemo"
import { WebDemo } from "./WebDemo"

const DEMOS = {
  knowledge: KnowledgeDemo,
  support: SupportDemo,
  voice: VoiceDemo,
  documents: DocumentsDemo,
  data: DataDemo,
  automation: AutomationDemo,
  chat: ChatDemo,
  forecast: ForecastDemo,
  tuning: TuningDemo,
  guard: GuardDemo,
  web: WebDemo,
  app: AppDemo,
} satisfies Record<DemoKey, () => React.ReactNode>

export function Demo({ name }: { name: DemoKey }) {
  const Component = DEMOS[name]
  return <Component />
}
