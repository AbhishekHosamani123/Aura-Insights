import { useMemo } from 'react'
import { useData } from '../contexts/DataContext'
import MetricsCard from '../components/MetricsCard'
import SentimentDonutChart from '../components/Charts/SentimentDonutChart'
import AspectsBarChart from '../components/Charts/AspectsBarChart'
import SentimentTimeChart from '../components/Charts/SentimentTimeChart'
import WordCloud from '../components/Charts/WordCloud'
import { 
  FileText, 
  Package, 
  Tag, 
  TrendingUp, 
  TrendingDown,
  Upload
} from 'lucide-react'

function Dashboard() {
  const { reviews, aspects, updateFilters, clearFilters } = useData()

  const metrics = useMemo(() => {
    const totalReviews = reviews.length
    const uniqueProducts = new Set(reviews.map(r => r.product_id)).size
    const totalAspects = Object.keys(aspects).length

    const sentimentCounts = reviews.reduce(
      (acc, review) => {
        const sentiment = review.sentiment || 'neutral'
        acc[sentiment] = (acc[sentiment] || 0) + 1
        return acc
      },
      { positive: 0, negative: 0, neutral: 0 }
    )

    const positivePercent = totalReviews > 0 
      ? ((sentimentCounts.positive / totalReviews) * 100).toFixed(1)
      : 0
    const negativePercent = totalReviews > 0
      ? ((sentimentCounts.negative / totalReviews) * 100).toFixed(1)
      : 0

    return {
      totalReviews,
      uniqueProducts,
      totalAspects,
      positivePercent,
      negativePercent,
      sentimentCounts,
    }
  }, [reviews, aspects])

  const handleMetricClick = (filterType) => {
    if (filterType === 'positive') {
      updateFilters({ sentiment: 'positive' })
    } else if (filterType === 'negative') {
      updateFilters({ sentiment: 'negative' })
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 via-primary-700 to-cyan-600 p-8 md:p-12 text-white shadow-2xl shadow-primary-500/30">
        <div className="relative z-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 animate-slide-down">Aura Insights</h1>
          <p className="text-primary-100 text-lg md:text-xl max-w-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Analyze customer reviews and extract actionable insights with AI-powered sentiment analysis
          </p>
        </div>
        {/* Animated Background Elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 animate-pulse-slow"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/10 rounded-full -ml-36 -mb-36 animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 right-1/4 w-48 h-48 bg-cyan-400/20 rounded-full blur-2xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
        <MetricsCard
          title="Total Reviews"
          value={metrics.totalReviews}
          icon={FileText}
        />
        <MetricsCard
          title="Unique Products"
          value={metrics.uniqueProducts}
          icon={Package}
        />
        <MetricsCard
          title="Aspects Extracted"
          value={metrics.totalAspects}
          icon={Tag}
        />
        <MetricsCard
          title="Positive"
          value={`${metrics.positivePercent}%`}
          subtitle={`${metrics.sentimentCounts.positive} reviews`}
          trend="up"
          icon={TrendingUp}
          onClick={() => handleMetricClick('positive')}
        />
        <MetricsCard
          title="Negative"
          value={`${metrics.negativePercent}%`}
          subtitle={`${metrics.sentimentCounts.negative} reviews`}
          trend="down"
          icon={TrendingDown}
          onClick={() => handleMetricClick('negative')}
        />
      </div>

      {/* Charts Grid */}
      {reviews.length > 0 ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SentimentDonutChart data={metrics.sentimentCounts} />
            <WordCloud reviews={reviews} />
          </div>
          <AspectsBarChart topN={10} />
          <SentimentTimeChart reviews={reviews} />
        </>
      ) : (
        <div className="card text-center py-16 animate-fade-in">
          <div className="max-w-md mx-auto">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary-100 to-cyan-100 dark:from-primary-900/30 dark:to-cyan-900/30 flex items-center justify-center">
              <FileText className="w-10 h-10 text-primary-600 dark:text-primary-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
              No Data Available
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
              Upload a file to get started with sentiment analysis
            </p>
            <a href="/upload" className="btn-primary inline-flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Upload Data
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard

