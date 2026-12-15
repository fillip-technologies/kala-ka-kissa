import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { listOrders } from '../../api/commerce'
import { myEventBookings } from '../../api/eventBookings'
import { getRequestOptions, getRequestTypes, listMyRequests } from '../../api/requests'
import { useAuth } from '../../context/useAuth'
import { getRoleRequest, requestRoleSwitch, uploadKycImage } from '../../api/creator'
import { Alert, StatusBadge, btnGhost, btnPrimary } from '../shop/shopShared'
import { inr } from '../shop/shopUtils'
import CreatorStudioSection from './CreatorStudioSection'
import MyRequestsSection from './MyRequestsSection'
import RequestFormSection from './RequestFormSection'
import EventBookingsSection from './EventBookingsSection'
import { REQUEST_STATUS_META, formatIndiaDateTime } from './requestHelpers'

const ROLE_LABEL = { buyer: 'Art lover', artist: 'Artist', organiser: 'Organiser' }
const VALID_TABS = ['overview', 'submit', 'studio', 'requests', 'orders', 'events', 'details']
const PAGE_SIZE = 10

const shortRef = (value = '') => {
  const clean = String(value).replace(/^KKK-(REQ-|EVT-)?/i, '')
  return clean ? `#${clean.slice(0, 8).toUpperCase()}` : '—'
}

const initialsOf = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .slice(0, 2)
    .join('') || 'U'

