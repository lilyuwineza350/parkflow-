
import { useEffect, useMemo, useState } from 'react'
import {
  Bell,
  Search,
  MapPin,
  Car,
  CircleParking,
  CheckCircle2,
  Activity,
  Clock3,
  Download,
  X,
  ArrowUpRight,
  ClipboardList
} from 'lucide-react'

import Sidebar from './components/Sidebar.jsx'
import Login from './components/Login.jsx'
import StatCard from './components/StatCard.jsx'
import SlotGrid from './components/SlotGrid.jsx'
import { useParking } from './context/ParkingContext.jsx'
import api from './services/api'

const pageTitles = {
  dashboard: 'Dashboard',
  slots: 'Parking Slot Management',
  entry: 'Vehicle Entry',
  sessions: 'Active Parking Sessions',
  exit: 'Vehicle Exit',
  activity: 'Parking Activity',
  reports: 'Reports',
  settings: 'Settings'
}

const dateTime = (value) =>
  value ? new Date(value).toLocaleString() : '—'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem('parkflow_token'))
  )

  const {
    slots,
    sessions,
    history,
    loading,
    registerVehicle,
    processExit,
    resetDemo,
    refreshData
  } = useParking()

  const [page, setPage] = useState('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState('P01')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All types')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [ticket, setTicket] = useState(null)

  const [form, setForm] = useState({
    plate: '',
    vehicleType: '',
    phone: '',
    slotId: '',
    photo: ''
  })

  const [submitting, setSubmitting] = useState(false)

  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [reportSearch, setReportSearch] = useState('')
  const [reportLot, setReportLot] = useState('All parking lots')

  // Dashboard statistics from the backend
  const [dashboardStats, setDashboardStats] = useState({
    total_slots: 0,
    available_slots: 0,
    occupied_slots: 0,
    active_sessions: 0,
    vehicles_today: 0,
    today_revenue: 0
  })

  const [dashboardLoading, setDashboardLoading] = useState(false)

  // Fetch dashboard statistics
  const fetchDashboardStats = async () => {
    try {
      setDashboardLoading(true)

      const response = await api.get('/dashboard/stats')

      setDashboardStats(
        response.data.dashboard || {
          total_slots: 0,
          available_slots: 0,
          occupied_slots: 0,
          active_sessions: 0,
          vehicles_today: 0,
          today_revenue: 0
        }
      )
    } catch (err) {
      console.error('Dashboard loading error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load dashboard statistics.'
      )
    } finally {
      setDashboardLoading(false)
    }
  }

  // Load dashboard statistics after login
  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardStats()
    }
  }, [isAuthenticated])

  // Refresh parking information when the user opens the app
  useEffect(() => {
    if (isAuthenticated) {
      refreshData()
    }
  }, [isAuthenticated])

  const occupied = slots.filter(
    (slot) => slot.status === 'OCCUPIED'
  ).length

  const available = slots.filter(
    (slot) => slot.status === 'AVAILABLE'
  ).length

  const occupancy = slots.length
    ? Math.round((occupied / slots.length) * 100)
    : 0

  const activeSessions = sessions.filter(
    (session) => session.status === 'ACTIVE'
  )

  // Use backend values for dashboard
  const dashboardOccupied = Number(dashboardStats.occupied_slots || 0)
  const dashboardAvailable = Number(dashboardStats.available_slots || 0)

  const dashboardOccupancy = Number(dashboardStats.total_slots)
    ? Math.round(
        (dashboardOccupied / Number(dashboardStats.total_slots)) * 100
      )
    : 0

  const filteredSlots = slots.filter((slot) => {
    const query = search.toLowerCase()

    const matchesSearch =
      slot.id.toLowerCase().includes(query) ||
      (slot.plate || '').toLowerCase().includes(query)

    const matchesType =
      typeFilter === 'All types' ||
      slot.vehicleType === typeFilter

    return matchesSearch && matchesType
  })

  const selected = slots.find(
    (slot) => slot.id === selectedSlot
  )

  const reportRows = useMemo(() => {
    const uniqueRows = [
      ...new Map(
        [...history, ...sessions].map((row) => [row.id, row])
      ).values()
    ]

    return uniqueRows.filter((session) => {
      const day = session.entryTime
        ? new Date(session.entryTime).toISOString().slice(0, 10)
        : ''

      const lot = session.parkingLot || 'Kigali City Parking'

      return (
        (!dateFrom || day >= dateFrom) &&
        (!dateTo || day <= dateTo) &&
        (reportLot === 'All parking lots' || lot === reportLot)
      )
    }).sort(
      (a, b) => new Date(b.entryTime) - new Date(a.entryTime)
    )
  }, [sessions, history, dateFrom, dateTo, reportLot])

  const searchedReportRows = reportRows.filter((row) => {
    const query = reportSearch.trim().toLowerCase()

    if (!query) return true

    return [
      row.id,
      row.plate,
      row.vehicleType,
      row.slotId,
      row.status,
      row.parkingLot || 'Kigali City Parking'
    ].some((value) =>
      String(value || '').toLowerCase().includes(query)
    )
  })

  const updateForm = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value
    }))
  }

  // Register vehicle using the real backend
  const submitEntry = async (event) => {
    event.preventDefault()

    setError('')
    setMessage('')
    setTicket(null)

    if (submitting) return

    try {
      setSubmitting(true)

      const result = await registerVehicle(form)

      if (result.error) {
        setError(result.error)
        return
      }

      setTicket(result.session)

      setMessage(
        `Vehicle ${result.session.plate} registered successfully and parking session created.`
      )

      setForm({
        plate: '',
        vehicleType: '',
        phone: '',
        slotId: '',
        photo: ''
      })

      // Refresh dashboard after successful registration
      await fetchDashboardStats()

    } catch (err) {
      console.error('Vehicle registration error:', err)

      setError(
        err.response?.data?.message ||
        'Something went wrong while registering the vehicle.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handlePhoto = (file) => {
    if (!file) return

    updateForm('photo', URL.createObjectURL(file))
  }

  // Export report data to CSV
  const exportCsv = () => {
    const header = [
      'Reference',
      'Plate',
      'Vehicle Type',
      'Parking Lot',
      'Slot',
      'Entry Time',
      'Exit Time',
      'Status'
    ]

    const rows = searchedReportRows.map((row) => [
      row.id,
      row.plate,
      row.vehicleType,
      row.parkingLot || 'Kigali City Parking',
      row.slotId,
      dateTime(row.entryTime),
      dateTime(row.exitTime),
      row.status
    ])

    const csv = [header, ...rows]
      .map((row) =>
        row.map((cell) =>
          `"${String(cell ?? '').replaceAll('"', '""')}"`
        ).join(',')
      )
      .join('\n')

    const link = document.createElement('a')

    link.href = URL.createObjectURL(
      new Blob([csv], {
        type: 'text/csv;charset=utf-8;'
      })
    )

    link.download = 'parkflow-report.csv'
    link.click()

    URL.revokeObjectURL(link.href)
  }

  // Reusable table rows
  const tableRows = (rows, showExit = false) =>
    rows.map((row) => (
      <tr key={row.id}>
        <td><strong>{row.id}</strong></td>
        <td>{row.plate}</td>
        <td>{row.vehicleType}</td>
        <td>{row.slotId}</td>
        <td>{dateTime(row.entryTime)}</td>
        <td>
          <span
            className={`status-pill ${
              row.status === 'ACTIVE'
                ? 'pill-green'
                : 'pill-blue'
            }`}
          >
            {row.status}
          </span>
        </td>

        {showExit && (
          <td>
            <button
              className="small-primary"
              onClick={() => {
                processExit(row.id)
                setMessage(`${row.plate} exit processed.`)
              }}
            >
              Process exit
            </button>
          </td>
        )}
      </tr>
    ))

  // Dashboard page
  const renderDashboard = () => (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Operations Overview</h1>
          <p>
            Live parking capacity, slot status, and recent vehicle activity
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setPage('entry')}
        >
          ＋ Register vehicle
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total capacity"
          value={dashboardLoading ? '...' : dashboardStats.total_slots}
          hint="Parking spaces"
          icon={CircleParking}
        />

        <StatCard
          label="Active vehicles"
          value={dashboardLoading ? '...' : dashboardOccupied}
          hint="Currently parked"
          icon={Car}
          tone="blue"
        />

        <StatCard
          label="Available spaces"
          value={dashboardLoading ? '...' : dashboardAvailable}
          hint="Ready for parking"
          icon={CheckCircle2}
          tone="green"
        />

        <StatCard
          label="Occupancy rate"
          value={dashboardLoading ? '...' : `${dashboardOccupancy}%`}
          hint="Current utilization"
          icon={Activity}
          tone="amber"
        />
      </div>

      {error && (
        <p className="alert error-alert" role="alert">
          {error}
        </p>
      )}

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Parking occupancy</h2>
              <p>Live overview of your parking spaces</p>
            </div>

            <button
              className="text-button"
              onClick={() => setPage('slots')}
            >
              View slots <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="occupancy-number">
            {dashboardLoading ? '...' : `${dashboardOccupancy}%`}
            <span> occupied</span>
          </div>

          <div className="progress">
            <span
              style={{
                width: `${dashboardOccupancy}%`
              }}
            />
          </div>

          <div className="legend-row">
            <span>
              <i className="legend-dot green-dot" />
              Available <b>{dashboardAvailable}</b>
            </span>

            <span>
              <i className="legend-dot red-dot" />
              Occupied <b>{dashboardOccupied}</b>
            </span>
          </div>

          <div className="mini-slots">
            {slots.slice(0, 8).map((slot) => (
              <button
                key={slot.id}
                onClick={() => {
                  setSelectedSlot(slot.id)
                  setPage('slots')
                }}
                className={
                  slot.status === 'OCCUPIED'
                    ? 'mini-occupied'
                    : 'mini-available'
                }
              >
                {slot.id}
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Latest parking sessions</p>
            </div>

            <Clock3 size={18} className="muted-icon" />
          </div>

          <div className="activity-list">
            {sessions.slice(0, 5).map((item) => (
              <div className="activity-item" key={item.id}>
                <span className="activity-icon">
                  <Car size={17} />
                </span>

                <div>
                  <strong>{item.plate}</strong>
                  <small>
                    {item.slotId} · {item.vehicleType}
                  </small>
                </div>

                <time>
                  {new Date(item.entryTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </time>
              </div>
            ))}

            {sessions.length === 0 && (
              <div className="empty-state">
                No parking activity available.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )

  // Parking slots page
  const renderSlots = () => (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Parking Slot Management</h1>
          <p>View and manage parking space availability.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setPage('entry')}
        >
          ＋ Assign vehicle
        </button>
      </div>

      <div className="stats-grid compact-stats">
        <StatCard
          label="Total slots"
          value={slots.length}
          hint="In this parking lot"
          icon={CircleParking}
        />

        <StatCard
          label="Available"
          value={available}
          hint="Ready to use"
          icon={CheckCircle2}
          tone="green"
        />

        <StatCard
          label="Occupied"
          value={occupied}
          hint="Currently in use"
          icon={Car}
          tone="amber"
        />
      </div>

      <div className="slot-layout">
        <section className="panel slot-panel">
          <div className="panel-heading">
            <div>
              <h2>Parking spaces</h2>
              <p>Select a slot to view its details</p>
            </div>
          </div>

          <div className="filter-row">
            <div className="search-box">
              <Search size={17} />

              <input
                aria-label="Search slots"
                placeholder="Search slot or plate number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter vehicle type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option>All types</option>
              <option>Car</option>
              <option>Motorcycle</option>
              <option>Van</option>
              <option>SUV</option>
            </select>
          </div>

          {loading ? (
            <p>Loading parking slots...</p>
          ) : (
            <SlotGrid
              slots={filteredSlots}
              selected={selectedSlot}
              onSelect={setSelectedSlot}
            />
          )}

          <div className="legend-row">
            <span>
              <i className="legend-dot green-dot" /> Available
            </span>

            <span>
              <i className="legend-dot red-dot" /> Occupied
            </span>

            <span>
              <i className="legend-dot selected-dot" /> Selected
            </span>
          </div>
        </section>

        <aside className="panel detail-panel">
          <h2>Slot details</h2>

          {selected ? (
            <>
              <div className="detail-slot-id">
                {selected.id}
              </div>

              <span
                className={`status-pill ${
                  selected.status === 'AVAILABLE'
                    ? 'pill-green'
                    : 'pill-red'
                }`}
              >
                {selected.status}
              </span>

              <div className="detail-list">
                <div>
                  <small>Vehicle registration</small>
                  <strong>{selected.plate || '—'}</strong>
                </div>

                <div>
                  <small>Vehicle type</small>
                  <strong>{selected.vehicleType || '—'}</strong>
                </div>

                <div>
                  <small>Entry time</small>
                  <strong>{dateTime(selected.entryTime)}</strong>
                </div>
              </div>

              {selected.status === 'AVAILABLE' && (
                <button
                  className="primary-button full-button"
                  onClick={() => {
                    setForm((current) => ({
                      ...current,
                      slotId: selected.id
                    }))

                    setPage('entry')
                  }}
                >
                  Assign vehicle
                </button>
              )}
            </>
          ) : (
            <p>
              {loading
                ? 'Loading slot details...'
                : 'Select a slot to see details.'}
            </p>
          )}
        </aside>
      </div>
    </div>
  )

  // Vehicle entry page
  const renderEntry = () => (
    <div className="page-content narrow-content">
      <div className="page-heading">
        <div>
          <h1>Vehicle Entry</h1>
          <p>
            Register a vehicle and assign an available parking space.
          </p>
        </div>
      </div>

      <form
        className="panel form-panel"
        onSubmit={submitEntry}
      >
        <div className="form-grid">
          <label>
            Vehicle registration number{' '}
            <span className="required">*</span>

            <input
              required
              placeholder="e.g. RAA 123A"
              value={form.plate}
              onChange={(e) =>
                updateForm('plate', e.target.value.toUpperCase())
              }
            />
          </label>

          <label>
            Vehicle type <span className="required">*</span>

            <select
              required
              value={form.vehicleType}
              onChange={(e) =>
                updateForm('vehicleType', e.target.value)
              }
            >
              <option value="">Select vehicle type</option>
              <option value="Car">Car</option>
              <option value="Motorcycle">Motorcycle</option>
              <option value="SUV">SUV</option>
              <option value="Van">Van</option>
            </select>
          </label>

          <label>
            Customer phone number{' '}
            <span className="optional">(optional)</span>

            <input
              type="tel"
              placeholder="+250 7XX XXX XXX"
              value={form.phone}
              onChange={(e) =>
                updateForm('phone', e.target.value)
              }
            />
          </label>

          <label>
            Available parking slot{' '}
            <span className="required">*</span>

            <select
              required
              value={form.slotId}
              onChange={(e) =>
                updateForm('slotId', e.target.value)
              }
            >
              <option value="">Choose an available slot</option>

              {slots
                .filter((slot) => slot.status === 'AVAILABLE')
                .map((slot) => (
                  <option key={slot.id} value={slot.id}>
                    {slot.id}
                  </option>
                ))}
            </select>
          </label>

          <label className="photo-field">
            Vehicle photo{' '}
            <span className="optional">(optional)</span>

            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) =>
                handlePhoto(e.target.files?.[0])
              }
            />

            {form.photo && (
              <div className="photo-preview">
                <img
                  src={form.photo}
                  alt="Selected vehicle preview"
                />

                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => updateForm('photo', '')}
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </label>
        </div>

        {error && (
          <p className="alert error-alert" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="alert success-alert" role="status">
            {message}
          </p>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            disabled={submitting}
            onClick={() => {
              setForm({
                plate: '',
                vehicleType: '',
                phone: '',
                slotId: '',
                photo: ''
              })

              setError('')
              setMessage('')
              setTicket(null)
            }}
          >
            Clear form
          </button>

          <button
            className="primary-button"
            type="submit"
            disabled={submitting || loading}
          >
            {submitting
              ? 'Saving vehicle...'
              : 'Register vehicle'}
          </button>
        </div>
      </form>

      {ticket && (
        <section className="panel ticket-panel">
          <div className="ticket-head">
            <div>
              <span className="eyebrow">
                ENTRY CONFIRMATION
              </span>

              <h2>Vehicle registered</h2>
            </div>

            <CheckCircle2 color="#059669" size={25} />
          </div>

          <div className="ticket-grid">
            <div>
              <small>Ticket reference</small>
              <strong>{ticket.id}</strong>
            </div>

            <div>
              <small>Registration</small>
              <strong>{ticket.plate}</strong>
            </div>

            <div>
              <small>Vehicle type</small>
              <strong>{ticket.vehicleType}</strong>
            </div>

            <div>
              <small>Assigned slot</small>
              <strong>{ticket.slotId}</strong>
            </div>

            <div>
              <small>Phone</small>
              <strong>{ticket.phone || 'Not provided'}</strong>
            </div>

            <div>
              <small>Entry timestamp</small>
              <strong>{dateTime(ticket.entryTime)}</strong>
            </div>
          </div>
        </section>
      )}
    </div>
  )

  // Active sessions page
  const renderSessions = () => {
    const rows = activeSessions.filter((row) =>
      row.plate.toLowerCase().includes(search.toLowerCase())
    )

    return (
      <div className="page-content">
        <div className="page-heading">
          <div>
            <h1>Active Parking Sessions</h1>
            <p>
              Vehicles currently parked at Kigali City Parking.
            </p>
          </div>
        </div>

        <div className="panel table-panel">
          <div className="table-toolbar">
            <div className="search-box">
              <Search size={17} />

              <input
                aria-label="Search active sessions"
                placeholder="Search registration number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <span className="count-label">
              {rows.length} active sessions
            </span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticket reference</th>
                  <th>Registration</th>
                  <th>Vehicle type</th>
                  <th>Slot</th>
                  <th>Entry date & time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {tableRows(rows)}
              </tbody>
            </table>

            {rows.length === 0 && (
              <div className="empty-state">
                No active sessions match your search.
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Vehicle exit page
  const renderExit = () => (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Vehicle Exit</h1>
          <p>
            Find a parked vehicle and release its parking slot.
          </p>
        </div>
      </div>

      <div className="panel table-panel">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={17} />

            <input
              aria-label="Search vehicle to exit"
              placeholder="Search registration number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticket reference</th>
                <th>Registration</th>
                <th>Type</th>
                <th>Slot</th>
                <th>Entry time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {tableRows(
                activeSessions.filter((row) =>
                  row.plate.toLowerCase().includes(search.toLowerCase())
                ),
                true
              )}
            </tbody>
          </table>

          {activeSessions.length === 0 && (
            <div className="empty-state">
              There are no active vehicles to exit.
            </div>
          )}
        </div>

        {message && (
          <p className="alert success-alert">
            {message}
          </p>
        )}
      </div>
    </div>
  )

  // Reports page
  const renderReports = () => {
    const reportOccupied = occupied
    const reportAvailable = available
    const reportCapacity = reportOccupied + reportAvailable

    const reportOccupancy = reportCapacity
      ? Math.round((reportOccupied / reportCapacity) * 100)
      : 0

    return (
      <div className="page-content">
        <div className="page-heading">
          <div>
            <h1>Reports</h1>
            <p>
              Review parking sessions, monitor space utilization,
              and export report records.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={exportCsv}
            disabled={searchedReportRows.length === 0}
          >
            <Download size={16} /> Export CSV
          </button>
        </div>

        <section className="panel report-filter-panel">
          <div className="report-filter-heading">
            <div>
              <h2>Report filters</h2>
              <p>
                Choose a reporting period and parking location.
              </p>
            </div>

            <button
              className="text-button"
              onClick={() => {
                setDateFrom('')
                setDateTo('')
                setReportLot('All parking lots')
                setReportSearch('')
              }}
            >
              Reset filters
            </button>
          </div>

          <div className="report-filters">
            <label>
              Start date

              <input
                aria-label="Report start date"
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </label>

            <label>
              End date

              <input
                aria-label="Report end date"
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </label>

            <label>
              Parking lot

              <select
                aria-label="Filter by parking lot"
                value={reportLot}
                onChange={(e) => setReportLot(e.target.value)}
              >
                <option>All parking lots</option>
                <option>Kigali City Parking</option>
              </select>
            </label>
          </div>
        </section>

        <div className="stats-grid report-stats-grid">
          <StatCard
            label="Total sessions"
            value={reportRows.length}
            hint="Sessions in selected period"
            icon={ClipboardList}
          />

          <StatCard
            label="Active sessions"
            value={reportRows.filter((r) => r.status === 'ACTIVE').length}
            hint="Vehicles currently parked"
            icon={Car}
            tone="blue"
          />

          <StatCard
            label="Available spaces"
            value={reportAvailable}
            hint="Spaces ready for parking"
            icon={CheckCircle2}
            tone="green"
          />

          <StatCard
            label="Occupied spaces"
            value={reportOccupied}
            hint="Spaces currently in use"
            icon={CircleParking}
            tone="amber"
          />

          <StatCard
            label="Occupancy"
            value={`${reportOccupancy}%`}
            hint="Current space utilization"
            icon={Activity}
          />
        </div>

        <section className="panel table-panel report-table-panel">
          <div className="report-table-heading">
            <div>
              <h2>Report data</h2>
              <p>
                Parking session records matching your filters.
              </p>
            </div>

            <span className="count-label">
              {searchedReportRows.length} of {reportRows.length} records
            </span>
          </div>

          <div className="table-toolbar">
            <div className="search-box">
              <Search size={17} />

              <input
                aria-label="Search report records"
                placeholder="Search plate, reference, slot or status..."
                value={reportSearch}
                onChange={(e) => setReportSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Registration</th>
                  <th>Vehicle type</th>
                  <th>Parking lot</th>
                  <th>Slot</th>
                  <th>Entry time</th>
                  <th>Exit time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {searchedReportRows.map((row) => (
                  <tr key={row.id}>
                    <td><strong>{row.id}</strong></td>
                    <td>{row.plate}</td>
                    <td>{row.vehicleType}</td>
                    <td>{row.parkingLot || 'Kigali City Parking'}</td>
                    <td>{row.slotId}</td>
                    <td>{dateTime(row.entryTime)}</td>
                    <td>{dateTime(row.exitTime)}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          row.status === 'ACTIVE'
                            ? 'pill-green'
                            : 'pill-blue'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {searchedReportRows.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Search size={22} />
                </div>

                <strong>No report records found</strong>

                <p>
                  Try changing the date range, parking lot,
                  or search term.
                </p>

                <button
                  className="secondary-button"
                  onClick={() => {
                    setDateFrom('')
                    setDateTo('')
                    setReportLot('All parking lots')
                    setReportSearch('')
                  }}
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    )
  }

  // Parking activity page
  const renderActivity = () => (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Parking Activity</h1>
          <p>Completed and active parking records.</p>
        </div>
      </div>

      <div className="panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Registration</th>
                <th>Type</th>
                <th>Slot</th>
                <th>Entry time</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {tableRows([...sessions, ...history])}
            </tbody>
          </table>

          {sessions.length === 0 && history.length === 0 && (
            <div className="empty-state">
              No parking activity available.
            </div>
          )}
        </div>
      </div>
    </div>
  )

  // Settings page
  const renderSettings = () => (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Parking lot and attendant preferences.</p>
        </div>
      </div>

      <div className="panel settings-panel">
        <h2>Parking location</h2>
        <p>
          <MapPin size={17} /> Kigali City Parking
        </p>

        <h2>Application</h2>
        <p>ParkFlow Parking Management System.</p>

        <button
          className="secondary-button"
          onClick={resetDemo}
        >
          Refresh parking data
        </button>
      </div>
    </div>
  )

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('parkflow_token')
    localStorage.removeItem('parkflow_user')

    setIsAuthenticated(false)
    setPage('dashboard')
    setMessage('')
    setError('')
    setTicket(null)
  }

  const views = {
    dashboard: renderDashboard,
    slots: renderSlots,
    entry: renderEntry,
    sessions: renderSessions,
    exit: renderExit,
    activity: renderActivity,
    reports: renderReports,
    settings: renderSettings
  }

  if (!isAuthenticated) {
    return (
      <Login
        onLogin={() => setIsAuthenticated(true)}
      />
    )
  }

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        setPage={setPage}
        open={menuOpen}
        setOpen={setMenuOpen}
        resetDemo={resetDemo}
        onLogout={handleLogout}
      />

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <b>/</b>
            <strong>{pageTitles[page]}</strong>
          </div>

          <div className="topbar-actions">
            <span className="location-chip">
              <MapPin size={15} /> Kigali City Parking
            </span>

            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>

            <div className="top-profile">
              <div className="avatar">OP</div>

              <div>
                <strong>Operator</strong>
                <small>System role</small>
              </div>
            </div>
          </div>
        </header>

        <div className="lotbar">
          <div>
            <span className="lot-label">
              PARKING LOCATION
            </span>

            <strong>
              <MapPin size={15} /> Kigali City Parking
            </strong>
          </div>

          <div className="lot-metrics">
            <span>
              Total <b>{dashboardStats.total_slots}</b>
            </span>

            <span>
              Active <b>{dashboardStats.active_sessions}</b>
            </span>

            <span>
              Available <b>{dashboardStats.available_slots}</b>
            </span>

            <span>
              Occupancy <b>{dashboardOccupancy}%</b>
            </span>
          </div>
        </div>

        {views[page]()}

        <footer>
          © 2026 ParkFlow
          <span>Parking operations made simpler.</span>
        </footer>
      </main>
    </div>
  )
}

export default App
