'use client'

import { useContext } from 'react'
import { PanelRoleContext } from '@/features/panel/components/PanelRoleProvider'

export default function PanelRoleLabel() {
  const role = useContext(PanelRoleContext)
  const label = role.replaceAll('_', ' ').replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
  return label
}
