'use client'

import { MessageCircle } from 'lucide-react'
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import { submitInquiry } from '@/features/storefront/inquiries-client'

interface ProductInquiryFormProps {
  productName: string
  productSlug: string
}

type InquiryField = 'customer_name' | 'customer_email' | 'customer_phone'
type FieldErrors = Partial<Record<InquiryField, string>>

const fieldOrder: InquiryField[] = ['customer_name', 'customer_email', 'customer_phone']
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^\+?[0-9]{7,15}$/
const subscribeToHydration = () => () => {}
const fieldClass =
  'mt-1 block w-full rounded-lg border border-[#c5d7ea] bg-white px-3 py-2 text-sm text-[#10254c] outline-none focus:border-[#1429a6] focus:ring-2 focus:ring-[#1429a6]/20 aria-invalid:border-red-600'

export default function ProductInquiryForm({ productName, productSlug }: ProductInquiryFormProps) {
  const isHydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false)
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const formErrorRef = useRef<HTMLParagraphElement>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [contactError, setContactError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [focusRequest, setFocusRequest] = useState<{ field?: InquiryField; alert?: boolean } | null>(null)

  // Wait for the next render so a disabled fieldset is enabled before focusing.
  useEffect(() => {
    if (!focusRequest) return

    if (focusRequest.field) {
      const element = formRef.current?.elements.namedItem(focusRequest.field)
      if (element instanceof HTMLElement) element.focus()
    } else if (focusRequest.alert) {
      formErrorRef.current?.focus()
    }
  }, [focusRequest])

  function validate(name: string, email: string, phone: string) {
    const errors: FieldErrors = {}

    if (!name) {
      errors.customer_name = 'Enter your name.'
    } else if (name.length > 100) {
      errors.customer_name = 'Name must be 100 characters or fewer.'
    }

    if (email) {
      if (email.length > 100) {
        errors.customer_email = 'Email must be 100 characters or fewer.'
      } else if (!emailPattern.test(email)) {
        errors.customer_email = 'Enter a valid email address.'
      }
    }

    if (phone && !phonePattern.test(phone)) {
      errors.customer_phone = 'Use 7 to 15 digits, with an optional leading +.'
    }

    const contact = !email && !phone
      ? 'Enter an email address or a phone number so we can reach you.'
      : null

    return { errors, contact }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isHydrated || isSubmitting) return

    const form = event.currentTarget
    const values = new FormData(form)
    const name = String(values.get('customer_name') ?? '').trim()
    const email = String(values.get('customer_email') ?? '').trim()
    const phone = String(values.get('customer_phone') ?? '').trim()
    const message = String(values.get('customer_message') ?? '').trim()

    setSubmitted(false)
    setFormError(null)

    const { errors, contact } = validate(name, email, phone)
    setFieldErrors(errors)
    setContactError(contact)

    const firstInvalidField = fieldOrder.find((field) => errors[field])
    if (firstInvalidField) {
      setFocusRequest({ field: firstInvalidField })
      return
    }
    if (contact) {
      setFocusRequest({ field: 'customer_email' })
      return
    }

    setIsSubmitting(true)
    const result = await submitInquiry({
      product_slug: productSlug,
      customer_name: name,
      customer_email: email || null,
      customer_phone: phone || null,
      message: message || null,
    })
    setIsSubmitting(false)

    if (result) {
      const nextErrors: FieldErrors = {
        customer_name: result.errors?.customer_name?.[0],
        customer_email: result.errors?.customer_email?.[0],
        customer_phone: result.errors?.customer_phone?.[0],
      }
      setFieldErrors(nextErrors)
      setContactError(null)

      const invalidField = fieldOrder.find((field) => nextErrors[field])
      if (invalidField) {
        setFocusRequest({ field: invalidField })
      } else {
        setFormError(result.message)
        setFocusRequest({ alert: true })
      }
      return
    }

    form.reset()
    setFieldErrors({})
    setContactError(null)
    setSubmitted(true)
  }

  const nameError = fieldErrors.customer_name
  const emailError = fieldErrors.customer_email
  const phoneError = fieldErrors.customer_phone
  const contactDescribedBy = [
    `${id}-contact-help`,
    contactError ? `${id}-contact-error` : null,
  ].filter(Boolean).join(' ')

  return (
    <form
      ref={formRef}
      method="post"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={`${id}-title`}
      aria-busy={isSubmitting}
      className="rounded-xl border border-[#d9e6f2] bg-[#f8fbff] p-4"
    >
      <div className="flex items-start gap-2">
        <MessageCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#315c91]" />
        <div>
          <h3 id={`${id}-title`} className="text-base font-bold text-[#10254c]">
            Inquire about this model
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Send your details and we will get back to you about the {productName}.
          </p>
        </div>
      </div>

      <noscript>
        <p className="mt-3 text-sm text-slate-600">Enable JavaScript to send an inquiry.</p>
      </noscript>

      <fieldset disabled={!isHydrated || isSubmitting} className="mt-4 space-y-4">
        <div>
          <label htmlFor={`${id}-name`} className="text-sm font-semibold">
            Name
          </label>
          <input
            id={`${id}-name`}
            name="customer_name"
            autoComplete="name"
            maxLength={100}
            required
            className={fieldClass}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? `${id}-name-error` : undefined}
          />
          {nameError && (
            <p id={`${id}-name-error`} className="mt-1 text-sm text-red-700">
              {nameError}
            </p>
          )}
        </div>

        <div>
          <p id={`${id}-contact-help`} className="text-xs text-slate-600">
            Provide an email address, a phone number, or both.
          </p>
          {contactError && (
            <p id={`${id}-contact-error`} role="alert" className="mt-1 text-sm text-red-700">
              {contactError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-email`} className="text-sm font-semibold">
            Email <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <input
            id={`${id}-email`}
            type="email"
            name="customer_email"
            autoComplete="email"
            maxLength={100}
            className={fieldClass}
            aria-invalid={Boolean(emailError)}
            aria-describedby={`${contactDescribedBy}${emailError ? ` ${id}-email-error` : ''}`}
          />
          {emailError && (
            <p id={`${id}-email-error`} className="mt-1 text-sm text-red-700">
              {emailError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-phone`} className="text-sm font-semibold">
            Phone number <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <input
            id={`${id}-phone`}
            type="tel"
            name="customer_phone"
            autoComplete="tel"
            maxLength={16}
            className={fieldClass}
            aria-invalid={Boolean(phoneError)}
            aria-describedby={`${contactDescribedBy}${phoneError ? ` ${id}-phone-error` : ''}`}
          />
          {phoneError && (
            <p id={`${id}-phone-error`} className="mt-1 text-sm text-red-700">
              {phoneError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-message`} className="text-sm font-semibold">
            Message <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <textarea
            id={`${id}-message`}
            name="customer_message"
            rows={4}
            maxLength={500}
            className={fieldClass}
          />
        </div>

        <button
          type="submit"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#1429a6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#102178] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Sending inquiry…' : 'Send inquiry'}
        </button>
      </fieldset>

      {formError && (
        <p
          ref={formErrorRef}
          tabIndex={-1}
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 outline-none focus:outline-2 focus:outline-red-600"
        >
          {formError}
        </p>
      )}

      {submitted && (
        <p role="status" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Thanks. Your inquiry was sent and we will contact you soon.
        </p>
      )}
    </form>
  )
}
