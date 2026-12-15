export const panelSections = [
  { id: 'orders', path: 'orders', label: 'Orders', description: 'Review customer orders and track fulfillment.', permission: 'orders.view' },
  { id: 'inventory', path: 'inventory', label: 'Inventory', description: 'Manage products and stock across branches.', permission: 'inventory.manage' },
  { id: 'inquiries', path: 'inquiries', label: 'Inquiries', description: 'Review shopper inquiries about motorcycles and Bajaj models.', permission: 'inquiries.view' },
  { id: 'slides', path: 'cms/slides', label: 'Homepage Slides', description: 'Manage the promotions shown on the storefront.', permission: 'cms.slides.view' },
  { id: 'users', path: 'admin/users', label: 'Users', description: 'Manage team accounts and assign roles.', permission: 'users.manage' },
] as const

export type PanelSection = (typeof panelSections)[number]

export function visiblePanelSections(permissions: readonly string[]) {
  return panelSections.filter((section) => permissions.includes(section.permission))
}
