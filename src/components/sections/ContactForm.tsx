"use client"

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import type { ContactField } from "@/lib/contact-schema"
import { SERVICE_OPTIONS, serviceLabel } from "@/lib/service-options"
import { site } from "@/content/site"

type FieldErrors = Partial<Record<ContactField, string>>

const FIELD_ORDER: ContactField[] = ["name", "email", "service", "message"]

/** Moves keyboard and screen-reader focus to the first field that failed validation. */
function focusFirstError(form: HTMLFormElement, errors: FieldErrors) {
  const firstInvalid = FIELD_ORDER.find((field) => errors[field])
  const element = firstInvalid ? form.elements.namedItem(firstInvalid) : null
  if (element instanceof HTMLElement) element.focus()
}

export function ContactForm() {
  const [errors, setErrors] = useState<FieldErrors>({})
  const serviceRef = useRef<HTMLSelectElement>(null)

  // Service pages link here with ?service=<slug>. Read on the client so the page itself stays static.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("service")
    if (serviceRef.current && SERVICE_OPTIONS.some((option) => option.value === requested)) {
      serviceRef.current.value = requested ?? ""
    }
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form).entries())

    // The checking code is large, so it is fetched only when someone sends the form.
    const { contactSchema, toFieldErrors } = await import("@/lib/contact-schema")
    const parsed = contactSchema.safeParse(values)
    if (!parsed.success) {
      const fieldErrors = toFieldErrors(parsed.error)
      setErrors(fieldErrors)
      focusFirstError(form, fieldErrors)
      return
    }

    setErrors({})
    const message = [
      "New BRILYX website enquiry",
      "",
      `Name: ${parsed.data.name}`,
      `Email: ${parsed.data.email}`,
      `Service: ${serviceLabel(parsed.data.service)}`,
      "",
      "Project details:",
      parsed.data.message,
    ].join("\n")

    // This is a user-initiated click, so WhatsApp can open directly on phones
    // and desktops without requiring visitors to create an account on the site.
    window.location.assign(`${site.whatsapp.href}?text=${encodeURIComponent(message)}`)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      <div className="form-pair">
        <Field label="Name" name="name" error={errors.name}>
          <input id="name" name="name" type="text" autoComplete="name" required aria-required="true" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
        </Field>
        <Field label="Email" name="email" error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" required aria-required="true" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} placeholder="you@company.com" />
        </Field>
      </div>

      <Field label="What do you need?" name="service" error={errors.service}>
        <div className="select">
          <select ref={serviceRef} id="service" name="service" defaultValue="" required aria-required="true" aria-invalid={Boolean(errors.service)} aria-describedby={errors.service ? "service-error" : undefined}>
            <option value="" disabled>
              Select a service
            </option>
            {SERVICE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </Field>

      <Field label="What takes too long today, or what do you want to build?" name="message" error={errors.message}>
        <textarea id="message" name="message" rows={6} required aria-required="true" aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined} />
      </Field>

      {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
      <div aria-hidden className="trap">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        className="pill"
      >
        Continue to WhatsApp
      </button>
      <p className="form-note">We&rsquo;ll open WhatsApp with your completed enquiry. Tap Send there to deliver it to BRILYX.</p>
    </form>
  )
}

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} role="alert" className="form-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
