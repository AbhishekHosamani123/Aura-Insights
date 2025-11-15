/**
 * Utility to generate sample review data
 * This can be used to create sample_reviews.csv
 */

export function generateSampleReviews(count = 100) {
  const products = ['PROD-001', 'PROD-002', 'PROD-003', 'PROD-004', 'PROD-005']
  const reviews = []

  const reviewTemplates = [
    {
      text: 'Great product! The quality is excellent and delivery was fast. Highly recommend.',
      rating: 5,
      aspects: ['quality', 'delivery'],
    },
    {
      text: 'The price is too high for what you get. Quality is okay but not worth the money.',
      rating: 2,
      aspects: ['price', 'quality'],
    },
    {
      text: 'Amazing design and performance. Battery life is impressive. Love it!',
      rating: 5,
      aspects: ['design', 'performance', 'battery'],
    },
    {
      text: 'Customer service was terrible. Had to wait days for a response. Product works fine though.',
      rating: 3,
      aspects: ['customer_service', 'performance'],
    },
    {
      text: 'Screen is beautiful and sound quality is great. Easy to use interface.',
      rating: 4,
      aspects: ['screen', 'sound', 'ease_of_use'],
    },
    {
      text: 'Cheaply made product. Broke after a week. Waste of money.',
      rating: 1,
      aspects: ['quality', 'price'],
    },
    {
      text: 'Fast shipping and good value for money. The design could be better.',
      rating: 4,
      aspects: ['delivery', 'price', 'design'],
    },
    {
      text: 'Outstanding performance and premium quality. Worth every penny.',
      rating: 5,
      aspects: ['performance', 'quality', 'price'],
    },
  ]

  const startDate = new Date('2024-01-01')
  const endDate = new Date()

  for (let i = 0; i < count; i++) {
    const template = reviewTemplates[Math.floor(Math.random() * reviewTemplates.length)]
    const productId = products[Math.floor(Math.random() * products.length)]
    const date = new Date(
      startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime())
    )

    reviews.push({
      product_id: productId,
      review_id: `REV-${String(i + 1).padStart(6, '0')}`,
      review_text: template.text,
      rating: template.rating,
      date: date.toISOString().split('T')[0],
    })
  }

  return reviews
}

/**
 * Convert reviews array to CSV string
 */
export function reviewsToCSV(reviews) {
  const headers = ['product_id', 'review_id', 'review_text', 'rating', 'date']
  const rows = reviews.map(r => [
    r.product_id,
    r.review_id,
    `"${r.review_text.replace(/"/g, '""')}"`, // Escape quotes
    r.rating,
    r.date,
  ])
  
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
}

