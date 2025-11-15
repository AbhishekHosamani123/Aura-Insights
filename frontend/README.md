# Aura Insights

A modern, professional React dashboard for analyzing customer reviews with aspect-based sentiment analysis. This application provides comprehensive insights into product reviews, extracting aspects, sentiment, and generating actionable recommendations.

## Features

- 📊 **Interactive Dashboard** - Real-time metrics and visualizations
- 📁 **File Upload** - Drag-and-drop CSV/TSV/JSON file upload with validation
- 📈 **Multiple Chart Types** - Donut, bar, line charts, and word cloud
- 🔍 **Review Explorer** - Filter and search through reviews with pagination
- 💡 **AI-Generated Insights** - Automatic problem identification and recommendations
- 📄 **PDF Export** - Generate comprehensive reports with evidence
- 🌓 **Dark/Light Mode** - Theme toggle with persistent preferences
- ⚙️ **Settings & Profile** - Customizable preferences and user management
- ♿ **Accessible** - Keyboard navigation, ARIA labels, semantic HTML
- 📱 **Responsive** - Works on desktop, tablet, and mobile devices

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Recharts** - Chart library
- **React Router** - Client-side routing
- **PapaParse** - CSV parsing
- **jsPDF** - PDF generation
- **Headless UI** - Accessible UI components
- **Vitest** - Testing framework

## Prerequisites

- Node.js 18+ and npm (or yarn/pnpm)

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or the next available port).

### Build for Production

Create an optimized production build:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

### Running Tests

Run the test suite:
```bash
npm test
```

Run tests with UI:
```bash
npm run test:ui
```

## Usage

### 1. Upload Data

- Navigate to the "Upload Data" page
- Drag and drop a CSV/TSV/JSON file or click "Browse Files"
- Required columns: `product_id`, `review_text`, `rating`, `date`
- File size limit: 10MB
- A preview of the first 5 rows will be shown after successful upload

### 2. View Dashboard

- The dashboard displays:
  - **Metrics Cards**: Total reviews, unique products, aspects extracted, positive/negative percentages
  - **Sentiment Distribution**: Donut chart showing overall sentiment
  - **Top Aspects**: Bar chart of most frequently mentioned aspects (clickable to filter)
  - **Sentiment Over Time**: Line chart showing sentiment trends
  - **Word Cloud**: Most frequent keywords

### 3. Explore Reviews

- Navigate to "Review Explorer"
- Filter by:
  - Sentiment (Positive/Neutral/Negative)
  - Product ID
  - Search query
  - Selected aspect (from clicking charts)
- Reviews are paginated (10 per page)

### 4. View Insights

- Navigate to "Insights" page
- View AI-generated:
  - Top 3 problems with example reviews
  - Top 3 positives with example reviews
  - Recommended action items
- Export insights as PDF using the "Export Report" button

### 5. Settings

- Customize:
  - Theme (Dark/Light)
  - Default time range
  - Chart preferences
  - Export format
  - Email notifications

## Sample Data

A sample CSV file (`sample_reviews.csv`) is included in the root directory with 100 sample reviews. You can use this to test the application.

### Sample CSV Format

```csv
product_id,review_id,review_text,rating,date
PROD-001,REV-000001,"Great product! The quality is excellent.",5,2024-01-15
PROD-002,REV-000002,"The price is too high.",2,2024-01-16
```

## Replacing Mock Aspect Extraction with Real API

The current implementation uses a mock aspect extraction utility (`src/utils/aspectExtractor.js`) that uses keyword-based heuristics. To replace it with a real NLP backend:

### Step 1: Update the Aspect Extractor

Edit `src/utils/aspectExtractor.js` and replace the `extractAspects` function with an API call:

```javascript
export async function extractAspects(text) {
  try {
    const response = await fetch('/api/extract-aspects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    })
    
    if (!response.ok) {
      throw new Error('API request failed')
    }
    
    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error extracting aspects:', error)
    // Fallback to mock extraction
    return extractAspectsMock(text)
  }
}
```

### Step 2: Update Data Processing

In `src/contexts/DataContext.jsx`, update the `processReviews` function to handle async aspect extraction:

```javascript
const processReviews = useCallback(async (rawReviews) => {
  const processed = await Promise.all(
    rawReviews.map(async (review) => {
      const extracted = await extractAspects(review.review_text || '')
      return {
        ...review,
        aspects: extracted.aspects,
        sentiment: extracted.sentiment,
        keywords: extracted.keywords,
      }
    })
  )
  
  // ... rest of the processing logic
}, [])
```

### Step 3: Expected API Response Format

Your API endpoint should return JSON in this format:

```json
{
  "aspects": [
    {
      "name": "price",
      "sentiment": "negative"
    },
    {
      "name": "quality",
      "sentiment": "positive"
    }
  ],
  "sentiment": "neutral",
  "keywords": ["price", "expensive", "quality", "good"]
}
```

### Step 4: Configure API Endpoint

Update the API endpoint URL in `src/utils/aspectExtractor.js` to point to your backend service. For production, use environment variables:

```javascript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
```

Create a `.env` file:
```
VITE_API_BASE_URL=http://your-api-url.com
```

## Project Structure

```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Charts/
│   │   │   ├── AspectsBarChart.jsx
│   │   │   ├── SentimentDonutChart.jsx
│   │   │   ├── SentimentTimeChart.jsx
│   │   │   └── WordCloud.jsx
│   │   ├── Layout/
│   │   │   ├── MainLayout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── MetricsCard.jsx
│   │   ├── UploadBox.jsx
│   │   └── __tests__/
│   ├── contexts/
│   │   ├── DataContext.jsx
│   │   └── ThemeContext.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── UploadData.jsx
│   │   ├── Insights.jsx
│   │   ├── ReviewExplorer.jsx
│   │   ├── Settings.jsx
│   │   └── Profile.jsx
│   ├── utils/
│   │   ├── aspectExtractor.js
│   │   └── dataGenerator.js
│   ├── test/
│   │   └── setup.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── sample_reviews.csv
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Keyboard Shortcuts

- `Ctrl/Cmd + K` - Focus search (if implemented)
- `Tab` - Navigate between interactive elements
- `Enter/Space` - Activate buttons and links

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Troubleshooting

### File Upload Issues

- Ensure CSV has required columns: `product_id`, `review_text`, `rating`, `date`
- Check file size is under 10MB
- Verify file encoding is UTF-8

### Charts Not Displaying

- Ensure data has been uploaded successfully
- Check browser console for errors
- Verify reviews have valid dates for time-based charts

### PDF Export Not Working

- Ensure jsPDF is installed: `npm install jspdf`
- Check browser console for errors
- Try a different browser if issues persist

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Note**: This is a frontend-only implementation. For production use, integrate with a backend API for:
- User authentication
- Data persistence
- Real NLP aspect extraction
- Server-side PDF generation for large datasets
- Email notifications

