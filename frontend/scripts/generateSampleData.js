/**
 * Utility script to generate sample review data
 * Run with: node scripts/generateSampleData.js
 */

import { generateSampleReviews, reviewsToCSV } from '../src/utils/dataGenerator.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const count = process.argv[2] ? parseInt(process.argv[2]) : 100
const reviews = generateSampleReviews(count)
const csv = reviewsToCSV(reviews)

const outputPath = path.join(__dirname, '..', 'sample_reviews.csv')
fs.writeFileSync(outputPath, csv, 'utf-8')

console.log(`✅ Generated ${count} sample reviews in ${outputPath}`)

