import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

function MetricsCard({ title, value, subtitle, trend, onClick, icon: Icon }) {
  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-green-500" />
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-red-500" />
    return <Minus className="w-4 h-4 text-gray-400" />
  }

  return (
    <div
      onClick={onClick}
      className={`
        card cursor-pointer transition-all duration-200
        hover:scale-105 hover:shadow-xl
        ${onClick ? 'hover:border-primary-500 border-2 border-transparent' : ''}
      `}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
      } : undefined}
      aria-label={onClick ? `Click to filter by ${title}` : undefined}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {Icon && <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
          {subtitle && (
            <div className="flex items-center gap-1 mt-2">
              {getTrendIcon()}
              <p className="text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MetricsCard

