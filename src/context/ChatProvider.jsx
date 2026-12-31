import { useCallback, useEffect, useRef, useState } from 'react'
import { ChatContext } from './chat-context'
import { useAuth } from './useAuth'
import { apiRequest } from '../api/client'
import { playChatSound } from '../shared/chatSound'

function wsUrl(scope) {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${window.location.host}/ws/chat?scope=${scope}`
}

export function ChatProvider({ children }) {
  const { user } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)
  const [threads, setThreads] = useState([])
  const [activeThread, setActiveThread] = useState(null)
  const [messages, setMessages] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [typingUser, setTypingUser] = useState(null)
  const [bellRing, setBellRing] = useState(false)
  const bellTimerRef = useRef(null)
  const activeThreadRef = useRef(null)
  const drawerOpenRef = useRef(false)
  const toastTimerRef = useRef(null)
  const typingTimerRef = useRef(null)
  const wsRef = useRef(null)

  useEffect(() => {
    activeThreadRef.current = activeThread
    drawerOpenRef.current = drawerOpen
  }, [activeThread, drawerOpen])

  const refreshThreads = useCallback(async () => {
    if (!user) return
    try {
      const data = await apiRequest('/chat/threads')
      const list = Array.isArray(data?.threads) ? data.threads : []
      setThreads(list)
      setUnreadCount(list.reduce((sum, t) => sum + (Number(t.unreadCount) || 0), 0))
    } catch {
      // Quietly ignore if unauthenticated
    }
  }, [user])

  const markRead = useCallback(async (threadId) => {
    if (!user || !threadId) return
    try {
      await apiRequest(`/chat/threads/${threadId}/read`, { method: 'POST' })
    } catch {
      // Ignore transient mark-read failure
    }
  }, [user])

  useEffect(() => {
    if (!user) return undefined
    let ws
    let closed = false
    let retryTimer

    apiRequest('/chat/threads')
      .then((data) => {
        if (closed) return
        const list = Array.isArray(data?.threads) ? data.threads : []
        setThreads(list)
        setUnreadCount(list.reduce((sum, t) => sum + (Number(t.unreadCount) || 0), 0))
      })
      .catch(() => { /* ignore if unauthenticated */ })

    const connect = () => {
      if (closed) return
      ws = new WebSocket(wsUrl('user'))
      wsRef.current = ws
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data)
          if (payload.type === 'chat:unread') {
            setUnreadCount(Number(payload.count) || 0)
          } else if (payload.type === 'chat:typing') {
            if (activeThreadRef.current?.id === payload.threadId && payload.senderType !== 'USER') {
              clearTimeout(typingTimerRef.current)
              if (payload.isTyping) {
                setTypingUser(payload.senderName || 'Seller')
                typingTimerRef.current = setTimeout(() => setTypingUser(null), 3000)
              } else {
                setTypingUser(null)
              }
            }
          } else if (payload.type === 'chat:message') {
            const incoming = payload.message
            const isOpenHere = drawerOpenRef.current && activeThreadRef.current?.id === payload.threadId
            if (isOpenHere) {
              setTypingUser(null)
              setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]))
              if (incoming.senderType !== 'USER') markRead(payload.threadId)
            } else if (incoming.senderType !== 'USER') {
              playChatSound()
              setBellRing(true)
              clearTimeout(bellTimerRef.current)
              bellTimerRef.current = setTimeout(() => setBellRing(false), 1600)
              clearTimeout(toastTimerRef.current)
              setToast({
                threadId: payload.threadId,
                senderName: incoming.senderName,
                productTitle: payload.thread?.productTitle || '',
                text: incoming.body,
              })
              toastTimerRef.current = setTimeout(() => setToast(null), 5000)
            }
            refreshThreads()
          } else if (payload.type === 'chat:presence') {
            setThreads((prev) =>
              prev.map((t) => {
                if (payload.kind === 'admin' && t.sellerAdminId === payload.id) {
                  return {
                    ...t,
                    sellerOnline: payload.online,
                    sellerLastSeen: payload.online ? null : payload.lastSeen || t.sellerLastSeen,
                  }
                }
                return t
              }),
            )
            setActiveThread((prev) => {
              if (!prev) return prev
              if (payload.kind === 'admin' && prev.sellerAdminId === payload.id) {
                return {
                  ...prev,
                  sellerOnline: payload.online,
                  sellerLastSeen: payload.online ? null : payload.lastSeen || prev.sellerLastSeen,
                }
              }
              return prev
            })
          } else if (payload.type === 'chat:read') {
            const ids = new Set(payload.messageIds || [])
            if (activeThreadRef.current?.id === payload.threadId && ids.size) {
              setMessages((prev) => prev.map((m) => (ids.has(m.id) ? { ...m, isRead: true, readAt: payload.readAt } : m)))
            }
            refreshThreads()
          }
        } catch {
          // Ignore malformed WS frames
        }
      }
      ws.onclose = () => {
        if (!closed) retryTimer = setTimeout(connect, 3000)
      }
    }

    connect()
    return () => {
      closed = true
      clearTimeout(retryTimer)
      clearTimeout(toastTimerRef.current)
      clearTimeout(typingTimerRef.current)
      clearTimeout(bellTimerRef.current)
      wsRef.current = null
      ws?.close()
    }
  }, [user, refreshThreads, markRead])

  const openList = useCallback(async () => {
    setError('')
    setActiveThread(null)
    setDrawerOpen(true)
    if (user) await refreshThreads()
  }, [user, refreshThreads])

  const openThread = useCallback(async (threadId) => {
    setError('')
    setDrawerOpen(true)
    if (!user) return
    setLoading(true)
    try {
      const data = await apiRequest(`/chat/threads/${threadId}/messages`)
      setActiveThread(data.thread)
      setMessages(data.messages || [])
      await markRead(threadId)
      refreshThreads()
    } catch (err) {
      setError(err.message || 'Could not load conversation')
    } finally {
      setLoading(false)
    }
  }, [user, markRead, refreshThreads])

  const openProductChat = useCallback(async ({ productType, productId }) => {
    setError('')
    setDrawerOpen(true)
    if (!user) {
      setActiveThread(null)
      setMessages([])
      return
    }
    setLoading(true)
    try {
      const numericId = Number(String(productId).replace(/^[pc]-/, ''))
      const data = await apiRequest('/chat/threads', {
        method: 'POST',
        body: { productType, productId: numericId },
      })
      setActiveThread(data.thread)
      setMessages(data.messages || [])
      await markRead(data.thread.id)
      refreshThreads()
    } catch (err) {
      setError(err.message || 'Could not start chat')
    } finally {
      setLoading(false)
    }
  }, [user, markRead, refreshThreads])

  const sendMessage = useCallback(async (body) => {
    const thread = activeThreadRef.current
    if (!user || !thread || !String(body || '').trim()) return false
    setError('')
    try {
      const data = await apiRequest(`/chat/threads/${thread.id}/messages`, {
        method: 'POST',
        body: { body: String(body).trim() },
      })
      setMessages((prev) => (prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]))
      refreshThreads()
      return true
    } catch (err) {
      setError(err.message || 'Could not send message')
      return false
    }
  }, [user, refreshThreads])

  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const dismissToast = useCallback(() => setToast(null), [])
  const sendTyping = useCallback((isTyping) => {
    const ws = wsRef.current
    const thread = activeThreadRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN || !thread) return
    ws.send(JSON.stringify({ type: 'chat:typing', threadId: thread.id, isTyping: Boolean(isTyping) }))
  }, [])

  return (
    <ChatContext.Provider
      value={{
        unreadCount: user ? unreadCount : 0,
        threads: user ? threads : [],
        activeThread: user ? activeThread : null,
        messages: user ? messages : [],
        drawerOpen,
        loading,
        error,
        toast,
        typingUser: user ? typingUser : null,
        bellRing,
        openList,
        openThread,
        openProductChat,
        sendMessage,
        sendTyping,
        closeDrawer,
        dismissToast,
        refreshThreads,
        backToList: () => setActiveThread(null),
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}
