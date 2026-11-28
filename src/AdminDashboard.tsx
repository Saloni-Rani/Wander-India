import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode
} from 'react'
import { Link } from 'react-router-dom'
import type { Tour } from './data'
import {
  getAdminOverview,
  getAdminUsers,
  getAdminBookings,
  updateAdminBooking,
  createAdminTour,
  updateAdminTour,
  deleteAdminTour,
  type AdminOverview,
  type AdminUser,
  type AdminBooking,
  type TourInput
} from './adminApi'

type Tab = 'overview' | 'bookings' | 'users' | 'tours'

const emptyTour: TourInput = {
  title: '',
  destination: '',
  state: '',
  category: 'Mountains',
  days: 1,
  price: 0,
  rating: 4.5,
  image: '',
  description: '',
  highlights: [],
  bestFor: []
}

const money = (amount: number) =>
  '₹' + amount.toLocaleString('en-IN')

export default function AdminDashboard({ token }: { token: string }) {
  const [tab, setTab] = useState<Tab>('overview')
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [tours, setTours] = useState<Tour[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<TourInput>(emptyTour)
  const [highlightsText, setHighlightsText] = useState('')
  const [bestForText, setBestForText] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [stats, customerList, bookingList, tourList] =
        await Promise.all([
          getAdminOverview(token),
          getAdminUsers(token),
          getAdminBookings(token),
          fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/tours`).then(async response => {
            if (!response.ok) throw new Error('Unable to load tours')
            return response.json() as Promise<Tour[]>
          })
        ])

      setOverview(stats)
      setUsers(customerList)
      setBookings(bookingList)
      setTours(tourList)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  function startNewTour() {
    setEditingId(null)
    setForm(emptyTour)
    setHighlightsText('')
    setBestForText('')
    setFormOpen(true)
    setMessage('')
  }

  function startEditTour(tour: Tour) {
    setEditingId(tour._id)
    setForm({
      title: tour.title || '',
      destination: tour.destination || '',
      state: tour.state || '',
      category: tour.category || 'Mountains',
      days: tour.days || 1,
      price: tour.price || 0,
      rating: tour.rating || 0,
      image: tour.image || '',
      description: tour.description || '',
      highlights: tour.highlights || [],
      bestFor: tour.bestFor || []
    })
    setHighlightsText((tour.highlights || []).join(', '))
    setBestForText((tour.bestFor || []).join(', '))
    setFormOpen(true)
    setMessage('')
  }

  async function saveTour(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    const payload: TourInput = {
      ...form,
      highlights: highlightsText.split(',').map(x => x.trim()).filter(Boolean),
      bestFor: bestForText.split(',').map(x => x.trim()).filter(Boolean)
    }

    try {
      if (editingId) {
        await updateAdminTour(token, editingId, payload)
        setMessage('Tour updated successfully.')
      } else {
        await createAdminTour(token, payload)
        setMessage('New tour added successfully.')
      }

      setFormOpen(false)
      setEditingId(null)
      await loadDashboard()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save tour')
    } finally {
      setSaving(false)
    }
  }

  async function changeBookingStatus(
    id: string,
    status: AdminBooking['status']
  ) {
    setError('')
    setMessage('')

    try {
      await updateAdminBooking(token, id, status)
      setMessage(`Booking status changed to ${status}.`)
      await loadDashboard()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update booking')
    }
  }

  async function removeTour(id: string) {
    if (!window.confirm('Are you sure you want to delete this tour?')) return

    setError('')
    setMessage('')

    try {
      await deleteAdminTour(token, id)
      setMessage('Tour deleted successfully.')
      await loadDashboard()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete tour')
    }
  }

  const navItems: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'bookings', label: 'Bookings' },
    { id: 'users', label: 'Customers' },
    { id: 'tours', label: 'Tour packages' }
  ]

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <Link to="/" className="admin-brand">Wander <em>India</em></Link>
        <div className="admin-top-actions">
          <span>Administrator</span>
          <Link to="/">View website ↗</Link>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <p className="admin-sidebar-label">MANAGEMENT</p>
          {navItems.map(item => (
            <button
              key={item.id}
              className={`admin-nav-item ${tab === item.id ? 'active' : ''}`}
              onClick={() => {
                setTab(item.id)
                setFormOpen(false)
                setMessage('')
                setError('')
              }}
            >
              {item.label}
            </button>
          ))}
        </aside>

        <section className="admin-content">
          <div className="admin-heading">
            <div>
              <span className="admin-eyebrow">WANDER INDIA / ADMIN</span>
              <h1>
                {tab === 'overview' && 'Dashboard overview'}
                {tab === 'bookings' && 'Manage bookings'}
                {tab === 'users' && 'Customer management'}
                {tab === 'tours' && 'Manage tour packages'}
              </h1>
              <p>Manage your travel platform from one place.</p>
            </div>
            <button className="admin-refresh" onClick={loadDashboard}>
              ↻ Refresh
            </button>
          </div>

          {error && <div className="admin-alert error">{error}</div>}
          {message && <div className="admin-alert success">{message}</div>}

          {loading ? (
            <p className="admin-empty">Loading dashboard...</p>
          ) : (
            <>
              {tab === 'overview' && overview && (
                <>
                  <div className="admin-stat-grid">
                    <Stat label="Total customers" value={overview.totalUsers}/>
                    <Stat label="Tour packages" value={overview.totalTours}/>
                    <Stat label="Total bookings" value={overview.totalBookings}/>
                    <Stat label="Pending requests" value={overview.pendingBookings}/>
                    <Stat label="Confirmed bookings" value={overview.confirmedBookings}/>
                    <Stat label="Cancelled bookings" value={overview.cancelledBookings}/>
                    <Stat label="Confirmed booking value" value={money(overview.revenue)}/>
                  </div>

                  <div className="admin-panel">
                    <h2>Recent bookings</h2>
                    {bookings.length === 0 ? (
                      <p className="admin-empty">No bookings have been made yet.</p>
                    ) : (
                      <BookingTable
                        bookings={bookings.slice(0, 5)}
                        onStatusChange={changeBookingStatus}
                      />
                    )}
                  </div>
                </>
              )}

              {tab === 'bookings' && (
                <div className="admin-panel">
                  <h2>All customer bookings ({bookings.length})</h2>
                  {bookings.length === 0 ? (
                    <p className="admin-empty">No bookings found.</p>
                  ) : (
                    <BookingTable
                      bookings={bookings}
                      onStatusChange={changeBookingStatus}
                    />
                  )}
                </div>
              )}

              {tab === 'users' && (
                <div className="admin-panel">
                  <h2>Registered customers ({users.length})</h2>
                  {users.length === 0 ? (
                    <p className="admin-empty">No customers found.</p>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Joined</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map(user => (
                            <tr key={user._id}>
                              <td>{user.name}</td>
                              <td>{user.email}</td>
                              <td>{new Date(user.createdAt).toLocaleDateString('en-IN')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {tab === 'tours' && (
                <div className="admin-panel">
                  <div className="admin-panel-heading">
                    <h2>Tour packages ({tours.length})</h2>
                    <button className="admin-primary" onClick={startNewTour}>
                      + Add new tour
                    </button>
                  </div>

                  {formOpen && (
                    <form className="admin-tour-form" onSubmit={saveTour}>
                      <h3>{editingId ? 'Edit tour package' : 'Add a tour package'}</h3>

                      <div className="admin-form-grid">
                        <Field label="Tour title">
                          <input required value={form.title}
                            onChange={e => setForm({ ...form, title: e.target.value })}/>
                        </Field>
                        <Field label="Destination">
                          <input required value={form.destination}
                            onChange={e => setForm({ ...form, destination: e.target.value })}/>
                        </Field>
                        <Field label="State">
                          <input value={form.state}
                            onChange={e => setForm({ ...form, state: e.target.value })}/>
                        </Field>
                        <Field label="Category">
                          <select value={form.category}
                            onChange={e => setForm({ ...form, category: e.target.value })}>
                            {['Mountains', 'Beaches', 'Heritage', 'Nature', 'Adventure', 'Culture'].map(x =>
                              <option key={x}>{x}</option>
                            )}
                          </select>
                        </Field>
                        <Field label="Duration (days)">
                          <input required type="number" min="1" value={form.days}
                            onChange={e => setForm({ ...form, days: Number(e.target.value) })}/>
                        </Field>
                        <Field label="Price per person (₹)">
                          <input required type="number" min="0" value={form.price}
                            onChange={e => setForm({ ...form, price: Number(e.target.value) })}/>
                        </Field>
                        <Field label="Rating">
                          <input type="number" min="0" max="5" step="0.1" value={form.rating}
                            onChange={e => setForm({ ...form, rating: Number(e.target.value) })}/>
                        </Field>
                        <Field label="Image URL">
                          <input value={form.image}
                            onChange={e => setForm({ ...form, image: e.target.value })}/>
                        </Field>
                      </div>

                      <Field label="Description">
                        <textarea required rows={3} value={form.description}
                          onChange={e => setForm({ ...form, description: e.target.value })}/>
                      </Field>

                      <Field label="Highlights (separate with commas)">
                        <input value={highlightsText}
                          onChange={e => setHighlightsText(e.target.value)}/>
                      </Field>

                      <Field label="Perfect for (separate with commas)">
                        <input value={bestForText}
                          onChange={e => setBestForText(e.target.value)}/>
                      </Field>

                      <div className="admin-form-actions">
                        <button className="admin-primary" disabled={saving}>
                          {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create tour'}
                        </button>
                        <button type="button" className="admin-secondary"
                          onClick={() => setFormOpen(false)}>
                          Close
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="admin-tour-list">
                    {tours.map(tour => (
                      <div className="admin-tour-row" key={tour._id}>
                        <div>
                          <strong>{tour.title}</strong>
                          <span>{tour.destination}, {tour.state} · {money(tour.price)} · {tour.days} days</span>
                        </div>
                        <div className="admin-row-actions">
                          <button className="admin-secondary" onClick={() => startEditTour(tour)}>
                            Edit
                          </button>
                          <button className="admin-danger" onClick={() => removeTour(tour._id)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="admin-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function Field({ label, children }: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {children}
    </label>
  )
}

function BookingTable({
  bookings,
  onStatusChange
}: {
  bookings: AdminBooking[]
  onStatusChange: (id: string, status: AdminBooking['status']) => void
}) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Tour</th>
            <th>Start date</th>
            <th>Travellers</th>
            <th>Total</th>
            <th>Status</th>
            <th>Update</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map(booking => (
            <tr key={booking._id}>
              <td>
                {booking.user?.name || 'Customer'}
                <small>{booking.user?.email || ''}</small>
              </td>
              <td>{booking.tour?.title || 'Tour unavailable'}</td>
              <td>{new Date(booking.startDate).toLocaleDateString('en-IN')}</td>
              <td>{booking.travellers}</td>
              <td>{money(booking.total)}</td>
              <td>
                <span className={`admin-status ${booking.status.toLowerCase()}`}>
                  {booking.status}
                </span>
              </td>
              <td>
                <select
                  aria-label={`Update booking ${booking._id}`}
                  value={booking.status}
                  onChange={e =>
                    onStatusChange(
                      booking._id,
                      e.target.value as AdminBooking['status']
                    )
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
