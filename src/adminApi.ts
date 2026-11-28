
import type { Tour } from './data'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

async function request<T>(
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Admin request failed')
  }

  return data as T
}

export type AdminOverview = {
  totalUsers: number
  totalTours: number
  totalBookings: number
  pendingBookings: number
  confirmedBookings: number
  cancelledBookings: number
  revenue: number
}

export type AdminUser = {
  _id: string
  name: string
  email: string
  createdAt: string
}

export type AdminBooking = {
  _id: string
  user: { _id: string; name: string; email: string } | null
  tour: Tour | null
  startDate: string
  travellers: number
  total: number
  status: 'Pending' | 'Confirmed' | 'Cancelled'
  createdAt: string
}

export type TourInput = {
  title: string
  destination: string
  state: string
  category: string
  days: number
  price: number
  rating: number
  image: string
  description: string
  highlights: string[]
  bestFor: string[]
}

export const getAdminOverview = (token: string) =>
  request<AdminOverview>('/admin/overview', token)

export const getAdminUsers = (token: string) =>
  request<AdminUser[]>('/admin/users', token)

export const getAdminBookings = (token: string) =>
  request<AdminBooking[]>('/admin/bookings', token)

export const updateAdminBooking = (
  token: string,
  id: string,
  status: AdminBooking['status']
) =>
  request<AdminBooking>(`/admin/bookings/${id}/status`, token, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })

export const createAdminTour = (token: string, tour: TourInput) =>
  request<Tour>('/admin/tours', token, {
    method: 'POST',
    body: JSON.stringify(tour)
  })

export const updateAdminTour = (
  token: string,
  id: string,
  tour: TourInput
) =>
  request<Tour>(`/admin/tours/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(tour)
  })

export const deleteAdminTour = (token: string, id: string) =>
  request<{ message: string }>(`/admin/tours/${id}`, token, {
    method: 'DELETE'
  })
