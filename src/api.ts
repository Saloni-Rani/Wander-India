
import type { Tour } from './data'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

 export type User = {
  id: string
  name: string
  email: string
  role?: 'user' | 'admin'

}

export type AuthResponse = {
  token: string
  user: User
}

export type Booking = {
  _id: string
  tour: Tour
  startDate: string
  travellers: number
  total: number
  status: 'Pending' | 'Confirmed' | 'Cancelled'
  createdAt: string
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong')
  }

  return data as T
}

// Fetch all tours
export async function fetchTours(): Promise<Tour[]> {
  const response = await fetch(`${API_URL}/tours`)
  return handleResponse<Tour[]>(response)
}

// Get recommendations
export async function fetchRecommendations(
  budget: number,
  interests: string[],
  destination: string
): Promise<Tour[]> {
  const response = await fetch(`${API_URL}/recommendations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ budget, interests, destination })
  })

  return handleResponse<Tour[]>(response)
}

// Register a new user
export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  })

  return handleResponse<AuthResponse>(response)
}

// Login an existing user
export async function loginUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })

  return handleResponse<AuthResponse>(response)
}

// Get the logged-in user's profile
export async function fetchCurrentUser(token: string): Promise<User> {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  })

  return handleResponse<User>(response)
}

// Create a real booking
export async function createBooking(
  token: string,
  tourId: string,
  startDate: string,
  travellers: number
): Promise<Booking> {
  const response = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ tourId, startDate, travellers })
  })

  return handleResponse<Booking>(response)
}

// Fetch the user's bookings
export async function fetchMyBookings(token: string): Promise<Booking[]> {
  const response = await fetch(`${API_URL}/bookings/my`, {
    headers: { Authorization: `Bearer ${token}` }
  })

  return handleResponse<Booking[]>(response)
}

// Cancel a pending booking
export async function cancelBooking(
  token: string,
  bookingId: string
): Promise<Booking> {
  const response = await fetch(`${API_URL}/bookings/${bookingId}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` }
  })

  return handleResponse<Booking>(response)
}
