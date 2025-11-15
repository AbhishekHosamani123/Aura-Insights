/**
 * Mock aspect extraction utility
 * This uses simple keyword-based heuristics to extract aspects and sentiment.
 * In production, replace this with a call to your NLP backend API.
 */

// Common product aspects and their keywords
const ASPECT_KEYWORDS = {
  price: ['price', 'cost', 'expensive', 'cheap', 'affordable', 'value', 'money', 'dollar'],
  quality: ['quality', 'durable', 'sturdy', 'well-made', 'flimsy', 'cheaply made', 'premium'],
  delivery: ['delivery', 'shipping', 'fast', 'slow', 'arrived', 'package', 'received'],
  customer_service: ['service', 'support', 'help', 'customer service', 'representative', 'response'],
  design: ['design', 'look', 'appearance', 'style', 'beautiful', 'ugly', 'aesthetic'],
  performance: ['performance', 'speed', 'fast', 'slow', 'works', 'function', 'efficient'],
  battery: ['battery', 'charge', 'power', 'lasts', 'dies', 'charging'],
  screen: ['screen', 'display', 'resolution', 'bright', 'dim', 'clear'],
  sound: ['sound', 'audio', 'speaker', 'volume', 'loud', 'quiet', 'clear'],
  ease_of_use: ['easy', 'simple', 'complicated', 'user-friendly', 'intuitive', 'difficult'],
}

// Sentiment indicators
const POSITIVE_WORDS = [
  'great', 'excellent', 'amazing', 'wonderful', 'love', 'perfect', 'good', 'nice',
  'satisfied', 'happy', 'pleased', 'impressed', 'fantastic', 'awesome', 'brilliant',
  'outstanding', 'superb', 'best', 'recommend', 'highly', 'very good'
]

const NEGATIVE_WORDS = [
  'bad', 'terrible', 'awful', 'horrible', 'worst', 'disappointed', 'hate', 'poor',
  'waste', 'broken', 'defective', 'faulty', 'useless', 'garbage', 'trash',
  'regret', 'return', 'refund', 'problem', 'issue', 'complaint'
]

/**
 * Extract sentiment from text
 * @param {string} text - Review text
 * @returns {string} - 'positive', 'negative', or 'neutral'
 */
function extractSentiment(text) {
  if (!text) return 'neutral'
  
  const lowerText = text.toLowerCase()
  let positiveScore = 0
  let negativeScore = 0

  POSITIVE_WORDS.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi')
    const matches = lowerText.match(regex)
    if (matches) positiveScore += matches.length
  })

  NEGATIVE_WORDS.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi')
    const matches = lowerText.match(regex)
    if (matches) negativeScore += matches.length
  })

  // Check for explicit rating indicators
  if (lowerText.includes('5 star') || lowerText.includes('five star')) positiveScore += 2
  if (lowerText.includes('1 star') || lowerText.includes('one star')) negativeScore += 2

  if (positiveScore > negativeScore) return 'positive'
  if (negativeScore > positiveScore) return 'negative'
  return 'neutral'
}

/**
 * Extract aspects from review text
 * @param {string} text - Review text
 * @returns {Array} - Array of {name, sentiment} objects
 */
export function extractAspects(text) {
  if (!text) return { aspects: [], sentiment: 'neutral', keywords: [] }

  const lowerText = text.toLowerCase()
  const foundAspects = []
  const keywords = []

  // Check each aspect category
  Object.entries(ASPECT_KEYWORDS).forEach(([aspectName, aspectKeywords]) => {
    const found = aspectKeywords.some(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi')
      return regex.test(text)
    })

    if (found) {
      // Extract sentiment for this aspect
      const aspectSentiment = extractSentiment(text)
      foundAspects.push({
        name: aspectName,
        sentiment: aspectSentiment,
      })
      // Add matching keywords to the keywords array
      aspectKeywords.forEach(k => {
        if (lowerText.includes(k.toLowerCase()) && !keywords.includes(k.toLowerCase())) {
          keywords.push(k.toLowerCase())
        }
      })
    }
  })

  // Overall sentiment
  const overallSentiment = extractSentiment(text)

  // Extract unique keywords
  const uniqueKeywords = [...new Set(keywords)]

  return {
    aspects: foundAspects,
    sentiment: overallSentiment,
    keywords: uniqueKeywords.slice(0, 10), // Limit to top 10
  }
}

/**
 * Replace this function with an API call in production
 * Example:
 * 
 * export async function extractAspectsFromAPI(text) {
 *   const response = await fetch('/api/extract-aspects', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ text })
 *   })
 *   return response.json()
 * }
 * 
 * Expected API response format:
 * {
 *   aspects: [{ name: string, sentiment: 'positive'|'negative'|'neutral' }],
 *   sentiment: 'positive'|'negative'|'neutral',
 *   keywords: string[]
 * }
 */

