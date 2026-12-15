import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { initialSessions, initialSlots } from '../data/initialData.js'

const ParkingContext = createContext(null)
const STORAGE_KEY = 'parkflow-demo-state'

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // If stored data is damaged, fall back to the sample data.
  }
  return { slots: initialSlots, sessions: initialSessions, history: [] }
}

export function ParkingProvider({ children }) {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const registerVehicle = (vehicle) => {
    const plate = vehicle.plate.trim().toUpperCase()
    if (!plate) return { error: 'Vehicle registration number is required.' }
    if (!vehicle.vehicleType) return { error: 'Please select a vehicle type.' }
    if (state.sessions.some((session) => session.plate === plate && session.status === 'ACTIVE')) {
      return { error: 'This vehicle already has an active parking session.' }
    }
    const slot = state.slots.find((item) => item.id === vehicle.slotId)
    if (!slot || slot.status !== 'AVAILABLE') return { error: 'Please select an available parking slot.' }

    const entryTime = new Date().toISOString()
    const session = {
      id: `PF-${Date.now().toString().slice(-8)}`,
      plate,
      vehicleType: vehicle.vehicleType,
      slotId: slot.id,
      phone: vehicle.phone || '',
      entryTime,
      status: 'ACTIVE',
      photo: vehicle.photo || ''
    }
    setState((current) => ({
      ...current,
      slots: current.slots.map((item) => item.id === slot.id
        ? { ...item, status: 'OCCUPIED', plate, vehicleType: vehicle.vehicleType, entryTime }
        : item),
      sessions: [session, ...current.sessions]
    }))
    return { session }
  }

  const processExit = (sessionId) => {
    const session = state.sessions.find((item) => item.id === sessionId && item.status === 'ACTIVE')
    if (!session) return false
    const exitTime = new Date().toISOString()
    setState((current) => ({
      ...current,
      slots: current.slots.map((slot) => slot.id === session.slotId
        ? { ...slot, status: 'AVAILABLE', plate: '', vehicleType: '', entryTime: '' }
        : slot),
      sessions: current.sessions.map((item) => item.id === sessionId
        ? { ...item, status: 'COMPLETED', exitTime }
        : item),
      history: [{ ...session, status: 'COMPLETED', exitTime }, ...current.history]
    }))
    return true
  }

  const resetDemo = () => setState({ slots: initialSlots, sessions: initialSessions, history: [] })
  const value = useMemo(() => ({ ...state, registerVehicle, processExit, resetDemo }), [state])
  return <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>
}

export function useParking() {
  const context = useContext(ParkingContext)
  if (!context) throw new Error('useParking must be used inside ParkingProvider')
  return context
}
