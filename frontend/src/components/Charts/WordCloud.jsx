import { useMemo } from 'react'

function WordCloud({ reviews, maxWords = 30 }) {
  // Extract and count keywords
  const wordCounts = useMemo(() => {
    const counts = {}
    reviews.forEach(review => {
      const keywords = review.keywords || []
      keywords.forEach(keyword => {
        const word = keyword.toLowerCase()
        counts[word] = (counts[word] || 0) + 1
      })
    })
    return counts
  }, [reviews])

  // Get top words
  const topWords = useMemo(() => {
    return Object.entries(wordCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxWords)
      .map(([word, count]) => ({ word, count }))
  }, [wordCounts, maxWords])

  // Calculate size range
  const maxCount = topWords[0]?.count || 1
  const minSize = 12
  const maxSize = 48

  const getSize = (count) => {
    return minSize + ((count / maxCount) * (maxSize - minSize))
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Frequent Keywords
      </h3>
      <div className="flex flex-wrap gap-3 justify-center items-center min-h-[200px] p-4">
        {topWords.length > 0 ? (
          topWords.map(({ word, count }) => (
            <span
              key={word}
              className="inline-block px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 font-medium transition-transform hover:scale-110"
              style={{ fontSize: `${getSize(count)}px` }}
              title={`Mentioned ${count} time${count !== 1 ? 's' : ''}`}
            >
              {word}
            </span>
          ))
        ) : (
          <p className="text-gray-500 dark:text-gray-400">No keywords found</p>
        )}
      </div>
    </div>
  )
}

export default WordCloud

