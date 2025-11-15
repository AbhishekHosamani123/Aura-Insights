import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { DataProvider } from '../../contexts/DataContext'
import UploadBox from '../UploadBox'

// Mock papaparse
vi.mock('papaparse', () => ({
  default: {
    parse: vi.fn((file, options) => {
      const mockData = [
        { product_id: 'PROD-001', review_text: 'Great product', rating: 5, date: '2024-01-01' },
        { product_id: 'PROD-002', review_text: 'Not good', rating: 2, date: '2024-01-02' },
      ]
      options.complete({ data: mockData, errors: [] })
    }),
  },
}))

const renderWithProvider = (component) => {
  return render(<DataProvider>{component}</DataProvider>)
}

describe('UploadBox', () => {
  it('renders upload area', () => {
    renderWithProvider(<UploadBox />)
    expect(screen.getByText(/Drag and drop your file here/i)).toBeInTheDocument()
    expect(screen.getByText(/Browse Files/i)).toBeInTheDocument()
  })

  it('shows error for invalid file type', async () => {
    renderWithProvider(<UploadBox />)
    const fileInput = screen.getByLabelText(/file input/i)
    const file = new File(['test'], 'test.txt', { type: 'text/plain' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    await waitFor(() => {
      expect(screen.getByText(/Invalid file type/i)).toBeInTheDocument()
    })
  })

  it('allows downloading sample CSV', () => {
    renderWithProvider(<UploadBox />)
    const downloadLink = screen.getByText(/Download sample CSV/i)
    expect(downloadLink).toBeInTheDocument()
  })
})

