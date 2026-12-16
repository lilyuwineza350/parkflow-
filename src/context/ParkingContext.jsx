
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api'

const ParkingContext = createContext(null)

function mapSlot(slot) {
  return {
    id: String(slot.slot_number),
    databaseId: Number(slot.slot_id),
    facilityId: Number(slot.facility_id),
    facilityName: slot.facility_name,
    status: slot.status,
    plate: '',
    vehicleType: '',
    entryTime: ''
  }
}

function mapSession(session) {
  return {
    id: session.ticket_number,
    databaseId: Number(session.session_id),
    plate: session.plate_number,
    vehicleType: session.vehicle_type
      ? session.vehicle_type.charAt(0) + session.vehicle_type.slice(1).toLowerCase()
      : '',
    slotId: String(session.slot_number),
    phone: session.phone || '',
    entryTime: session.entry_time,
    status: session.status,
    parkingLot: session.facility_name || '',
    photo: session.photo_reference || ''
  }
}

export function ParkingProvider({ children }) {
  const [state, setState] = useState({
    slots: [],
    sessions: [],
    history: [],
    facilities: []
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refreshData = async () => {
    try {
      setLoading(true)
      setError('')

      const [slotsResponse, sessionsResponse, facilitiesResponse] =
        await Promise.all([
          api.get('/slots'),
          api.get('/active-sessions'),
          api.get('/facilities')
        ])

      const slots = (slotsResponse.data.slots || []).map(mapSlot)
      const sessions = (sessionsResponse.data.sessions || []).map(mapSession)

      const updatedSlots = slots.map((slot) => {
        const session = sessions.find(
          (item) => item.slotId === slot.id
        )

        return session
          ? {
              ...slot,
              plate: session.plate,
              vehicleType: session.vehicleType,
              entryTime: session.entryTime
            }
          : slot
      })

      setState((current) => ({
        ...current,
        slots: updatedSlots,
        sessions,
        facilities: facilitiesResponse.data.facilities || []
      }))
    } catch (err) {
      console.error('Parking data loading error:', err)
      setError(
        err.response?.data?.message ||
        'Unable to load parking data. Please check the backend connection.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshData()
  }, [])

  const registerVehicle = async (vehicle) => {
    const plate = vehicle.plate.trim().toUpperCase()

    if (!plate) {
      return { error: 'Vehicle registration number is required.' }
    }

    if (!vehicle.vehicleType) {
      return { error: 'Please select a vehicle type.' }
    }

    const selectedSlot = state.slots.find(
      (slot) => slot.id === vehicle.slotId
    )

    if (!selectedSlot || selectedSlot.status !== 'AVAILABLE') {
      return { error: 'Please select an available parking slot.' }
    }

    if (!selectedSlot.databaseId || !selectedSlot.facilityId) {
      return {
        error: 'The selected parking slot has invalid database information.'
      }
    }

    // Photo reference must be a string URL or reference.
    const photoReference = vehicle.photo_reference || vehicle.photo || null

    try {
      // Step 1: Save the vehicle in MySQL.
      const vehicleResponse = await api.post('/vehicles', {
        plate_number: plate,
        vehicle_type: vehicle.vehicleType.toUpperCase(),
        phone: vehicle.phone?.trim() || null,
        photo_reference: photoReference
      })

      const vehicleId = vehicleResponse.data.vehicle?.vehicle_id

      if (!vehicleId) {
        return {
          error: 'Vehicle was submitted, but the backend did not return its database ID.'
        }
      }

      // Step 2: Create a parking session.
      const sessionResponse = await api.post('/sessions', {
        vehicle_id: vehicleId,
        slot_id: selectedSlot.databaseId,
        facility_id: selectedSlot.facilityId,
        photo_reference: photoReference
      })

      const savedSession = sessionResponse.data.session || {}

      // Step 3: Reload parking data from MySQL.
      await refreshData()

      return {
        session: {
          id: savedSession.ticket_number || savedSession.session?.ticket_number || 'Created',
          plate,
          vehicleType: vehicle.vehicleType,
          slotId: selectedSlot.id,
          phone: vehicle.phone || '',
          photo: photoReference || '',
          entryTime: savedSession.entry_time || new Date().toISOString(),
          status: 'ACTIVE'
        }
      }
    } catch (err) {
      console.error('Vehicle registration error:', err)

      return {
        error:
          err.response?.data?.message ||
          'Unable to register the vehicle. Please check the backend and try again.'
      }
    }
  }

  // Temporary frontend-only exit until checkout and payment are connected.
  const processExit = (sessionId) => {
    const session = state.sessions.find(
      (item) => item.id === sessionId && item.status === 'ACTIVE'
    )

    if (!session) return false

    const exitTime = new Date().toISOString()

    setState((current) => ({
      ...current,
      slots: current.slots.map((slot) =>
        slot.id === session.slotId
          ? {
              ...slot,
              status: 'AVAILABLE',
              plate: '',
              vehicleType: '',
              entryTime: ''
            }
          : slot
      ),
      sessions: current.sessions.map((item) =>
        item.id === sessionId
          ? { ...item, status: 'COMPLETED', exitTime }
          : item
      ),
      history: [
        { ...session, status: 'COMPLETED', exitTime },
        ...current.history
      ]
    }))

    return true
  }

  const resetDemo = () => refreshData()

  const value = useMemo(
    () => ({
      ...state,
      loading,
      error,
      refreshData,
      registerVehicle,
      processExit,
      resetDemo
    }),
    [state, loading, error]
  )

  return (
    <ParkingContext.Provider value={value}>
      {children}
    </ParkingContext.Provider>
  )
}

export function useParking() {
  const context = useContext(ParkingContext)

  if (!context) {
    throw new Error('useParking must be used inside ParkingProvider')
  }

  return context
}
