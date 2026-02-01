import { useState, useEffect, useCallback, useRef } from 'react'
import { Balance, Activity, DeFiOpportunity } from '@/types/dashboard'
import { useWallet } from '@/contexts/WalletContext'
import { useDashboardWebSocket } from './useWebSocket'
import { usePerformanceMonitor } from './usePerformanceMonitor'

interface DashboardDataHook {
  balances: Balance[]
  activities: Activity[]
  defiOpportunities: DeFiOpportunity[]
  isLoading: boolean
  lastUpdated: Date | null
  refreshData: () => Promise<void>
  isRefreshing: boolean
}

export function useDashboardData(): DashboardDataHook {
  const { walletAddress, isConnected, balances: walletBalances, isLoadingBalances } = useWallet()
  const [activities, setActivities] = useState<Activity[]>([])
  const [defiOpportunities, setDefiOpportunities] = useState<DeFiOpportunity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  // WebSocket for real-time updates
  const { priceUpdates, activityUpdates, defiUpdates, isConnected: wsConnected, wsEnabled } = useDashboardWebSocket(walletAddress)
  
  // Performance monitoring
  const performanceMetrics = usePerformanceMonitor('DashboardData')

  // Update activities from WebSocket (only if WebSocket is enabled)
  useEffect(() => {
    if (wsEnabled && activityUpdates.length > 0) {
      setActivities(prev => {
        const newActivities = [...activityUpdates, ...prev]
        // Remove duplicates and limit to 20 items
        const uniqueActivities = newActivities.filter((activity, index, self) => 
          index === self.findIndex(a => a.id === activity.id)
        ).slice(0, 20)
        return uniqueActivities
      })
      setLastUpdated(new Date())
    }
  }, [activityUpdates, wsEnabled])

  // Update DeFi opportunities from WebSocket (only if WebSocket is enabled)
  useEffect(() => {
    if (wsEnabled && defiUpdates.length > 0) {
      setDefiOpportunities(prev => {
        const updatedOpportunities = prev.map(opp => {
          const update = defiUpdates.find(u => u.id === opp.id)
          return update ? { ...opp, ...update } : opp
        })
        return updatedOpportunities
      })
      setLastUpdated(new Date())
    }
  }, [defiUpdates, wsEnabled])

  // Fetch activities from backend or mock data
  const fetchActivities = useCallback(async (signal?: AbortSignal) => {
    if (!walletAddress) return []
    
    try {
      // Try to fetch from backend first
      const response = await fetch(`/api/dashboard/activities?address=${walletAddress}`, {
        signal,
        headers: {
          'Cache-Control': 'no-cache',
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        return data.activities || []
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw error
      }
      console.warn('Failed to fetch activities from backend, using mock data')
    }
    
    // Fallback to enhanced mock data with real-time updates
    return [
      {
        id: Date.now(),
        type: "payment" as const,
        description: "Payment to Coffee Shop",
        amount: "-$12.50",
        time: "2 minutes ago",
        status: "completed" as const,
        network: "StarkNet",
        txHash: `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`
      },
      {
        id: Date.now() - 1,
        type: "swap" as const,
        description: "Swapped ETH → STRK",
        amount: "+250 STRK",
        time: "15 minutes ago",
        status: "completed" as const,
        network: "Uniswap",
        txHash: `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`
      },
      {
        id: Date.now() - 2,
        type: "staking" as const,
        description: "Staked STRK for rewards",
        amount: "-500 STRK",
        time: "1 hour ago",
        status: "active" as const,
        network: "StarkNet",
        txHash: `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`
      },
      {
        id: Date.now() - 3,
        type: "airdrop" as const,
        description: "Received AAVE airdrop",
        amount: "+100 AAVE",
        time: "2 hours ago",
        status: "completed" as const,
        network: "Ethereum",
        txHash: `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`
      }
    ]
  }, [walletAddress])

  // Fetch DeFi opportunities with real-time APY updates
  const fetchDeFiOpportunities = useCallback(async (signal?: AbortSignal) => {
    try {
      // Try to fetch from backend first
      const response = await fetch('/api/dashboard/defi-opportunities', {
        signal,
        headers: {
          'Cache-Control': 'no-cache',
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        return data.opportunities || []
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw error
      }
      console.warn('Failed to fetch DeFi opportunities from backend, using mock data')
    }
    
    // Enhanced mock data with dynamic APY
    const baseAPYs = [12, 25, 8, 18, 6]
    const variations = baseAPYs.map(base => {
      const variation = (Math.random() - 0.5) * 2 // -1 to +1
      return Math.max(1, base + variation).toFixed(1)
    })
    
    return [
      {
        id: 1,
        title: "High Yield Staking",
        description: "Earn up to 12% APY on STRK staking with daily rewards",
        apy: `${variations[0]}%`,
        protocol: "StarkNet",
        action: "Stake Now",
        risk: "low" as const,
        tvl: "$45.2M",
        rewards: "STRK + NFTs",
        duration: "30 days"
      },
      {
        id: 2,
        title: "Liquidity Mining",
        description: "Provide liquidity to ETH-STRK pool and earn trading fees",
        apy: `${variations[1]}%`,
        protocol: "Uniswap V3",
        action: "Add Liquidity",
        risk: "medium" as const,
        tvl: "$12.8M",
        rewards: "UNI + Fees",
        duration: "Flexible"
      },
      {
        id: 3,
        title: "Lending Opportunity",
        description: "Lend USDC and earn interest from borrowers",
        apy: `${variations[2]}%`,
        protocol: "Aave",
        action: "Lend Now",
        risk: "low" as const,
        tvl: "$89.5M",
        rewards: "AAVE + Interest",
        duration: "Flexible"
      },
      {
        id: 4,
        title: "Yield Farming",
        description: "Farm high yields with COMP governance tokens",
        apy: `${variations[3]}%`,
        protocol: "Compound",
        action: "Farm Now",
        risk: "medium" as const,
        tvl: "$156.3M",
        rewards: "COMP + Yields",
        duration: "14 days"
      },
      {
        id: 5,
        title: "Stablecoin Pool",
        description: "Provide liquidity to 3Pool and earn stable returns",
        apy: `${variations[4]}%`,
        protocol: "Curve",
        action: "Deposit",
        risk: "low" as const,
        tvl: "$234.1M",
        rewards: "CRV + Fees",
        duration: "Flexible"
      }
    ]
  }, [])

  // Main data refresh function
  const refreshData = useCallback(async () => {
    if (!isConnected) return
    
    setIsRefreshing(true)
    
    // Cancel any ongoing requests
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    
    const abortController = new AbortController()
    abortControllerRef.current = abortController
    
    try {
      const [activitiesData, defiData] = await Promise.all([
        fetchActivities(abortController.signal),
        fetchDeFiOpportunities(abortController.signal)
      ])
      
      if (!abortController.signal.aborted) {
        setActivities(activitiesData)
        setDefiOpportunities(defiData)
        setLastUpdated(new Date())
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Error refreshing dashboard data:', error)
      }
    } finally {
      if (!abortController.signal.aborted) {
        setIsRefreshing(false)
        setIsLoading(false)
      }
    }
  }, [isConnected, fetchActivities, fetchDeFiOpportunities])

  // Initial data load
  useEffect(() => {
    if (isConnected) {
      refreshData()
    } else {
      setIsLoading(false)
      setActivities([])
      setDefiOpportunities([])
      setLastUpdated(null)
    }
  }, [isConnected, refreshData])

  // Set up real-time updates
  useEffect(() => {
    if (!isConnected) return

    // Determine update interval based on WebSocket availability
    const updateInterval = wsEnabled ? 60000 : 15000 // 1 minute with WS, 15 seconds without

    intervalRef.current = setInterval(() => {
      refreshData()
    }, updateInterval)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [isConnected, refreshData, wsEnabled])

  return {
    balances: walletBalances,
    activities,
    defiOpportunities,
    isLoading: isLoading || isLoadingBalances,
    lastUpdated,
    refreshData,
    isRefreshing
  }
}