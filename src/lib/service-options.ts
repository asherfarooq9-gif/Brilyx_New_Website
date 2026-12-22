import { services } from "@/content/services"

export const SERVICE_OPTIONS = [
  ...services.map((service) => ({ value: service.slug, label: service.title })),
  { value: "not-sure" as const, label: "Not sure yet" },
]

export function serviceLabel(value: (typeof SERVICE_OPTIONS)[number]["value"]): string {
  return SERVICE_OPTIONS.find((option) => option.value === value)?.label ?? value
}
