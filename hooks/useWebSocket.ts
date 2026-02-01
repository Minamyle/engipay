import { useState, useEffect, useRef, useCallback } from 'react'
import { Activity, DeFiOpportunity } from '@/types/dashboard'

interface WebSocketData {
  priceUpdates: Record<string, number>
  activityUpdates: Activity[]
  defiUpdates: Partial<DeFiOpportunity>[]
  isConnected: boolean
  wsEnabled: boolean
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error'
  reconnectAttempts: number
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080'
const MAX_RECONNECT_ATTEMPTS = 5
const RECONNECT_INTERVAL = 3000

export function useDashboardWebSocket(walletAddress?: string): WebSocketData {
  const [priceUpdates, setPriceUpdates] = useState<Record<string, number>>({})
  const [activityUpdates, setActivityUpdates] = useState<Activity[]>([])
  const [defiUpdates, setDefiUpdates] = useState<Partial<DeFiOpportunity>[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected')
  const [reconnectAttempts, setReconnectAttempts] = useState(0)
  const [wsEnabled, setWsEnabled] = useState(true)

  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const cleanup = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current)
      heartbeatIntervalRef.current = null
    }
  }, [])

  const startHeartbeat = useCallback(() => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current)
    }
    
    heartbeatIntervalRef.current = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'ping' }))
      }
    }, 30000) // Send ping every 30 seconds
  }, [])

  const connect = useCallback(() => {
    if (!wsEnabled || !walletAddress) return

    cleanup()
    setConnectionStatus('connecting')

    try {
      const ws = new WebSocket(`${WS_URL}?address=${walletAddress}`)
      wsRef.current = ws

      ws.onopen = () => {
        console.log('Dashboard WebSocket connected')
        setIsConnected(true)
        setConnectionStatus('connected')
        setReconnectAttempts(0)
        startHeartbeat()

        // Subscribe to updates
        ws.send(JSON.stringify({
          type: 'subscribe',
          channels: ['prices', 'activities', 'defi']
        }))
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          
          switch (data.type) {
            case 'price_update':
              setPriceUpdates(prev => ({
                ...prev,
                [data.symbol]: data.price
              }))
              break
              
            case 'activity_update':
              if (data.activity) {
                setActivityUpdates(prev => [data.activity, ...prev.slice(0, 19)])
              }
              break
              
            case 'defi_update':
              if (data.opportunity) {
                setDefiUpdates(prev => [data.opportunity, ...prev.slice(0, 9)])
              }
              break
              
            case 'pong':
              // Heartbeat response
              break
              
            default:
              console.log('Unknown WebSocket message type:', data.type)
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      ws.onerror = (error) => {
        console.error('Dashboard WebSocket error:', error)
        setConnectionStatus('error')
        setIsConnected(false)
      }

      ws.onclose = (event) => {
        console.log('Dashboard WebSocket closed:', event.code, event.reason)
        setIsConnected(false)
        setConnectionStatus('disconnected')
        
        if (heartbeatIntervalRef.current) {
          clearInterval(heartbeatIntervalRef.current)
          heartbeatIntervalRef.current = null
        }

        // Attempt to reconnect if not manually closed and we haven't exceeded max attempts
        if (wsEnabled && event.code !== 1000 && reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
          setReconnectAttempts(prev => prev + 1)
          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, RECONNECT_INTERVAL * Math.pow(2, reconnectAttempts)) // Exponential backoff
        } else if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
          console.warn('Max WebSocket reconnection attempts reached. Disabling WebSocket.')
          setWsEnabled(false)
        }
      }

    } catch (error) {
      console.error('Error creating WebSocket connection:', error)
      setConnectionStatus('error')
      setIsConnected(false)
      setWsEnabled(false)
    }
  }, [walletAddress, wsEnabled, reconnectAttempts, cleanup, startHeartbeat])

  // Initialize connection
  useEffect(() => {
    if (walletAddress && wsEnabled) {
      connect()
    }

    return cleanup
  }, [walletAddress, connect, cleanup])

  // Cleanup on unmount
  useEffect(() => {
    return cleanup
  }, [cleanup])

  return {
    priceUpdates,
    activityUpdates,
    defiUpdates,
    isConnected,
    wsEnabled,
    connectionStatus,
    reconnectAttempts
  }
}