const BASE_TAB_ITEMS = [
  { key: 'overview', label: 'Dashboard Overview', icon: 'M3 11 12 4l9 7M5 10v10h14V10' },
  { key: 'submit', label: 'Submit a Request', icon: 'M12 5v14M5 12h14' },
  { key: 'studio', label: 'Creator Studio', creatorOnly: true, icon: 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6l-4.9 2.6.9-5.5-4-3.9L9.5 8 12 3z' },
  { key: 'requests', label: 'My Requests', icon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2' },
  { key: 'orders', label: 'My Orders', icon: 'M6 7h12l1 12H5L6 7zM9 7a3 3 0 0 1 6 0' },
  { key: 'events', label: 'Event Bookings', icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
  { key: 'details', label: 'Account Details', icon: 'M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm7 8a7 7 0 0 0-14 0' },
]

function SummaryCard({ label, count, hint, accent = 'border-t-[#E8DDCF]', onClick }) {
  const interactive = typeof onClick === 'function'
  const Tag = interactive ? 'button' : 'div'
  return (
    <Tag
      {...(interactive ? { type: 'button', onClick } : {})}
      className={`group rounded-2xl border border-[#E8DDCF] border-t-[3px] ${accent} bg-white px-5 py-5 text-left shadow-[0_6px_22px_-16px_rgba(34,28,25,0.28)] transition-all ${
        interactive ? 'hover:border-[#904528]/55 hover:shadow-[0_14px_30px_-18px_rgba(144,69,40,0.35)] hover:-translate-y-0.5 cursor-pointer' : ''
      }`}
    >
      <p className="font-master-body text-[12px] font-semibold tracking-wide text-[#6B615B]">{label}</p>
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <p className="font-master-body font-bold text-[1.9rem] leading-none text-[#1C1613] tabular-nums">
          {count === null || count === undefined ? '—' : count}
        </p>
        {interactive && (
          <span className="text-[12px] font-semibold text-[#904528] opacity-0 group-hover:opacity-100 transition-opacity">
            View →
          </span>
        )}
      </div>
      {hint && <p className="mt-2 text-[12.5px] text-[#8C7F76] leading-snug">{hint}</p>}
    </Tag>
  )
}

/**
 * Logged-in Customer Dashboard (/account).
 * Sections: Overview, Submit New Request, My Requests, My Orders, Account Details.
 */
export default function AccountDashboardPage() {
  const { user, phone, ready, isLoggedIn, logOut, clearSession, refreshUser, savePhone } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const rawTab = searchParams.get('tab') || 'overview'
  const activeTab = VALID_TABS.includes(rawTab) ? rawTab : 'overview'
  const urlStatus = searchParams.get('status') || ''
  const urlTypeId = searchParams.get('typeId') || ''

  const [sessionExpired, setSessionExpired] = useState(false)
  const [phoneInput, setPhoneInput] = useState('')
  const [phoneBusy, setPhoneBusy] = useState(false)
  const [phoneError, setPhoneError] = useState('')
  const [phoneMessage, setPhoneMessage] = useState('')

  const [roleRequest, setRoleRequest] = useState(null)
  const [roleSwitchForm, setRoleSwitchForm] = useState({
    requestedRole: 'artist',
    fullName: '',
    aadharNumber: '',
    panNumber: '',
    companyName: '',
    gstNumber: '',
    phone: '',
    address: '',
    aadharImage: '',
    panImage: '',
    note: '',
  })
  const [kycUploadBusy, setKycUploadBusy] = useState({ aadharImage: false, panImage: false })
  const [roleSwitchBusy, setRoleSwitchBusy] = useState(false)
  const [roleSwitchError, setRoleSwitchError] = useState('')
  const [roleSwitchMessage, setRoleSwitchMessage] = useState('')
  const [types, setTypes] = useState([])
  const [typesLoading, setTypesLoading] = useState(true)
  const [typesError, setTypesError] = useState('')
  const [typesReload, setTypesReload] = useState(0)

  const [options, setOptions] = useState({ categories: { painting: [], craft: [] }, artists: [] })
  const [optionsLoading, setOptionsLoading] = useState(true)
  const [optionsError, setOptionsError] = useState('')
  const [optionsReload, setOptionsReload] = useState(0)

  const [summary, setSummary] = useState({
    totalRequests: null,
    pendingRequests: null,
    approvedRequests: null,
    rejectedRequests: null,
    recentRequests: [],
    totalOrders: null,
    recentOrders: [],
    totalEventBookings: null,
    recentEventBookings: [],
  })
  const [summaryLoading, setSummaryLoading] = useState(true)
  const [summaryError, setSummaryError] = useState('')
  const [refreshToken, setRefreshToken] = useState(0)

  // Paginated orders list for the "My Orders" tab (reuses existing listOrders API)
  const [ordersPage, setOrdersPage] = useState(1)
  const [ordersData, setOrdersData] = useState(null)
  const [ordersError, setOrdersError] = useState('')

  const handleUnauthorized = useCallback(() => {
    setSessionExpired(true)
  }, [])

  // Load active request types (public)
  useEffect(() => {
    let live = true
    getRequestTypes()
      .then((rows) => {
        if (!live) return
        setTypes(rows)
        setTypesError('')
      })
      .catch((err) => {
        if (live) setTypesError(err.message || 'Could not load request types.')
      })
      .finally(() => {
        if (live) setTypesLoading(false)
      })
    return () => {
      live = false
    }
  }, [typesReload])

  // Load active categories & artists (authenticated)
  useEffect(() => {
    if (!isLoggedIn) return undefined
    let live = true
    getRequestOptions()
      .then((res) => {
        if (!live) return
        setOptions(res)
        setOptionsError('')
      })
      .catch((err) => {
        if (!live) return
        if (err.status === 401) setSessionExpired(true)
        setOptionsError(err.message || 'Could not load form options.')
      })
      .finally(() => {
        if (live) setOptionsLoading(false)
      })
    return () => {
      live = false
    }
  }, [isLoggedIn, optionsReload])

  // Load exact authenticated totals for dashboard summary cards (never extrapolating from page rows).
  useEffect(() => {
    if (!isLoggedIn) return undefined
    let live = true
    Promise.all([
      listMyRequests({ page: 1 }),
      listMyRequests({ status: 'PENDING', page: 1 }),
      listMyRequests({ status: 'APPROVED', page: 1 }),
      listMyRequests({ status: 'REJECTED', page: 1 }),
      listOrders(1),
      myEventBookings(1),
    ])
      .then(([allReq, pendingReq, approvedReq, rejectedReq, ordersRes, eventsRes]) => {
        if (!live) return
        setSummary({
          totalRequests: allReq.total ?? 0,
          pendingRequests: pendingReq.total ?? 0,
          approvedRequests: approvedReq.total ?? 0,
          rejectedRequests: rejectedReq.total ?? 0,
          recentRequests: (allReq.rows || []).slice(0, 5),
          totalOrders: ordersRes.total ?? 0,
          recentOrders: (ordersRes.rows || []).slice(0, 5),
          totalEventBookings: eventsRes.total ?? 0,
          recentEventBookings: (eventsRes.rows || []).slice(0, 5),
        })
        setSummaryError('')
      })
      .catch((err) => {
        if (!live) return
        if (err.status === 401) setSessionExpired(true)
        setSummaryError(err.message || 'Could not load dashboard summary.')
      })
      .finally(() => {
        if (live) setSummaryLoading(false)
      })
    return () => {
      live = false
    }
  }, [isLoggedIn, refreshToken])

  // Load paginated orders when My Orders tab is open
  useEffect(() => {
    if (!isLoggedIn || activeTab !== 'orders') return undefined
    let live = true
    listOrders(ordersPage)
      .then((d) => {
        if (!live) return
        setOrdersData(d)
        setOrdersError('')
      })
      .catch((err) => {
        if (!live) return
        if (err.status === 401) setSessionExpired(true)
        setOrdersError(err.message || 'Could not load orders.')
      })
    return () => {
      live = false
    }
  }, [isLoggedIn, activeTab, ordersPage, refreshToken])

  const collaborationTypes = useMemo(
    () => types.filter((t) => t.kind === 'COLLABORATION'),
    [types]
  )

  const goToTab = (tab, extraParams = {}) => {
    const next = new URLSearchParams()
    next.set('tab', tab)
    for (const [k, v] of Object.entries(extraParams)) {
      if (v) next.set(k, String(v))
    }
    setSearchParams(next)
  }

  const refreshDashboard = useCallback(() => {
    setRefreshToken((v) => v + 1)
  }, [])

  const isCreatorRole = user?.role === 'artist' || user?.role === 'organiser'
  const tabItems = useMemo(
    () => BASE_TAB_ITEMS.filter((item) => !item.creatorOnly || isCreatorRole),
    [isCreatorRole]
  )

  useEffect(() => {
    setPhoneInput(phone || '')
    setRoleSwitchForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user?.name || '',
      phone: prev.phone || phone || '',
    }))
  }, [phone, user?.name])

  useEffect(() => {
    if (!isLoggedIn) return
    let active = true
    getRoleRequest()
      .then((res) => active && setRoleRequest(res.request || null))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isLoggedIn, refreshToken, user?.role])

  if (!ready) {
    return (
      <main className="w-full font-master-body bg-[#FAFAF7] pt-36 sm:pt-44 pb-24 min-h-[75vh]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#904528]">Member Portal</p>
          <p className="mt-2 font-master-body font-semibold text-xl text-[#1C1613]">Loading your account…</p>
        </div>
      </main>
    )
  }
  if (!isLoggedIn) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    )
  }

  async function handlePhoneSave(e) {
    e.preventDefault()
    setPhoneError('')
    setPhoneMessage('')
    setPhoneBusy(true)
    try {
      const res = await savePhone(phoneInput)
      setPhoneMessage(res.message || 'Phone number updated.')
    } catch (err) {
      if (err.status === 401) {
        handleUnauthorized()
        return
      }
      setPhoneError(err.message || 'Could not save phone number.')
    } finally {
      setPhoneBusy(false)
    }
  }

  async function handleKycFileUpload(field, file) {
    if (!file) return
    setRoleSwitchError('')
    setKycUploadBusy((p) => ({ ...p, [field]: true }))
    try {
      const path = await uploadKycImage(field, file)
      if (!path) throw new Error('Image upload failed')
      setRoleSwitchForm((p) => ({ ...p, [field]: path }))
    } catch (err) {
      setRoleSwitchError(err.message || 'Could not upload document image.')
    } finally {
      setKycUploadBusy((p) => ({ ...p, [field]: false }))
    }
  }

  async function handleRoleSwitchSubmit(e) {
    e.preventDefault()
    setRoleSwitchError('')
    setRoleSwitchMessage('')
    setRoleSwitchBusy(true)
    try {
      const res = await requestRoleSwitch(roleSwitchForm)
      setRoleRequest(res.request || null)
      setRoleSwitchMessage(res.message || 'Profile switch & KYC verification submitted.')
    } catch (err) {
      if (err.status === 401) {
        handleUnauthorized()
        return
      }
      setRoleSwitchError(err.message || 'Could not submit profile switch request.')
    } finally {
      setRoleSwitchBusy(false)
    }
  }

  async function handleCheckApprovalStatus() {
    setRoleSwitchError('')
    setRoleSwitchMessage('')
    const [freshUser, roleRes] = await Promise.all([
      refreshUser(),
      getRoleRequest().catch(() => ({ request: null })),
    ])
    setRoleRequest(roleRes.request || null)
    if (freshUser?.role && freshUser.role !== 'buyer') {
      setRoleSwitchMessage(`Your profile is now approved as ${ROLE_LABEL[freshUser.role] || freshUser.role}. Creator Studio is unlocked!`)
    } else if (roleRes.request?.status === 'PENDING') {
      setRoleSwitchMessage('Your profile switch request is still awaiting admin review.')
    }
  }

  const ordersRows = ordersData?.rows || []
  const ordersTotalPages = ordersData ? Math.max(1, Math.ceil(ordersData.total / PAGE_SIZE)) : 1
  const countBadge = {
    requests: summary.totalRequests,
    orders: summary.totalOrders,
    events: summary.totalEventBookings,
  }

  return (
    <main className="w-full font-master-body bg-[#FAFAF7] pt-36 sm:pt-44 pb-24 min-h-[75vh]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Session expired banner */}
        {sessionExpired && (
          <div className="mb-6 rounded-2xl border border-[#F0C9C2] bg-[#FDF3F1] p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[14px] text-[#9B2C22]">
              Your login session expired or changed. Log in again to continue managing your requests and orders.
            </p>
            <button
              type="button"
              onClick={() => {
                clearSession()
                navigate('/login', { state: { from: location.pathname + location.search } })
              }}
              className={btnPrimary}
            >
              Log in again
            </button>
          </div>
        )}

        {/* Executive Account Header */}
        <header className="rounded-3xl border border-[#E8DDCF] bg-white px-6 py-6 sm:px-8 sm:py-7 shadow-[0_12px_32px_-24px_rgba(34,28,25,0.28)] flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="grid place-items-center w-14 h-14 rounded-2xl bg-[#904528] text-white font-master-body font-bold text-lg shrink-0 shadow-sm">
              {initialsOf(user.name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#904528]">
                  Member Portal
                </p>
                <span className="px-2.5 py-0.5 rounded-full bg-[#904528]/10 text-[#904528] text-[11px] font-semibold">
                  {ROLE_LABEL[user.role] || user.role}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E8F3EA] text-[#2E6B3A] text-[11px] font-semibold">
                  {user.status}
                </span>
              </div>
              <h1 className="mt-1 font-master-heading text-2xl sm:text-3xl text-[#1C1613] truncate">
                Welcome, {user.name}
              </h1>
              <p className="text-[13.5px] text-[#6B615B] truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => goToTab('submit')}
              className={btnPrimary}
            >
              + Submit new request
            </button>
            <button
              type="button"
              onClick={logOut}
              className={`${btnGhost} text-[#B4362F]`}
            >
              Log out
            </button>
          </div>
        </header>

        {/* Mobile / Tablet pill navigation */}
        <nav aria-label="Account sections mobile" className="lg:hidden mt-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabItems.map(({ key, label }) => {
            const active = activeTab === key
            const count = countBadge[key]
            return (
              <button
                key={key}
                type="button"
                onClick={() => goToTab(key)}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13.5px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#221C19] text-white shadow-sm'
                    : 'bg-white border border-[#E8DDCF] text-[#3D3531] hover:border-[#904528]/50'
                }`}
              >
                <span>{label}</span>
                {count !== null && count !== undefined && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${active ? 'bg-white/20 text-white' : 'bg-[#F5EFE6] text-[#6B615B]'}`}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Portal Grid: Left Sidebar on Desktop + Main Workspace */}
        <div className="mt-7 grid gap-8 lg:grid-cols-[250px_1fr] items-start">
          <aside className="hidden lg:block sticky top-28">
            <nav aria-label="Account sections" className="rounded-2xl border border-[#E8DDCF] bg-white p-3 space-y-1 shadow-[0_8px_24px_-20px_rgba(34,28,25,0.28)]">
              {tabItems.map(({ key, label, icon }) => {
                const active = activeTab === key
                const count = countBadge[key]
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => goToTab(key)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[14px] font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#221C19] text-white shadow-sm'
                        : 'text-[#3D3531] hover:bg-[#FAF6F0] hover:text-[#904528]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                        <path d={icon} />
                      </svg>
                      <span className="truncate">{label}</span>
                    </span>
                    {count !== null && count !== undefined && (
                      <span className={`px-2 py-0.5 rounded-full text-[11.5px] tabular-nums ${active ? 'bg-white/20 text-white' : 'bg-[#F5EFE6] text-[#6B615B]'}`}>
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </aside>

          {/* Active tab content */}
          <div className="min-w-0">
        {activeTab === 'events' && <EventBookingsSection />}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {summaryError && (
              <div className="space-y-3">
                <Alert>{summaryError}</Alert>
                <button
                  type="button"
                  onClick={() => {
                    setSummaryLoading(true)
                    refreshDashboard()
                  }}
                  className={btnGhost}
                >
                  Retry loading summary
                </button>
              </div>
            )}

            {/* Summary counts (using exact backend total counts) */}
            <section aria-labelledby="dash-summary-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h2 id="dash-summary-heading" className="font-master-body font-bold text-xl text-[#1C1613]">
                  Activity summary
                </h2>
                {summaryLoading && <span className="text-[13px] text-[#8C7F76]">Updating…</span>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <SummaryCard
                  label="Pending requests"
                  count={summary.pendingRequests}
                  hint="Awaiting individual review"
                  accent="border-t-[#D48D3B]"
                  onClick={() => goToTab('requests', { status: 'PENDING' })}
                />
                <SummaryCard
                  label="Approved requests"
                  count={summary.approvedRequests}
                  hint="Approved & live in shop"
                  accent="border-t-[#2E6B3A]"
                  onClick={() => goToTab('requests', { status: 'APPROVED' })}
                />
                <SummaryCard
                  label="Rejected requests"
                  count={summary.rejectedRequests}
                  hint="Includes admin review notes"
                  accent="border-t-[#B4362F]"
                  onClick={() => goToTab('requests', { status: 'REJECTED' })}
                />
                <SummaryCard
                  label="Total requests"
                  count={summary.totalRequests}
                  hint="All submission types"
                  accent="border-t-[#904528]"
                  onClick={() => goToTab('requests')}
                />
                <SummaryCard
                  label="Event bookings"
                  count={summary.totalEventBookings}
                  hint="Tickets & passes"
                  accent="border-t-[#904528]"
                  onClick={() => goToTab('events')}
                />
                <SummaryCard
                  label="Total orders"
                  count={summary.totalOrders}
                  hint="Shop orders & bookings"
                  accent="border-t-[#221C19]"
                  onClick={() => goToTab('orders')}
                />
              </div>

              <p className="mt-4 text-[13px] text-[#6B615B]">
                Every new request starts as <strong className="text-[#221C19]">Pending</strong> and is reviewed
                individually. Approved artwork sale requests are published to Shop Paintings or Shop Crafts where you
                can update their price and stock; artist bookings and collaborations remain review records handled by
                our team.
              </p>
            </section>

            {/* Quick Collaboration & Request Types shortcut */}
            {collaborationTypes.length > 0 && (
              <section className="rounded-2xl border border-[#E8DDCF] bg-[#FAF6F0] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#904528]">
                    Collaborations
                  </p>
                  <p className="mt-1 font-master-body font-bold text-lg text-[#1C1613]">
                    Track or propose a brand collaboration
                  </p>
                  <p className="mt-0.5 text-[13.5px] text-[#6B615B]">
                    Check the status of your collaboration requests or submit a new partnership proposal.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => goToTab('requests', { typeId: collaborationTypes[0].id })}
                    className={btnGhost}
                  >
                    Collaboration status
                  </button>
                  <button
                    type="button"
                    onClick={() => goToTab('submit')}
                    className={btnPrimary}
                  >
                    New proposal
                  </button>
                </div>
              </section>
            )}

            {/* Recent requests & recent orders side by side */}
            <div className="grid gap-6 lg:grid-cols-2 items-stretch">
              <section className="rounded-2xl border border-[#E8DDCF] bg-white p-6 flex flex-col">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#EDE6DA]">
                  <h2 className="font-master-body font-bold text-lg text-[#1C1613]">Recent requests</h2>
                  <button
                    type="button"
                    onClick={() => goToTab('requests')}
                    className="text-[13px] font-semibold text-[#904528] hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                {summary.recentRequests.length ? (
                  <ul className="divide-y divide-[#EDE6DA]">
                    {summary.recentRequests.map((req) => {
                      const [label, cls] = REQUEST_STATUS_META[req.status] || [
                        req.status,
                        'bg-[#F3EEEA] text-[#7A6E66]',
                      ]
                      return (
                        <li key={req.id} className="py-4 flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[15px] text-[#221C19] truncate">{req.title}</p>
                            <p className="mt-0.5 text-[12.5px] text-[#8C7F76]">
                              {req.typeSnapshot?.name} · {formatIndiaDateTime(req.createdAt)}
                              {req.status === 'APPROVED' && req.listing
                                ? ` · Live in Shop (₹${Number(req.listing.price).toLocaleString('en-IN')}, ${req.listing.availableStock} left)`
                                : ''}
                            </p>
                          </div>
                          <span className={`shrink-0 whitespace-nowrap px-3 py-1 rounded-full text-[11.5px] font-semibold tracking-wide ${cls}`}>
                            {label}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <div className="py-6">
                    <p className="text-[14px] text-[#6B615B]">No requests submitted yet.</p>
                    <button
                      type="button"
                      onClick={() => goToTab('submit')}
                      className={`${btnGhost} mt-4`}
                    >
                      Submit your first request
                    </button>
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-[#E8DDCF] bg-white p-6 flex flex-col">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#EDE6DA]">
                  <h2 className="font-master-body font-bold text-lg text-[#1C1613]">Recent orders</h2>
                  <button
                    type="button"
                    onClick={() => goToTab('orders')}
                    className="text-[13px] font-semibold text-[#904528] hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                {summary.recentOrders.length ? (
                  <ul className="divide-y divide-[#EDE6DA]">
                    {summary.recentOrders.map((order) => (
                      <li key={order.id} className="py-4">
                        <Link
                          to={`/orders/${order.id}`}
                          className="flex items-center justify-between gap-3 group hover:text-[#904528]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[14.5px] text-[#221C19] group-hover:text-[#904528] truncate">
                              Order <span title={order.number} className="font-mono text-[13px] text-[#6B615B]">{shortRef(order.number)}</span>
                            </p>
                            <p className="mt-0.5 text-[12.5px] text-[#8C7F76]">
                              {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}{' '}
                              · <span className="font-medium text-[#3D3531]">{inr(order.total)}</span>
                            </p>
                          </div>
                          <StatusBadge status={order.status} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="py-6">
                    <p className="text-[14px] text-[#6B615B]">No shop orders placed yet.</p>
                    <Link to="/paintings" className={`${btnGhost} mt-4`}>
                      Explore paintings
                    </Link>
                  </div>
                )}
              </section>
            </div>

            {/* Recent booked events */}
            <section className="rounded-2xl border border-[#E8DDCF] bg-white p-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#EDE6DA]">
                <h2 className="font-master-body font-bold text-lg text-[#1C1613]">Recent event bookings</h2>
                <button
                  type="button"
                  onClick={() => goToTab('events')}
                  className="text-[13px] font-semibold text-[#904528] hover:underline cursor-pointer"
                >
                  View all →
                </button>
              </div>
              {summary.recentEventBookings.length ? (
                <ul className="divide-y divide-[#EDE6DA]">
                  {summary.recentEventBookings.map((booking) => {
                    const item = booking.items?.[0]
                    return (
                      <li key={booking.id} className="py-3.5">
                        <Link
                          to={`/orders/${booking.id}`}
                          className="flex flex-wrap items-center justify-between gap-3 hover:text-[#904528]"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[#221C19] truncate">
                              {item?.title || `Booking ${booking.number}`}
                            </p>
                            <p className="text-[12.5px] text-[#8C7F76]">
                              {item?.event?.startDate ? `${item.event.startDate} · ` : ''}
                              {item?.qty || 1} {(item?.qty || 1) === 1 ? 'ticket' : 'tickets'} ·{' '}
                              {Number(booking.total) === 0 ? 'Free entry' : inr(booking.total)}
                            </p>
                          </div>
                          <StatusBadge status={booking.status} />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <div className="py-5">
                  <p className="text-[14px] text-[#6B615B]">You have not booked any exhibitions or workshops yet.</p>
                  <Link to="/events" className={`${btnGhost} mt-3`}>
                    Browse Exhibitions &amp; Events
                  </Link>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'studio' && (
          isCreatorRole ? (
            <CreatorStudioSection userRole={user.role} onUnauthorized={handleUnauthorized} />
          ) : (
            <div className="rounded-2xl border border-[#E8DDCF] bg-white p-6 sm:p-8 max-w-2xl space-y-4">
              <h2 className="font-master-body font-bold text-xl text-[#1C1613]">Creator Studio locked</h2>
              <p className="text-[14px] text-[#6B615B]">
                Only approved Artist and Organiser profiles can publish Artist Profiles, Stories, Street Podcasts, or Events.
                You can request a profile switch from Account Details.
              </p>
              <button type="button" onClick={() => goToTab('details')} className={btnPrimary}>
                Go to Account Details →
              </button>
            </div>
          )
        )}

        {activeTab === 'submit' && (
          <RequestFormSection
            types={types}
            typesLoading={typesLoading}
            typesError={typesError}
            onReloadTypes={() => {
              setTypesLoading(true)
              setTypesReload((v) => v + 1)
            }}
            options={options}
            optionsLoading={optionsLoading}
            optionsError={optionsError}
            onReloadOptions={() => {
              setOptionsLoading(true)
              setOptionsReload((v) => v + 1)
            }}
            onCreated={refreshDashboard}
            onUnauthorized={handleUnauthorized}
            onGoToRequests={() => goToTab('requests')}
          />
        )}

        {activeTab === 'requests' && (
          <MyRequestsSection
            key={`${urlStatus}-${urlTypeId}`}
            activeTypes={types}
            options={options}
            refreshToken={refreshToken}
            initialStatus={urlStatus}
            initialTypeId={urlTypeId}
            onUnauthorized={handleUnauthorized}
            onCancelled={refreshDashboard}
            onStartNew={() => goToTab('submit')}
          />
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-master-body font-bold text-xl text-[#1C1613]">My orders</h2>
              <p className="mt-1 text-[14px] text-[#6B615B]">
                Select any order to view items, payment status, tracking, or cancellation options.
              </p>
            </div>

            {ordersError && <Alert>{ordersError}</Alert>}
            {!ordersData && !ordersError && <p className="text-[#8C7F76]">Loading your orders…</p>}

            {ordersData && !ordersRows.length && (
              <div className="rounded-2xl border border-[#E8DDCF] bg-white p-8">
                <p className="text-[#6B615B]">You haven’t ordered anything yet.</p>
                <Link to="/paintings" className={`${btnPrimary} mt-5`}>
                  Start shopping
                </Link>
              </div>
            )}

            {ordersRows.length > 0 && (
              <div className="rounded-2xl border border-[#E8DDCF] bg-white overflow-hidden">
                <ul className="divide-y divide-[#EDE6DA]">
                  {ordersRows.map((o) => {
                    const firstTitle = o.items?.[0]?.title
                    return (
                      <li key={o.id}>
                        <Link
                          to={`/orders/${o.id}`}
                          className="flex flex-wrap items-center gap-4 p-5 hover:bg-[#FAF6F0] transition-colors"
                        >
                          <div className="flex -space-x-2 shrink-0">
                            {o.items.slice(0, 3).map((it) =>
                              it.image ? (
                                <img
                                  key={it.id}
                                  src={it.image}
                                  alt=""
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none'
                                  }}
                                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-[#FFFDF9] bg-[#F5EFE6]"
                                />
                              ) : (
                                <div
                                  key={it.id}
                                  className="grid place-items-center w-12 h-12 rounded-xl bg-[#F5EFE6] text-[#904528] ring-2 ring-[#FFFDF9]"
                                >
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                    <path d="M6 7h12l1 12H5L6 7zM9 7a3 3 0 0 1 6 0" />
                                  </svg>
                                </div>
                              )
                            )}
                          </div>
                          <div className="flex-1 min-w-[12rem]">
                            <div className="flex flex-wrap items-center gap-2">
                              <span title={o.number} className="px-2 py-0.5 rounded-md bg-[#F5EFE6] font-mono text-[11.5px] font-semibold text-[#6B615B]">
                                {shortRef(o.number)}
                              </span>
                              <p className="font-semibold text-[15px] text-[#1C1613] truncate">
                                {firstTitle || `Order ${shortRef(o.number)}`}
                              </p>
                            </div>
                            <p className="mt-1 text-[13px] text-[#6B615B]">
                              {new Date(o.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}{' '}
                              · {o.items.length} {o.items.length === 1 ? 'item' : 'items'}
                            </p>
                          </div>
                          <StatusBadge status={o.status} />
                          <p className="w-24 text-right font-bold text-[15px] text-[#1C1613] tabular-nums">{inr(o.total)}</p>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
                {ordersTotalPages > 1 && (
                  <div className="flex items-center justify-between px-5 py-4 border-t border-[#EDE6DA] text-[13.5px] text-[#6B615B]">
                    <span>
                      {ordersData.total} orders · Page {ordersPage} of {ordersTotalPages}
                    </span>
                    <div className="flex gap-2">
                      {ordersPage > 1 && (
                        <button
                          type="button"
                          onClick={() => setOrdersPage((p) => p - 1)}
                          className={btnGhost}
                        >
                          Newer
                        </button>
                      )}
                      {ordersPage < ordersTotalPages && (
                        <button
                          type="button"
                          onClick={() => setOrdersPage((p) => p + 1)}
                          className={btnGhost}
                        >
                          Older
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'details' && (
          <div className="rounded-2xl border border-[#E8DDCF] bg-white p-6 sm:p-8 max-w-2xl space-y-6">
            <div>
              <h2 className="font-master-body font-bold text-xl text-[#1C1613]">Account details</h2>
              <p className="mt-1 text-[14px] text-[#6B615B]">
                Authenticated via your verified Kala Ka Kissa session.
              </p>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2 rounded-xl bg-[#FAF6F0] p-5 border border-[#EDE6DA]">
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-wider text-[#8C7F76]">Full name</dt>
                <dd className="mt-1 text-[15px] font-semibold text-[#221C19]">{user.name}</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-wider text-[#8C7F76]">Email</dt>
                <dd className="mt-1 text-[15px] text-[#221C19] break-all">{user.email}</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-wider text-[#8C7F76]">Account type</dt>
                <dd className="mt-1 text-[15px] text-[#221C19]">{ROLE_LABEL[user.role] || user.role}</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-wider text-[#8C7F76]">Status</dt>
                <dd className="mt-1 text-[15px] text-[#2E6B3A] font-semibold">{user.status}</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-wider text-[#8C7F76]">Phone number</dt>
                <dd className="mt-1 text-[15px] text-[#221C19] font-medium">{phone || 'Not added yet'}</dd>
              </div>
            </dl>

            {/* Phone Number Form inside Account Details */}
            <form onSubmit={handlePhoneSave} className="rounded-2xl border border-[#E8DDCF] bg-[#FAF6F0]/40 p-5 space-y-3">
              <div>
                <h3 className="font-master-body font-bold text-[15px] text-[#1C1613]">
                  Contact phone number *
                </h3>
                <p className="text-[13px] text-[#6B615B]">
                  Mandatory for all profiles — used for order delivery alerts and product verification.
                </p>
              </div>
              {phoneError && <Alert>{phoneError}</Alert>}
              {phoneMessage && <Alert tone="ok">{phoneMessage}</Alert>}
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="tel"
                  inputMode="tel"
                  required
                  placeholder="10–15 digit phone number"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="flex-1 min-w-[200px] rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2.5 text-[14px] text-[#1C1613] focus:outline-none focus:border-[#904528]"
                />
                <button type="submit" disabled={phoneBusy} className={btnPrimary}>
                  {phoneBusy ? 'Saving…' : 'Save phone'}
                </button>
              </div>
            </form>

            {/* Profile Switch for Art Lovers -> Artist / Organiser */}
            {user.role === 'buyer' ? (
              <div className="rounded-2xl border border-[#E8DDCF] bg-[#FAF6F0]/60 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-master-body font-bold text-[16px] text-[#1C1613]">
                      Switch profile to Artist or Organiser
                    </h3>
                    <p className="text-[13px] text-[#6B615B]">
                      Apply to upgrade your Art lover profile so you can publish Artist Profiles, Stories, Street Podcasts, or Exhibitions &amp; Events after admin approval.
                    </p>
                  </div>
                  {roleRequest?.status && (
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${
                        roleRequest.status === 'PENDING'
                          ? 'bg-[#FFF5DE] text-[#9A630A]'
                          : roleRequest.status === 'APPROVED'
                            ? 'bg-[#E8F3EA] text-[#2E6B3A]'
                            : 'bg-[#FDECEA] text-[#B4362F]'
                      }`}
                    >
                      {roleRequest.status}
                    </span>
                  )}
                </div>

                {roleSwitchError && <Alert>{roleSwitchError}</Alert>}
                {roleSwitchMessage && <Alert tone="ok">{roleSwitchMessage}</Alert>}

                {roleRequest?.status === 'PENDING' ? (
                  <div className="space-y-3 text-[13.5px] text-[#4E4641]">
                    <p>
                      Requested role: <strong>{ROLE_LABEL[roleRequest.requestedRole] || roleRequest.requestedRole}</strong>
                    </p>
                    {roleRequest.kyc && (
                      <div className="rounded-xl bg-white border border-[#EDE6DA] p-3 text-[13px] space-y-1">
                        <p><strong>Full Name:</strong> {roleRequest.kyc.fullName}</p>
                        <p><strong>Company / Shop:</strong> {roleRequest.kyc.companyName}</p>
                        <p><strong>Aadhar / PAN:</strong> {roleRequest.kyc.aadharNumber} · {roleRequest.kyc.panNumber}</p>
                        <p><strong>Phone:</strong> {roleRequest.kyc.phone}</p>
                      </div>
                    )}
                    <p className="rounded-lg bg-white border border-[#EDE6DA] px-3 py-2 text-[13px]">
                      {roleRequest.note}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={handleCheckApprovalStatus} className={btnGhost}>
                        Check approval status
                      </button>
                      <a href="/admin/" className={btnGhost}>
                        View Vendor Panel Status →
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRoleSwitchSubmit} className="space-y-4">
                    {roleRequest?.status === 'REJECTED' && roleRequest.adminNote && (
                      <Alert tone="warn">Previous admin note: {roleRequest.adminNote}</Alert>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {[
                        { value: 'artist', label: 'Artist' },
                        { value: 'organiser', label: 'Organiser' },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setRoleSwitchForm((p) => ({ ...p, requestedRole: opt.value }))}
                          className={`px-4 py-2 rounded-full text-[13px] font-semibold border cursor-pointer transition ${
                            roleSwitchForm.requestedRole === opt.value
                              ? 'bg-[#221C19] text-white border-[#221C19]'
                              : 'bg-white text-[#221C19] border-[#DED4C5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1">
                          Full Name *
                        </label>
                        <input
                          required
                          value={roleSwitchForm.fullName}
                          onChange={(e) => setRoleSwitchForm((p) => ({ ...p, fullName: e.target.value }))}
                          className="w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2 text-[14px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1">
                          Phone Number *
                        </label>
                        <input
                          required
                          type="tel"
                          value={roleSwitchForm.phone}
                          onChange={(e) => setRoleSwitchForm((p) => ({ ...p, phone: e.target.value }))}
                          placeholder="10–15 digit phone"
                          className="w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2 text-[14px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1">
                          Company / Shop / Studio Name *
                        </label>
                        <input
                          required
                          value={roleSwitchForm.companyName}
                          onChange={(e) => setRoleSwitchForm((p) => ({ ...p, companyName: e.target.value }))}
                          className="w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2 text-[14px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1">
                          GST Number (optional)
                        </label>
                        <input
                          value={roleSwitchForm.gstNumber}
                          onChange={(e) => setRoleSwitchForm((p) => ({ ...p, gstNumber: e.target.value.toUpperCase() }))}
                          placeholder="15-character GSTIN"
                          className="w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2 text-[14px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1">
                          Aadhar Number (12 digits) *
                        </label>
                        <input
                          required
                          maxLength={14}
                          value={roleSwitchForm.aadharNumber}
                          onChange={(e) => setRoleSwitchForm((p) => ({ ...p, aadharNumber: e.target.value }))}
                          placeholder="12 digits"
                          className="w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2 text-[14px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1">
                          PAN Number *
                        </label>
                        <input
                          required
                          maxLength={10}
                          value={roleSwitchForm.panNumber}
                          onChange={(e) => setRoleSwitchForm((p) => ({ ...p, panNumber: e.target.value.toUpperCase() }))}
                          placeholder="ABCDE1234F"
                          className="w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2 text-[14px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1">
                        Complete Address *
                      </label>
                      <textarea
                        rows="2"
                        required
                        value={roleSwitchForm.address}
                        onChange={(e) => setRoleSwitchForm((p) => ({ ...p, address: e.target.value }))}
                        placeholder="Studio / shop street, city, state, pincode"
                        className="w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2 text-[14px]"
                      />
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div className="rounded-xl border border-[#DED4C5] bg-white p-3">
                        <p className="text-[12px] font-semibold text-[#6B615B] mb-2">
                          Aadhar Card Image * {roleSwitchForm.aadharImage ? '✓ Uploaded' : ''}
                        </p>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          disabled={kycUploadBusy.aadharImage}
                          onChange={(e) => handleKycFileUpload('aadharImage', e.target.files?.[0])}
                          className="text-[12.5px] w-full"
                        />
                      </div>
                      <div className="rounded-xl border border-[#DED4C5] bg-white p-3">
                        <p className="text-[12px] font-semibold text-[#6B615B] mb-2">
                          PAN Card Image * {roleSwitchForm.panImage ? '✓ Uploaded' : ''}
                        </p>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          disabled={kycUploadBusy.panImage}
                          onChange={(e) => handleKycFileUpload('panImage', e.target.files?.[0])}
                          className="text-[12.5px] w-full"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1.5">
                        About your work / organisation (min 10 chars) *
                      </label>
                      <textarea
                        rows="3"
                        required
                        value={roleSwitchForm.note}
                        onChange={(e) => setRoleSwitchForm((p) => ({ ...p, note: e.target.value }))}
                        placeholder="Describe your art practice, cultural group, or event organisation background..."
                        className="w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2.5 text-[14px] text-[#1C1613] focus:outline-none focus:border-[#904528]"
                      />
                    </div>
                    <button type="submit" disabled={roleSwitchBusy || kycUploadBusy.aadharImage || kycUploadBusy.panImage} className={btnPrimary}>
                      {roleSwitchBusy ? 'Submitting…' : 'Submit KYC & Request Profile Switch'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#D4E6D6] bg-[#F2FAF3] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-master-body font-bold text-[15px] text-[#221C19]">
                    Creator Publishing Enabled ({ROLE_LABEL[user.role] || user.role})
                  </p>
                  <p className="text-[13px] text-[#5C6B5F]">
                    Submit Artist Profiles, Stories, Street Podcasts, or Exhibitions &amp; Events for admin approval.
                  </p>
                </div>
                <button type="button" onClick={() => goToTab('studio')} className={btnPrimary}>
                  Open Creator Studio →
                </button>
              </div>
            )}

            <Alert tone="warn">
              To change your registered name or email, please reach out via the{' '}
              <Link to="/enquire" className="font-semibold underline underline-offset-4">
                Enquire page
              </Link>
              .
            </Alert>

            <div className="pt-2">
              <button type="button" onClick={logOut} className={`${btnGhost} text-[#B4362F]`}>
                Log out of this session
              </button>
            </div>
          </div>
        )}
          </div>
        </div>
      </div>
    </main>
  )
}
