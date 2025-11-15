import { createContext, useContext, useState, useCallback } from 'react'
import { extractAspects } from '../utils/aspectExtractor'

const DataContext = createContext()

export function DataProvider({ children }) {
  const [reviews, setReviews] = useState([])
  const [aspects, setAspects] = useState({})
  const [selectedAspect, setSelectedAspect] = useState(null)
  const [filters, setFilters] = useState({
    sentiment: null,
    productId: null,
    dateRange: null,
  })

  const processReviews = useCallback((rawReviews) => {
    const processed = rawReviews.map(review => {
      const extracted = extractAspects(review.review_text || '')
      return {
        ...review,
        aspects: extracted.aspects,
        sentiment: extracted.sentiment,
        keywords: extracted.keywords,
      }
    })

    // Aggregate aspects
    const aspectMap = {}
    processed.forEach(review => {
      review.aspects.forEach(aspect => {
        if (!aspectMap[aspect.name]) {
          aspectMap[aspect.name] = {
            name: aspect.name,
            count: 0,
            positive: 0,
            negative: 0,
            neutral: 0,
          }
        }
        aspectMap[aspect.name].count++
        aspectMap[aspect.name][aspect.sentiment]++
      })
    })

    setReviews(processed)
    setAspects(aspectMap)
  }, [])

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  const clearFilters = useCallback(() => {
    setFilters({
      sentiment: null,
      productId: null,
      dateRange: null,
    })
    setSelectedAspect(null)
  }, [])

  return (
    <DataContext.Provider
      value={{
        reviews,
        aspects,
        selectedAspect,
        filters,
        processReviews,
        setSelectedAspect,
        updateFilters,
        clearFilters,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within DataProvider')
  }
  return context
}

