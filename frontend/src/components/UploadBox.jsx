import { useState, useRef } from 'react'
import { Upload, X, CheckCircle, AlertCircle, Loader } from 'lucide-react'
import Papa from 'papaparse'
import { useData } from '../contexts/DataContext'

function UploadBox() {
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef(null)
  const { processReviews } = useData()

  const requiredColumns = ['product_id', 'review_text', 'rating', 'date']
  const maxFileSize = 10 * 1024 * 1024 // 10MB

  const validateFile = (file) => {
    // Check file type
    const validTypes = ['text/csv', 'text/tab-separated-values', 'application/json', 'text/plain']
    const validExtensions = ['.csv', '.tsv', '.json']
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'))

    if (!validTypes.includes(file.type) && !validExtensions.some(ext => file.name.toLowerCase().endsWith(ext))) {
      return { valid: false, error: 'Invalid file type. Please upload CSV, TSV, or JSON file.' }
    }

    // Check file size
    if (file.size > maxFileSize) {
      return { valid: false, error: `File size exceeds ${maxFileSize / 1024 / 1024}MB limit.` }
    }

    return { valid: true }
  }

  const parseFile = (file) => {
    return new Promise((resolve, reject) => {
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'))
      
      if (fileExtension === '.json') {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const json = JSON.parse(e.target.result)
            const data = Array.isArray(json) ? json : [json]
            resolve(data)
          } catch (err) {
            reject(new Error('Invalid JSON format'))
          }
        }
        reader.onerror = () => reject(new Error('Error reading file'))
        reader.readAsText(file)
      } else {
        // CSV/TSV
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            if (results.errors.length > 0) {
              reject(new Error(`Parse error: ${results.errors[0].message}`))
            } else {
              resolve(results.data)
            }
          },
          error: (error) => reject(error),
        })
      }
    })
  }

  const validateData = (data) => {
    if (!Array.isArray(data) || data.length === 0) {
      return { valid: false, error: 'File must contain an array of reviews.' }
    }

    // Check required columns
    const firstRow = data[0]
    const missingColumns = requiredColumns.filter(col => !(col in firstRow))

    if (missingColumns.length > 0) {
      return {
        valid: false,
        error: `Missing required columns: ${missingColumns.join(', ')}`,
      }
    }

    return { valid: true }
  }

  const handleFileSelect = async (selectedFile) => {
    setError(null)
    setSuccess(false)
    setPreview(null)

    const validation = validateFile(selectedFile)
    if (!validation.valid) {
      setError(validation.error)
      return
    }

    setFile(selectedFile)
    setLoading(true)

    try {
      const data = await parseFile(selectedFile)
      const dataValidation = validateData(data)

      if (!dataValidation.valid) {
        setError(dataValidation.error)
        setFile(null)
        return
      }

      // Show preview (first 5 rows)
      setPreview(data.slice(0, 5))

      // Process reviews
      processReviews(data)
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Error processing file')
      setFile(null)
    } finally {
      setLoading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileInputChange = (e) => {
    const files = e.target.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleRemove = () => {
    setFile(null)
    setPreview(null)
    setError(null)
    setSuccess(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const downloadSample = () => {
    // This will be handled by a utility function
    const sampleData = `product_id,review_id,review_text,rating,date
PROD-001,REV-000001,"Great product! The quality is excellent and delivery was fast.",5,2024-01-15
PROD-002,REV-000002,"The price is too high for what you get. Quality is okay.",2,2024-01-16
PROD-001,REV-000003,"Amazing design and performance. Battery life is impressive!",5,2024-01-17`
    
    const blob = new Blob([sampleData], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sample_reviews.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="card">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Upload Review Data
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Upload a CSV, TSV, or JSON file with review data. Required columns: product_id, review_text, rating, date
        </p>
      </div>

      {/* Upload Area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${
            isDragging
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
          }
          ${error ? 'border-red-500' : ''}
          ${success ? 'border-green-500' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.tsv,.json"
          onChange={handleFileInputChange}
          className="hidden"
          aria-label="File input"
        />

        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader className="w-12 h-12 text-primary-600 animate-spin" />
            <p className="text-gray-600 dark:text-gray-400">Processing file...</p>
          </div>
        ) : file && success ? (
          <div className="flex flex-col items-center gap-4">
            <CheckCircle className="w-12 h-12 text-green-500" />
            <div className="text-center">
              <p className="font-medium text-green-700 dark:text-green-400">
                File uploaded successfully!
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {file.name} ({Math.round(file.size / 1024)} KB)
              </p>
            </div>
            <button
              onClick={handleRemove}
              className="btn-secondary text-sm"
            >
              Remove File
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <Upload className="w-12 h-12 text-gray-400" />
            <div>
              <p className="text-gray-700 dark:text-gray-300 font-medium mb-1">
                Drag and drop your file here
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                or
              </p>
              <button onClick={handleBrowseClick} className="btn-primary">
                Browse Files
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Supported formats: CSV, TSV, JSON (Max 10MB)
            </p>
            <button
              onClick={downloadSample}
              className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
            >
              Download sample CSV
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-800 dark:text-red-300">Error</p>
            <p className="text-sm text-red-700 dark:text-red-400 mt-1">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Preview Table */}
      {preview && preview.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Preview (first 5 rows)
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  {Object.keys(preview[0]).map((key) => (
                    <th
                      key={key}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                    >
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {preview.map((row, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    {Object.values(row).map((value, colIdx) => (
                      <td
                        key={colIdx}
                        className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 max-w-xs truncate"
                        title={String(value)}
                      >
                        {String(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default UploadBox

