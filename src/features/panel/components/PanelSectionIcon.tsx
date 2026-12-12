import { Boxes, Images, ShoppingBag, Users } from 'lucide-react'
import type { PanelSection } from '@/features/panel/navigation'

const icons = { orders: ShoppingBag, inventory: Boxes, slides: Images, users: Users }

export default function PanelSectionIcon({ section, className = 'size-5' }: { section: PanelSection['id']; className?: string }) {
  const Icon = icons[section]
  return <Icon aria-hidden="true" className={className} />
}
