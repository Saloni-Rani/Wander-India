
import { useEffect, useState } from 'react'
import AdminDashboard from './AdminDashboard'
import { Link, Route, Routes, useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, Compass, MapPin, Menu, Search,
  SlidersHorizontal, Sparkles, Star, X, Clock3, CheckCircle2,
  Heart, Mountain, Palmtree
} from 'lucide-react'
import type { Tour } from './data'
import {
  fetchTours,
  fetchRecommendations,
  fetchCurrentUser,
  loginUser,
  registerUser,
  createBooking,
  fetchMyBookings,
  cancelBooking,
  type User,
  type Booking
} from './api'

const money = (n: number) => '₹' + n.toLocaleString('en-IN')

function Header({ user, onLogout }: {
  user: User | null
  onLogout: () => void
}) {
  const [open, setOpen] = useState(false)

  return <header className="header">
    <Link to="/" className="brand">
      <span className="brand-mark"><Compass size={21}/></span>
      wander<span>india.</span>
    </Link>

    <button className="mobile-menu"
      onClick={() => setOpen(!open)}
      aria-label="Toggle menu">
      {open ? <X/> : <Menu/>}
    </button>

    <nav className={open ? 'nav nav-open' : 'nav'}>
      <a href="/#explore" onClick={() => setOpen(false)}>Explore</a>
      <a href="/#why" onClick={() => setOpen(false)}>Why Wander</a>
      <a href="/#assistant" onClick={() => setOpen(false)}>Trip assistant</a>

     {user ? <>
  {user.role === 'admin' && (
    <Link to="/admin" onClick={() => setOpen(false)}>
      Admin Dashboard
    </Link>
  )}

  <Link to="/bookings" onClick={() => setOpen(false)}>
    My Bookings
  </Link>

  <button className="nav-cta" onClick={() => {
          onLogout()
          setOpen(false)
        }}>
          Logout
        </button>
      </> : (
        <Link className="nav-cta" to="/login" onClick={() => setOpen(false)}>
          Login <ArrowUpRight size={16}/>
        </Link>
      )}
    </nav>
  </header>
}

function AuthPage({ onLogin, defaultNext = '/' }: {
  onLogin: (token: string, user: User) => void
  defaultNext?: string
}) {
  const navigate = useNavigate()
  const location = useLocation()

  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const next = new URLSearchParams(location.search).get('next') || defaultNext

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = isRegister
        ? await registerUser(name, email, password)
        : await loginUser(email, password)

      onLogin(response.token, response.user)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return <main className="detail-wrap">
    <div className="booking-card" style={{ maxWidth: 460, margin: '50px auto' }}>
      <span className="eyebrow">WELCOME TO WANDER INDIA</span>
      <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
      <p>{isRegister
        ? 'Join us and start planning your next journey.'
        : 'Log in to continue your journey.'}</p>

      <form onSubmit={handleSubmit}>
        {isRegister && <>
          <label htmlFor="auth-name">Your name</label>
          <input id="auth-name" value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Enter your name" required/>
        </>}

        <label htmlFor="auth-email">Email address</label>
        <input id="auth-email" type="email" value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email" required/>

        <label htmlFor="auth-password">Password</label>
        <input id="auth-password" type="password" value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          minLength={8} required/>

        {error && <p className="empty">{error}</p>}

        <button className="match-button" type="submit" disabled={loading}>
          {loading
            ? 'Please wait...'
            : isRegister ? 'Create account' : 'Log in'}
          <ArrowRight size={16}/>
        </button>
      </form>

      <p style={{ marginTop: 20 }}>
        {isRegister ? 'Already have an account?' : "Don't have an account?"}
        {' '}
        <button className="outline-button"
          style={{ marginTop: 8 }}
          onClick={() => {
            setIsRegister(!isRegister)
            setError('')
          }}>
          {isRegister ? 'Log in' : 'Create an account'}
        </button>
      </p>
    </div>
  </main>
}

