import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ParkingProvider, useParking } from '../context/ParkingContext.jsx'

function TestHarness() {
  const { slots, sessions, registerVehicle } = useParking()
  const result = registerVehicle // keep function available through UI action only
  return <div>
    <span data-testid="active-count">{sessions.filter((s) => s.status === 'ACTIVE').length}</span>
    <span data-testid="available-count">{slots.filter((s) => s.status === 'AVAILABLE').length}</span>
    <button onClick={() => result({ plate: 'NEW 123', vehicleType: 'Car', slotId: slots.find((s) => s.status === 'AVAILABLE').id })}>Register test vehicle</button>
    <button onClick={() => result({ plate: sessions[0].plate, vehicleType: 'Car', slotId: slots.find((s) => s.status === 'AVAILABLE').id })}>Try duplicate</button>
  </div>
}

describe('vehicle entry state', () => {
  beforeEach(() => localStorage.clear())
  it('registers a vehicle and updates active and available counts', () => {
    render(<ParkingProvider><TestHarness /></ParkingProvider>)
    const before = Number(screen.getByTestId('active-count').textContent)
    fireEvent.click(screen.getByText('Register test vehicle'))
    expect(screen.getByTestId('active-count')).toHaveTextContent(String(before + 1))
    expect(screen.getByTestId('available-count')).toHaveTextContent('5')
  })
  it('prevents duplicate active registration numbers', () => {
    render(<ParkingProvider><TestHarness /></ParkingProvider>)
    const before = screen.getByTestId('active-count').textContent
    fireEvent.click(screen.getByText('Try duplicate'))
    expect(screen.getByTestId('active-count')).toHaveTextContent(before)
  })
})
