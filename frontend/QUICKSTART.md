# Quick Start Guide

Get Aura Insights running in 5 minutes!

## Prerequisites

- Node.js 18 or higher
- npm, yarn, or pnpm

## Installation Steps

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   - The app will be available at `http://localhost:5173`
   - The terminal will show the exact URL

## First Steps

1. **Upload Sample Data:**
   - Click on "Upload Data" in the sidebar
   - Use the included `sample_reviews.csv` file (100 sample reviews)
   - Or click "Download sample CSV" to get a template

2. **Explore the Dashboard:**
   - View metrics and charts on the Dashboard page
   - Click on aspect bars to filter reviews
   - Check out the Insights page for AI-generated recommendations

3. **Try Dark Mode:**
   - Click the sun/moon icon in the top navbar
   - Your preference is saved automatically

## Testing

Run the test suite:
```bash
npm test
```

## Building for Production

Create an optimized build:
```bash
npm run build
```

The built files will be in the `dist` directory.

## Troubleshooting

**Port already in use?**
- Vite will automatically try the next available port
- Check the terminal output for the actual URL

**Dependencies not installing?**
- Try deleting `node_modules` and `package-lock.json`
- Run `npm install` again

**Charts not showing?**
- Make sure you've uploaded data first
- Check the browser console for errors

## Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Customize the theme colors in `tailwind.config.js`
- Integrate with a real NLP API (see README for instructions)

Happy analyzing! 🚀