function TourCard({ tour }: { tour: Tour }) {
  return <Link to={`/tour/${tour._id}`} className="tour-card">
    <div className="tour-image">
      <img src={tour.image} alt={tour.destination}/>
      <span className="image-tag">{tour.category}</span>
      <span className="rating"><Star size={13} fill="currentColor"/> {tour.rating}</span>
    </div>
    <div className="tour-info">
      <div className="location"><MapPin size={13}/>{tour.destination}, {tour.state}</div>
      <h3>{tour.title}</h3>
      <div className="tour-meta">
        <span><Clock3 size={14}/>{tour.days} days</span>
        <span>·</span>
        <span>{tour.category}</span>
      </div>
      <div className="tour-bottom">
        <div>
          <small>Starting from</small>
          <strong>{money(tour.price)}<small> / person</small></strong>
        </div>
        <span className="round-arrow"><ArrowUpRight size={17}/></span>
      </div>
    </div>
  </Link>
}

function Assistant() {
  const [budget, setBudget] = useState('15000')
  const [vibe, setVibe] = useState('Nature')
  const [destination, setDestination] = useState('')
  const [result, setResult] = useState(false)
  const [picks, setPicks] = useState<Tour[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function findGetaway() {
    setLoading(true)
    setResult(false)
    setError('')

    try {
      const recommendations = await fetchRecommendations(
        Number(budget),
        vibe === 'Any' ? [] : [vibe],
        destination
      )
      setPicks(recommendations)
      setResult(true)
    } catch {
      setError('Could not find recommendations. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return <section className="assistant-section" id="assistant">
    <div className="assistant-copy">
      <span className="eyebrow light"><Sparkles size={14}/> YOUR TRIP, YOUR WAY</span>
      <h2>A little help finding<br/><em>your somewhere.</em></h2>
      <p>Tell us what you’re in the mood for. We’ll find a few places that feel just right.</p>
      <div className="assistant-note"><Sparkles size={17}/> Thoughtful ideas, based on your preferences.</div>
    </div>

    <div className="assistant-box">
      <div className="assistant-box-top">
        <span>✳</span>
        <div><b>Wander matchmaker</b><small>Let's find your next story</small></div>
        <span className="online-dot"/>
      </div>

      <label>What kind of trip are you dreaming of?</label>
      <div className="vibe-options">
        {['Nature', 'Adventure', 'Culture', 'Beaches', 'Relaxation', 'Any'].map(v =>
          <button key={v} className={vibe === v ? 'vibe active' : 'vibe'}
            onClick={() => { setVibe(v); setResult(false) }}>
            {v}
          </button>
        )}
      </div>

      <label htmlFor="budget">Your budget per person</label>
      <div className="budget-row">
        <span>₹</span>
        <input id="budget" type="number" min="1000" value={budget}
          onChange={e => { setBudget(e.target.value); setResult(false) }}/>
      </div>

      <label htmlFor="destination">Any destination in mind? <small>(optional)</small></label>
      <input id="destination" className="destination-input"
        placeholder="e.g. Himachal, Kerala..." value={destination}
        onChange={e => { setDestination(e.target.value); setResult(false) }}/>

      <button className="match-button" onClick={findGetaway} disabled={loading}>
        {loading ? 'Finding trips...' : 'Find my getaway'} <ArrowRight size={17}/>
      </button>

      {error && <p className="empty">{error}</p>}

      {result && <div className="match-results">
        <b>{picks.length ? `We found ${picks.length} idea${picks.length > 1 ? 's' : ''} for you` : 'No exact matches yet'}</b>
        {picks.length ? picks.map(t =>
          <Link key={t._id} to={`/tour/${t._id}`}>
            <span>{t.destination}</span>
            <strong>{money(t.price)} <ArrowUpRight size={14}/></strong>
          </Link>
        ) : <p>Try increasing your budget or choosing “Any” for trip style.</p>}
      </div>}
    </div>
  </section>
}

function Home({ tours, loading, error }: {
  tours: Tour[]
  loading: boolean
  error: string
}) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [showAll, setShowAll] = useState(false)

  const filtered = tours.filter(t =>
    (category === 'All' || t.category === category) &&
    (`${t.title} ${t.destination} ${t.state}`.toLowerCase().includes(search.toLowerCase()))
  )

  const categories = ['All', 'Mountains', 'Beaches', 'Culture', 'Adventure', 'Nature', 'Relaxation']

  return <>
    <section className="hero">
      <div className="hero-overlay"/>
      <div className="hero-content">
        <span className="eyebrow"><span className="eyebrow-line"/> MADE FOR THE CURIOUS</span>
        <h1>Find your next<br/><em>somewhere.</em></h1>
        <p>From mountain mornings to coastal sunsets —<br className="desktop"/> discover the India you haven’t met yet.</p>
        <a href="#explore" className="hero-button">Explore destinations <ArrowRight size={17}/></a>
        <div className="hero-foot">
          <span>✳ &nbsp;Curated journeys across India</span>
          <span>01 — 06 &nbsp; DESTINATIONS</span>
        </div>
      </div>
      <div className="hero-caption">THE WORLD IS WIDE. START HERE.</div>
    </section>

    <section className="intro section-wrap">
      <div>
        <span className="eyebrow"><span className="eyebrow-line"/> A DIFFERENT WAY TO WANDER</span>
        <h2>Not just places.<br/><em>Little stories waiting.</em></h2>
      </div>
      <p>India is a thousand worlds in one. We bring you closer to the moments, people and places that make every journey worth remembering.</p>
    </section>

    <section className="explore section-wrap" id="explore">
      <div className="section-heading">
        <div>
          <span className="eyebrow"><span className="eyebrow-line"/> THE GOOD PLACES</span>
          <h2>Where to <em>next?</em></h2>
        </div>
        <span className="muted-count">01 / EXPLORE INDIA</span>
      </div>

      <div className="search-tools">
        <div className="searchbox">
          <Search size={18}/>
          <input placeholder="Search a place or experience..." value={search}
            onChange={e => setSearch(e.target.value)}/>
        </div>
        <div className="category-list">
          <SlidersHorizontal size={16}/>
          {categories.map(c =>
            <button key={c} onClick={() => setCategory(c)}
              className={category === c ? 'filter active-filter' : 'filter'}>
              {c}
            </button>
          )}
        </div>
      </div>

      {loading && <p className="empty">Loading journeys...</p>}
      {error && <p className="empty">{error}</p>}

      {!loading && !error && <>
        <div className="tour-grid">
          {filtered.slice(0, showAll ? filtered.length : 4).map(t =>
            <TourCard key={t._id} tour={t}/>
          )}
        </div>
        {filtered.length === 0 && <p className="empty">No trips found. Try another destination or category.</p>}
        {filtered.length > 4 &&
          <button className="outline-button" onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show less' : 'See all journeys'} <ArrowRight size={16}/>
          </button>
        }
      </>}
    </section>

    <section className="quote-band" id="why">
      <div className="quote-mark">“</div>
      <p>We travel not to escape life,<br/>but for life not to <em>escape us.</em></p>
      <span>TAKE THE SCENIC ROUTE</span>
    </section>

    <Assistant/>

    <section className="why-section section-wrap">
      <div>
        <span className="eyebrow"><span className="eyebrow-line"/> THE WANDER PROMISE</span>
        <h2>Good trips.<br/><em>Good stories.</em></h2>
      </div>
      <div className="promise-grid">
        <div><Mountain/><h3>Made for discovery</h3><p>Journeys that take you beyond the usual checklist.</p></div>
        <div><Heart/><h3>Thoughtfully picked</h3><p>Experiences chosen for the moments that matter.</p></div>
        <div><Palmtree/><h3>Your kind of travel</h3><p>Find a pace, place and plan that feels like you.</p></div>
      </div>
    </section>

    <footer>
      <Link to="/" className="brand"><span className="brand-mark"><Compass size={20}/></span> wander<span>india.</span></Link>
      <span>Made for the curious. © 2026 Wander India</span>
      <a href="#explore">Back to top ↑</a>
    </footer>
  </>
}

function TourDetail({ tours, loading, error, token }: {
  tours: Tour[]
  loading: boolean
  error: string
  token: string | null
}) {
  const { id } = useParams()
  const navigate = useNavigate()
  const tour = tours.find(t => t._id === id)

  const [date, setDate] = useState('')
  const [people, setPeople] = useState(2)
  const [done, setDone] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingError, setBookingError] = useState('')

  async function handleBooking() {
    if (!date) {
      setBookingError('Please select your preferred start date.')
      return
    }

    if (!token) {
      navigate(`/login?next=${encodeURIComponent(`/tour/${id}`)}`)
      return
    }

    if (!tour) return

    setBookingLoading(true)
    setBookingError('')
    setDone(false)

    try {
      await createBooking(token, tour._id, date, people)
      setDone(true)
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Could not create your booking.'
      )
    } finally {
      setBookingLoading(false)
    }
  }

  if (loading) return <main className="detail-wrap"><h2>Loading trip...</h2></main>
  if (error) return <main className="detail-wrap"><p>{error}</p><Link to="/">Back home</Link></main>
  if (!tour) return <main className="detail-wrap"><h2>Trip not found</h2><Link to="/">Back home</Link></main>

  return <main className="detail-wrap">
    <Link to="/" className="back-link">← Back to journeys</Link>

    <div className="detail-hero">
      <img src={tour.image} alt={tour.destination}/>
      <div>
        <span className="eyebrow"><span className="eyebrow-line"/> {tour.category.toUpperCase()} JOURNEY</span>
        <h1>{tour.title}</h1>
        <p><MapPin size={16}/>{tour.destination}, {tour.state}</p>
        <p>{tour.description}</p>
        <div className="detail-stats">
          <span><Star size={15} fill="currentColor"/> {tour.rating} guest rating</span>
          <span><Clock3 size={15}/>{tour.days} days</span>
        </div>
      </div>
    </div>

    <div className="detail-columns">
      <section>
        <h2>The little details</h2>
        <p>{tour.description}</p>

        <h3>Highlights</h3>
        <ul className="highlights">
          {tour.highlights.map(h => <li key={h}><CheckCircle2 size={17}/>{h}</li>)}
        </ul>

        <h3>Perfect for</h3>
        <div className="vibe-options">
          {tour.bestFor.map(x => <span className="vibe" key={x}>{x}</span>)}
        </div>
      </section>

      <aside className="booking-card">
        <span className="eyebrow">YOUR GETAWAY</span>
        <div className="price">{money(tour.price)} <small>/ person</small></div>

        <label htmlFor="date">Preferred start date</label>
        <input
          id="date"
          type="date"
          value={date}
          onChange={e => {
            setDate(e.target.value)
            setBookingError('')
          }}
          min={new Date().toISOString().slice(0, 10)}
        />

        <label htmlFor="people">Travellers</label>
        <div className="people-control">
          <button onClick={() => setPeople(Math.max(1, people - 1))}>−</button>
          <b>{people}</b>
          <button onClick={() => setPeople(Math.min(12, people + 1))}>+</button>
        </div>

        <div className="total">
          <span>Estimated total</span>
          <b>{money(tour.price * people)}</b>
        </div>

        <button
          className="match-button"
          onClick={handleBooking}
          disabled={bookingLoading}
        >
          {bookingLoading ? 'Submitting...' : 'Request to book'}
          <ArrowRight size={16}/>
        </button>

        {bookingError && <p className="empty">{bookingError}</p>}

        {done && <p className="success">
          <CheckCircle2 size={16}/>
          Booking request submitted successfully! Check My Bookings for its status.
        </p>}

        <small className="fine-print">No payment is collected on this demo website.</small>
      </aside>
    </div>
  </main>
}

function MyBookings({ token }: { token: string }) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMyBookings(token)
      .then(data => setBookings(data))
      .catch(err => {
        setError(err instanceof Error ? err.message : 'Unable to load bookings.')
      })
      .finally(() => setLoading(false))
  }, [token])

  async function handleCancel(bookingId: string) {
    const confirmed = window.confirm('Are you sure you want to cancel this booking?')

    if (!confirmed) return

    try {
      await cancelBooking(token, bookingId)

      setBookings(previous =>
        previous.map(booking =>
          booking._id === bookingId
            ? { ...booking, status: 'Cancelled' }
            : booking
        )
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking.')
    }
  }

  return <main className="detail-wrap">
    <div className="section-heading">
      <div>
        <span className="eyebrow">YOUR TRAVEL JOURNEY</span>
        <h2>My <em>Bookings</em></h2>
      </div>
    </div>

    {loading && <p className="empty">Loading your bookings...</p>}
    {error && <p className="empty">{error}</p>}

    {!loading && !error && bookings.length === 0 && (
      <div className="booking-card">
        <h3>No bookings yet</h3>
        <p>Your next adventure is waiting for you.</p>
        <Link to="/" className="match-button">
          Explore journeys <ArrowRight size={16}/>
        </Link>
      </div>
    )}

    <div className="tour-grid">
      {bookings.map(booking => (
        <div className="tour-card" key={booking._id}>
          {booking.tour && (
            <>
              <div className="tour-image">
                <img
                  src={booking.tour.image}
                  alt={booking.tour.destination}
                />
              </div>

              <div className="tour-info">
                <h3>{booking.tour.title}</h3>

                <p className="location">
                  <MapPin size={13}/>
                  {booking.tour.destination}, {booking.tour.state}
                </p>

                <p>Start date: {new Date(booking.startDate).toLocaleDateString('en-IN')}</p>
                <p>Travellers: {booking.travellers}</p>
                <p>Total: <strong>{money(booking.total)}</strong></p>
                <p>Status: <strong>{booking.status}</strong></p>

                {booking.status === 'Pending' && (
                  <button
                    className="outline-button"
                    onClick={() => handleCancel(booking._id)}
                  >
                    Cancel booking
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  </main>
}

export default function App() {
  const [tours, setTours] = useState<Tour[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('wander_token')
  )

  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    fetchTours()
      .then(data => setTours(data))
      .catch(() => setError('Unable to load tours. Please check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  // Restore the login session after a page refresh
  useEffect(() => {
    if (!token) {
      setUser(null)
      return
    }

    fetchCurrentUser(token)
      .then(currentUser => setUser(currentUser))
      .catch(() => {
        localStorage.removeItem('wander_token')
        setToken(null)
        setUser(null)
      })
  }, [token])

  function handleLogin(newToken: string, loggedInUser: User) {
    localStorage.setItem('wander_token', newToken)
    setToken(newToken)
    setUser(loggedInUser)
  }

  function handleLogout() {
    localStorage.removeItem('wander_token')
    setToken(null)
    setUser(null)
  }

  return <>
    <Header user={user} onLogout={handleLogout}/>

    <Routes>
      <Route
        path="/"
        element={
          <Home tours={tours} loading={loading} error={error}/>
        }
      />

      <Route
        path="/tour/:id"
        element={
          <TourDetail
            tours={tours}
            loading={loading}
            error={error}
            token={token}
          />
        }
      />

      <Route
        path="/login"
        element={
          <AuthPage onLogin={handleLogin}/>
        }
      />

      <Route
        path="/bookings"
        element={
          token
            ? <MyBookings token={token}/>
            : <AuthPage onLogin={handleLogin}/>
        }
      />

      <Route
        path="/admin"
        element={
          token
            ? <AdminDashboard token={token}/>
            : <AuthPage
                onLogin={handleLogin}
                defaultNext="/admin"
              />
        }
      />
    </Routes>
  </>
}
