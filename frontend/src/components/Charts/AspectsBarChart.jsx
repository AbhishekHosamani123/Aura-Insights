import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useData } from '../../contexts/DataContext'

function AspectsBarChart({ topN = 10 }) {
  const { aspects, setSelectedAspect } = useData()

  // Convert aspects object to array and sort by count
  const aspectsArray = Object.values(aspects)
    .sort((a, b) => b.count - a.count)
    .slice(0, topN)
    .map(aspect => ({
      name: aspect.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      count: aspect.count,
      positive: aspect.positive,
      negative: aspect.negative,
      neutral: aspect.neutral,
    }))

  const handleBarClick = (data) => {
    if (data && data.activePayload) {
      const aspectName = data.activePayload[0].payload.name.toLowerCase().replace(/\s+/g, '_')
      setSelectedAspect(aspectName)
    }
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Top {topN} Aspects by Frequency
      </h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={aspectsArray}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          onClick={handleBarClick}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="name"
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fill: '#6b7280', fontSize: 12 }}
          />
          <YAxis tick={{ fill: '#6b7280' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar dataKey="positive" stackId="a" fill="#10b981" name="Positive" />
          <Bar dataKey="neutral" stackId="a" fill="#6b7280" name="Neutral" />
          <Bar dataKey="negative" stackId="a" fill="#ef4444" name="Negative" />
        </BarChart>
      </ResponsiveContainer>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
        Click on a bar to filter reviews by that aspect
      </p>
    </div>
  )
}

export default AspectsBarChart

