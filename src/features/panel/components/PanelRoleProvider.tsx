'use client'

import { createContext, type ReactNode } from 'react'

interface PanelRoleProviderProps {
  role: string
  children: ReactNode
}

export const PanelRoleContext = createContext('')

export default function PanelRoleProvider({ role, children }: PanelRoleProviderProps) {
  return <PanelRoleContext.Provider value={role}>{children}</PanelRoleContext.Provider>
}
