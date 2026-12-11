'use client'

import { Star } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useId, useState, type FormEvent } from 'react'
import { submitProductReview, type ReviewSubmissionError } from '@/features/storefront/reviews-client'

interface ProductReviewFormProps {
  productSlug: string
}

const fieldClass = 'mt-1 block w-full rounded-lg border border-[#c5d7ea] bg-white px-3 py-2 text-sm text-[#10254c]'

export default function ProductReviewForm({ productSlug }: ProductReviewFormProps) {
  const router = useRouter()
  const id = useId()
  const [selectedRating, setSelectedRating] = useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<ReviewSubmissionError | null>(null)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const values = new FormData(form)
    setIsSubmitting(true)
    setError(null)
    setSubmitted(false)

    const result = await submitProductReview(productSlug, {
      rating: Number(values.get('rating')),
      content: String(values.get('content') ?? '').trim(),
      reviewer_name: String(values.get('reviewer_name') ?? '').trim() || null,
      reviewer_email: String(values.get('reviewer_email') ?? '').trim() || null,
    })

    setIsSubmitting(false)
    if (result) {
      setError(result)
      return
    }

    form.reset()
    setSelectedRating(null)
    setSubmitted(true)
    router.refresh()
  }

  const ratingError = error?.errors?.rating?.[0]
  const contentError = error?.errors?.content?.[0]
  const nameError = error?.errors?.reviewer_name?.[0]
  const emailError = error?.errors?.reviewer_email?.[0]

  return (
    <form onSubmit={handleSubmit} aria-labelledby={`${id}-title`} aria-busy={isSubmitting} className="mt-8 border-t border-[#d9e6f2] pt-6">
      <h3 id={`${id}-title`} className="text-lg font-bold text-[#10254c]">Write a review</h3>
      <fieldset disabled={isSubmitting} className="mt-4 grid max-w-xl gap-4">
        <div className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
          <fieldset>
            <legend className="text-sm font-semibold">Rating</legend>
            <div className="mt-1 flex">
              {[1, 2, 3, 4, 5].map((rating) => (
                <label key={rating} className="relative">
                  <input
                    type="radio"
                    name="rating"
                    value={rating}
                    checked={selectedRating === rating}
                    onChange={() => setSelectedRating(rating)}
                    required
                    aria-describedby={ratingError ? `${id}-rating-error` : undefined}
                    className="peer sr-only"
                  />
                  <span className="sr-only">{rating} out of 5 stars</span>
                  <span className="grid size-10 cursor-pointer place-items-center rounded-md text-amber-700 hover:bg-amber-50 peer-focus-visible:outline-2 peer-focus-visible:outline-[#1429a6] peer-disabled:cursor-not-allowed peer-disabled:opacity-60">
                    <Star aria-hidden="true" className={rating <= (selectedRating ?? 0) ? 'size-6 fill-current' : 'size-6'} />
                  </span>
                </label>
              ))}
            </div>
            {ratingError && <p id={`${id}-rating-error`} className="mt-1 text-sm text-red-700">{ratingError}</p>}
          </fieldset>
          <div>
            <label htmlFor={`${id}-name`} className="text-sm font-semibold">Name <span className="font-normal text-slate-600">(optional)</span></label>
            <input id={`${id}-name`} name="reviewer_name" autoComplete="name" maxLength={255} className={fieldClass} aria-invalid={!!nameError} aria-describedby={nameError ? `${id}-name-error` : undefined} />
            {nameError && <p id={`${id}-name-error`} className="mt-1 text-sm text-red-700">{nameError}</p>}
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="text-sm font-semibold">
            Email <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <input
            id={`${id}-email`}
            type="email"
            name="reviewer_email"
            autoComplete="email"
            maxLength={255}
            className={fieldClass}
            aria-invalid={!!emailError}
            aria-describedby={`${id}-email-help${emailError ? ` ${id}-email-error` : ''}`}
          />
          <p id={`${id}-email-help`} className="mt-1 text-xs text-slate-600">
            Your email is hidden from other shoppers.
          </p>
          {emailError && <p id={`${id}-email-error`} className="mt-1 text-sm text-red-700">{emailError}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-content`} className="text-sm font-semibold">Comment</label>
          <textarea id={`${id}-content`} name="content" rows={4} minLength={10} maxLength={2000} required className={fieldClass} aria-invalid={!!contentError} aria-describedby={`${id}-content-help${contentError ? ` ${id}-content-error` : ''}`} />
          <p id={`${id}-content-help`} className="mt-1 text-xs text-slate-600">10 to 2,000 characters.</p>
          {contentError && <p id={`${id}-content-error`} className="mt-1 text-sm text-red-700">{contentError}</p>}
        </div>
        <button type="submit" className="w-fit rounded-lg bg-[#1429a6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#102178] disabled:opacity-60">
          {isSubmitting ? 'Submitting…' : 'Submit review'}
        </button>
      </fieldset>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error.message}</p>}
      {submitted && <p role="status" className="mt-3 text-sm text-emerald-700">Thanks. Your review was submitted.</p>}
    </form>
  )
}
