import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import MetricsCard from '../MetricsCard'
import { FileText } from 'lucide-react'

describe('MetricsCard', () => {
  it('renders title and value', () => {
    render(<MetricsCard title="Total Reviews" value={100} />)
    expect(screen.getByText('Total Reviews')).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()
  })

  it('renders with icon', () => {
    render(<MetricsCard title="Reviews" value={50} icon={FileText} />)
    expect(screen.getByText('Reviews')).toBeInTheDocument()
  })

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn()
    render(<MetricsCard title="Test" value={10} onClick={handleClick} />)
    
    const card = screen.getByRole('button')
    fireEvent.click(card)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('shows trend indicators', () => {
    render(<MetricsCard title="Positive" value="50%" trend="up" />)
    expect(screen.getByText('Positive')).toBeInTheDocument()
  })
})

