'use client'

import { createContext, type ReactNode } from 'react'

interface PanelInquiryUpdateProviderProps {
  allowed: boolean
  children: ReactNode
}

export const PanelInquiryUpdateContext = createContext(false)

export default function PanelInquiryUpdateProvider({ allowed, children }: PanelInquiryUpdateProviderProps) {
  return <PanelInquiryUpdateContext.Provider value={allowed}>{children}</PanelInquiryUpdateContext.Provider>
}
