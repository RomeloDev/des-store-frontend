interface ReviewInput {
  rating: number
  content: string
  reviewer_name: string | null
  reviewer_email: string | null
}

export interface ReviewSubmissionError {
  message: string
  errors?: Partial<Record<keyof ReviewInput, string[]>>
}

export async function submitProductReview(
  slug: string,
  input: ReviewInput,
): Promise<ReviewSubmissionError | null> {
  try {
    const response = await fetch(`/api/storefront/products/${encodeURIComponent(slug)}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })

    if (response.status === 201) return null
    return await response.json()
  } catch {
    return { message: 'Could not submit the review. Please try again.' }
  }
}
