import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type SummaryCardProps = {
  label: string
  value: number
  description: string
  to: string
  icon: ReactNode
}

function SummaryCard({ label, value, description, to, icon }: SummaryCardProps) {
  return (
    <Link className="summary-card" to={to}>
      <span className="summary-card-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="summary-card-value">{value}</span>
      <span className="summary-card-label">{label}</span>
      <span className="summary-card-description">{description}</span>
    </Link>
  )
}

export default SummaryCard
