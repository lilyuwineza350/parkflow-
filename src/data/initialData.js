export const initialSlots = Array.from({ length: 12 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0')
  const occupied = [2, 3, 5, 7, 9, 11].includes(index + 1)
  const plates = { 2: 'RAA 123A', 3: 'RAB 456B', 5: 'RAC 789C', 7: 'RAD 234D', 9: 'RAE 567E', 11: 'RAF 890F' }
  return {
    id: `P${number}`,
    status: occupied ? 'OCCUPIED' : 'AVAILABLE',
    plate: plates[index + 1] || '',
    vehicleType: occupied ? (index % 2 ? 'Car' : 'Motorcycle') : '',
    entryTime: occupied ? new Date(Date.now() - (index + 1) * 3600000).toISOString() : ''
  }
})

export const initialSessions = initialSlots
  .filter((slot) => slot.status === 'OCCUPIED')
  .map((slot, index) => ({
    id: `PF-2026-${String(index + 1).padStart(4, '0')}`,
    plate: slot.plate,
    vehicleType: slot.vehicleType,
    slotId: slot.id,
    phone: '',
    entryTime: slot.entryTime,
    status: 'ACTIVE',
    photo: ''
  }))
