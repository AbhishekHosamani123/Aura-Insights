import { useMemo } from 'react'
import { useData } from '../contexts/DataContext'
import { Download, Lightbulb, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react'
import jsPDF from 'jspdf'

function Insights() {
  const { reviews, aspects } = useData()

  const insights = useMemo(() => {
    if (reviews.length === 0) {
      return {
        topProblems: [],
        topPositives: [],
        recommendations: [],
      }
    }

    // Find top negative aspects
    const negativeAspects = Object.values(aspects)
      .filter(a => a.negative > 0)
      .sort((a, b) => b.negative - a.negative)
      .slice(0, 3)
      .map(a => ({
        name: a.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        count: a.negative,
        examples: reviews
          .filter(r => r.aspects?.some(asp => asp.name === a.name && asp.sentiment === 'negative'))
          .slice(0, 2)
          .map(r => r.review_text?.substring(0, 100) + '...'),
      }))

    // Find top positive aspects
    const positiveAspects = Object.values(aspects)
      .filter(a => a.positive > 0)
      .sort((a, b) => b.positive - a.positive)
      .slice(0, 3)
      .map(a => ({
        name: a.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        count: a.positive,
        examples: reviews
          .filter(r => r.aspects?.some(asp => asp.name === a.name && asp.sentiment === 'positive'))
          .slice(0, 2)
          .map(r => r.review_text?.substring(0, 100) + '...'),
      }))

    // Generate recommendations
    const recommendations = []
    if (negativeAspects.length > 0) {
      recommendations.push(
        `Address ${negativeAspects[0].name.toLowerCase()} concerns - ${negativeAspects[0].count} negative mentions`
      )
    }
    if (positiveAspects.length > 0) {
      recommendations.push(
        `Leverage ${positiveAspects[0].name.toLowerCase()} strengths in marketing - ${positiveAspects[0].count} positive mentions`
      )
    }
    const sentimentRatio = reviews.filter(r => r.sentiment === 'positive').length / reviews.length
    if (sentimentRatio < 0.5) {
      recommendations.push('Overall sentiment is below 50% positive - consider product improvements')
    }

    return {
      topProblems: negativeAspects,
      topPositives: positiveAspects,
      recommendations,
    }
  }, [reviews, aspects])

  const handleExportPDF = () => {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const margin = 20
    let yPos = margin

    // Title
    doc.setFontSize(20)
    doc.text('Aura Insights Report', margin, yPos)
    yPos += 15

    // Date
    doc.setFontSize(10)
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, yPos)
    yPos += 15

    // Summary stats
    doc.setFontSize(14)
    doc.text('Summary Statistics', margin, yPos)
    yPos += 10
    doc.setFontSize(10)
    doc.text(`Total Reviews: ${reviews.length}`, margin, yPos)
    yPos += 7
    doc.text(`Aspects Extracted: ${Object.keys(aspects).length}`, margin, yPos)
    yPos += 10

    // Top Problems
    if (insights.topProblems.length > 0) {
      doc.setFontSize(14)
      doc.text('Top 3 Problems', margin, yPos)
      yPos += 10
      doc.setFontSize(10)
      insights.topProblems.forEach((problem, idx) => {
        if (yPos > 250) {
          doc.addPage()
          yPos = margin
        }
        doc.text(`${idx + 1}. ${problem.name} (${problem.count} mentions)`, margin + 5, yPos)
        yPos += 7
        if (problem.examples.length > 0) {
          doc.setFontSize(8)
          doc.text(`   Example: "${problem.examples[0]}"`, margin + 5, yPos, {
            maxWidth: pageWidth - margin * 2 - 10,
          })
          yPos += 7
          doc.setFontSize(10)
        }
        yPos += 3
      })
      yPos += 5
    }

    // Top Positives
    if (insights.topPositives.length > 0) {
      if (yPos > 220) {
        doc.addPage()
        yPos = margin
      }
      doc.setFontSize(14)
      doc.text('Top 3 Positives', margin, yPos)
      yPos += 10
      doc.setFontSize(10)
      insights.topPositives.forEach((positive, idx) => {
        if (yPos > 250) {
          doc.addPage()
          yPos = margin
        }
        doc.text(`${idx + 1}. ${positive.name} (${positive.count} mentions)`, margin + 5, yPos)
        yPos += 7
        if (positive.examples.length > 0) {
          doc.setFontSize(8)
          doc.text(`   Example: "${positive.examples[0]}"`, margin + 5, yPos, {
            maxWidth: pageWidth - margin * 2 - 10,
          })
          yPos += 7
          doc.setFontSize(10)
        }
        yPos += 3
      })
      yPos += 5
    }

    // Recommendations
    if (insights.recommendations.length > 0) {
      if (yPos > 220) {
        doc.addPage()
        yPos = margin
      }
      doc.setFontSize(14)
      doc.text('Recommendations', margin, yPos)
      yPos += 10
      doc.setFontSize(10)
      insights.recommendations.forEach((rec, idx) => {
        if (yPos > 250) {
          doc.addPage()
          yPos = margin
        }
        doc.text(`${idx + 1}. ${rec}`, margin + 5, yPos, {
          maxWidth: pageWidth - margin * 2 - 10,
        })
        yPos += 10
      })
    }

    doc.save('sentiment-analysis-report.pdf')
  }

  if (reviews.length === 0) {
    return (
      <div className="card text-center py-12">
        <Lightbulb className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
          No data available. Upload a file to generate insights.
        </p>
        <a href="/upload" className="btn-primary inline-block">
          Upload Data
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Insights & Recommendations
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            AI-generated insights based on your review data
          </p>
        </div>
        <button onClick={handleExportPDF} className="btn-primary flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export Report (PDF)
        </button>
      </div>

      {/* Top Problems */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="w-6 h-6 text-red-500" />
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Top 3 Problems
          </h2>
        </div>
        {insights.topProblems.length > 0 ? (
          <div className="space-y-4">
            {insights.topProblems.map((problem, idx) => (
              <div
                key={idx}
                className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-red-900 dark:text-red-300">
                    {idx + 1}. {problem.name}
                  </h3>
                  <span className="text-sm text-red-700 dark:text-red-400">
                    {problem.count} negative mentions
                  </span>
                </div>
                {problem.examples.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Example review:
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                      "{problem.examples[0]}"
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-400">No major problems identified.</p>
        )}
      </div>

      {/* Top Positives */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle className="w-6 h-6 text-green-500" />
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Top 3 Positives
          </h2>
        </div>
        {insights.topPositives.length > 0 ? (
          <div className="space-y-4">
            {insights.topPositives.map((positive, idx) => (
              <div
                key={idx}
                className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-green-900 dark:text-green-300">
                    {idx + 1}. {positive.name}
                  </h3>
                  <span className="text-sm text-green-700 dark:text-green-400">
                    {positive.count} positive mentions
                  </span>
                </div>
                {positive.examples.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Example review:
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                      "{positive.examples[0]}"
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-400">No positive aspects identified.</p>
        )}
      </div>

      {/* Recommendations */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-6 h-6 text-primary-500" />
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Recommended Actions
          </h2>
        </div>
        {insights.recommendations.length > 0 ? (
          <ul className="space-y-3">
            {insights.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0 mt-0.5" />
                <p className="text-gray-700 dark:text-gray-300">{rec}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-600 dark:text-gray-400">No specific recommendations at this time.</p>
        )}
      </div>
    </div>
  )
}

export default Insights

