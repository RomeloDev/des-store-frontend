interface PanelOrderStatusProps {
  status: string
}

export default function PanelOrderStatus({ status }: PanelOrderStatusProps) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${status === 'pending' ? 'bg-[#FFD700]/15 text-[#725600]' : 'bg-slate-100 text-slate-600'}`}>
      {status.replaceAll('_', ' ')}
    </span>
  )
}
