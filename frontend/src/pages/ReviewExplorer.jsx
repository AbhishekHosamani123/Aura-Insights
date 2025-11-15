import { useState, useMemo } from 'react'
import { useData } from '../contexts/DataContext'
import { Search, Filter, X } from 'lucide-react'

function ReviewExplorer() {
  const { reviews, selectedAspect, filters, updateFilters, clearFilters } = useData()
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedTab, setSelectedTab] = useState('all')
  const itemsPerPage = 10

  // Get unique products for filter
  const uniqueProducts = useMemo(() => {
    return [...new Set(reviews.map(r => r.product_id))].sort()
  }, [reviews])

  // Filter reviews
  const filteredReviews = useMemo(() => {
    let filtered = [...reviews]

    // Filter by selected aspect
    if (selectedAspect) {
      filtered = filtered.filter(review =>
        review.aspects?.some(asp => asp.name === selectedAspect)
      )
    }

    // Filter by sentiment tab
    if (selectedTab !== 'all') {
      filtered = filtered.filter(review => review.sentiment === selectedTab)
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(review =>
        review.review_text?.toLowerCase().includes(query) ||
        review.product_id?.toLowerCase().includes(query)
      )
    }

    // Filter by product
    if (filters.productId) {
      filtered = filtered.filter(review => review.product_id === filters.productId)
    }

    // Filter by date range
    if (filters.dateRange) {
      const [start, end] = filters.dateRange
      filtered = filtered.filter(review => {
        const reviewDate = new Date(review.date)
        return reviewDate >= start && reviewDate <= end
      })
    }

    return filtered
  }, [reviews, selectedAspect, selectedTab, searchQuery, filters])

  // Pagination
  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage)
  const paginatedReviews = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredReviews.slice(start, start + itemsPerPage)
  }, [filteredReviews, currentPage])

  const getSentimentBadge = (sentiment) => {
    const styles = {
      positive: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
      negative: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200',
      neutral: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
    }
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${styles[sentiment] || styles.neutral}`}
      >
        {sentiment || 'neutral'}
      </span>
    )
  }

  const highlightText = (text, query) => {
    if (!query) return text
    const parts = text.split(new RegExp(`(${query})`, 'gi'))
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-yellow-200 dark:bg-yellow-800">
          {part}
        </mark>
      ) : (
        part
      )
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Review Explorer
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Browse and filter reviews by aspect, sentiment, product, and more
        </p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Filters</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reviews..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Product
            </label>
            <select
              value={filters.productId || ''}
              onChange={(e) => updateFilters({ productId: e.target.value || null })}
              className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Products</option>
              {uniqueProducts.map(productId => (
                <option key={productId} value={productId}>
                  {productId}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            {(selectedAspect || filters.productId || filters.dateRange) && (
              <button
                onClick={clearFilters}
                className="btn-secondary flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Clear Filters
              </button>
            )}
          </div>
        </div>
        {selectedAspect && (
          <div className="mt-4 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Filtering by aspect: <span className="font-semibold">{selectedAspect}</span>
            </p>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        {['all', 'positive', 'neutral', 'negative'].map(tab => (
          <button
            key={tab}
            onClick={() => {
              setSelectedTab(tab)
              setCurrentPage(1)
            }}
            className={`
              px-4 py-2 font-medium text-sm border-b-2 transition-colors
              ${
                selectedTab === tab
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }
            `}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)} (
            {tab === 'all'
              ? filteredReviews.length
              : filteredReviews.filter(r => r.sentiment === tab).length}
            )
          </button>
        ))}
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {paginatedReviews.length > 0 ? (
          paginatedReviews.map((review, idx) => (
            <div key={review.review_id || idx} className="card">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {review.product_id}
                    </span>
                    {getSentimentBadge(review.sentiment)}
                    {review.rating && (
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        ⭐ {review.rating}/5
                      </span>
                    )}
                    {review.date && (
                      <span className="text-sm text-gray-500 dark:text-gray-500">
                        {new Date(review.date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {highlightText(review.review_text || '', searchQuery)}
                  </p>
                </div>
              </div>
              {review.aspects && review.aspects.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {review.aspects.map((aspect, aspectIdx) => (
                    <span
                      key={aspectIdx}
                      className={`
                        px-2 py-1 rounded text-xs font-medium
                        ${
                          aspect.sentiment === 'positive'
                            ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                            : aspect.sentiment === 'negative'
                            ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                        }
                      `}
                    >
                      {aspect.name.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="card text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">
              No reviews found matching your filters.
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-gray-700 dark:text-gray-300">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default ReviewExplorer

