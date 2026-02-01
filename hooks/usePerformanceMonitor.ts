import { useState, useEffect, useRef } from 'react'

interface PerformanceMetrics {
  renderTime: number
  memoryUsage: number
  componentMounts: number
  lastUpdate: Date | null
}

export function usePerformanceMonitor(componentName: string) {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renderTime: 0,
    memoryUsage: 0,
    componentMounts: 0,
    lastUpdate: null
  })

  const startTimeRef = useRef<number>(0)
  const mountCountRef = useRef<number>(0)

  // Track component mount
  useEffect(() => {
    mountCountRef.current += 1
    startTimeRef.current = performance.now()

    return () => {
      const endTime = performance.now()
      const renderTime = endTime - startTimeRef.current

      // Get memory usage if available
      let memoryUsage = 0
      if ('memory' in performance) {
        const memory = (performance as any).memory
        memoryUsage = memory.usedJSHeapSize / 1024 / 1024 // Convert to MB
      }

      setMetrics({
        renderTime,
        memoryUsage,
        componentMounts: mountCountRef.current,
        lastUpdate: new Date()
      })

      // Log performance warnings
      if (renderTime > 100) {
        console.warn(`${componentName} render time: ${renderTime.toFixed(2)}ms (threshold: 100ms)`)
      }

      if (memoryUsage > 50) {
        console.warn(`${componentName} memory usage: ${memoryUsage.toFixed(2)}MB (threshold: 50MB)`)
      }
    }
  }, [componentName])

  // Performance optimization suggestions
  const getOptimizationSuggestions = () => {
    const suggestions: string[] = []

    if (metrics.renderTime > 100) {
      suggestions.push('Consider using React.memo() to prevent unnecessary re-renders')
      suggestions.push('Check for expensive calculations that could be memoized')
    }

    if (metrics.memoryUsage > 50) {
      suggestions.push('Check for memory leaks in useEffect cleanup')
      suggestions.push('Consider lazy loading heavy components')
    }

    if (metrics.componentMounts > 10) {
      suggestions.push('Component is mounting frequently - check parent re-renders')
    }

    return suggestions
  }

  return {
    metrics,
    suggestions: getOptimizationSuggestions()
  }
}