"use client";

import { memo, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, Star, Sparkles, Target, RefreshCw } from "lucide-react";
import { DeFiOpportunity } from "@/types/dashboard";

interface RealTimeDeFiCardProps {
  opportunities: DeFiOpportunity[];
  lastUpdated: Date | null;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export const RealTimeDeFiCard = memo(function RealTimeDeFiCard({
  opportunities,
  lastUpdated,
  isRefreshing,
  onRefresh,
}: RealTimeDeFiCardProps) {
  const getRiskColor = (risk: string) => {
    const colors: Record<string, { bg: string; text: string; icon: string }> = {
      low: { bg: "rgba(16, 185, 129, 0.2)", text: "#10b981", icon: "🛡️" },
      medium: { bg: "rgba(245, 158, 11, 0.2)", text: "#f59e0b", icon: "⚠️" },
      high: { bg: "rgba(239, 68, 68, 0.2)", text: "#ef4444", icon: "🚨" },
    };
    return (
      colors[risk] || {
        bg: "rgba(107, 114, 128, 0.2)",
        text: "#6b7280",
        icon: "❓",
      }
    );
  };

  const getProtocolIcon = (protocol: string) => {
    const icons: Record<string, string> = {
      starknet: "🌟",
      "uniswap v3": "🔄",
      aave: "🏦",
      compound: "💰",
      curve: "📈",
    };
    return icons[protocol.toLowerCase()] || "⚡";
  };

  const formatLastUpdated = useMemo(() => {
    if (!lastUpdated) return "Never";
    const now = new Date();
    const diff = now.getTime() - lastUpdated.getTime();
    const seconds = Math.floor(diff / 1000);

    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  }, [lastUpdated]);

  return (
    <Card
      className="glassmorphism hover:scale-105 transition-all duration-500 relative overflow-hidden group will-change-transform"
      style={{
        backgroundColor: "rgba(20, 20, 20, 0.9)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        color: "#ffffff",
      }}
    >
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <CardHeader>
        <CardTitle
          className="flex items-center justify-between"
          style={{ color: "#ffffff" }}
        >
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Zap className="w-6 h-6" style={{ color: "#00d084" }} />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse" />
            </div>
            <span>DeFi Opportunities</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1">
              <Sparkles
                className="w-4 h-4 text-yellow-400 animate-spin"
                style={{ animationDuration: "3s" }}
              />
              <Star
                className="w-4 h-4 text-green-400 animate-bounce"
                style={{ animationDelay: "0.5s" }}
              />
            </div>
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-1 rounded-full hover:bg-white/10 transition-colors"
              title="Refresh opportunities"
            >
              <RefreshCw
                className={`w-4 h-4 text-green-400 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </CardTitle>
        {lastUpdated && (
          <p className="text-xs text-white/60">
            APY updated: {formatLastUpdated}
          </p>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {opportunities.length === 0 ? (
            <div className="text-center py-8 text-white/60">
              <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No DeFi opportunities available</p>
              <p className="text-xs mt-1">
                Check back later for new opportunities
              </p>
            </div>
          ) : (
            opportunities.map((opportunity, index) => (
              <div
                key={opportunity.id}
                className="p-5 rounded-xl border hover:scale-102 transition-all duration-300 relative overflow-hidden group/item cursor-pointer will-change-transform"
                style={{
                  backgroundColor: "rgba(26, 26, 26, 0.5)",
                  borderColor: "rgba(0, 208, 132, 0.2)",
                  animationDelay: `${index * 100}ms`,
                }}
              >
                {/* Gradient background on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 via-purple-500/10 to-blue-500/10 opacity-0 group-hover/item:opacity-100 transition-opacity duration-300" />

                {/* Floating elements */}
                <div className="absolute top-2 right-2 w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover/item:opacity-60 animate-ping" />
                <div
                  className="absolute bottom-2 left-2 w-1 h-1 bg-purple-400 rounded-full opacity-0 group-hover/item:opacity-40 animate-bounce"
                  style={{ animationDelay: "0.3s" }}
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">
                        {getProtocolIcon(opportunity.protocol)}
                      </div>
                      <div>
                        <h4 className="font-bold text-lg text-white">
                          {opportunity.title}
                        </h4>
                        <p className="text-white/70 text-sm mt-1">
                          {opportunity.description}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        className="text-sm font-bold mb-2 animate-pulse"
                        style={{
                          backgroundColor: "rgba(0, 208, 132, 0.3)",
                          color: "#00d084",
                          border: "1px solid rgba(0, 208, 132, 0.5)",
                        }}
                      >
                        {opportunity.apy} APY
                      </Badge>
                      <div className="text-xs text-white/60">
                        TVL: {opportunity.tvl}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <Badge
                        className="text-xs"
                        style={{
                          backgroundColor: getRiskColor(opportunity.risk).bg,
                          color: getRiskColor(opportunity.risk).text,
                        }}
                      >
                        {getRiskColor(opportunity.risk).icon}{" "}
                        {opportunity.risk.toUpperCase()}
                      </Badge>
                      <span className="text-white/70 text-xs">
                        {opportunity.duration}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-green-400 text-xs font-bold">
                        {opportunity.rewards}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Target className="w-4 h-4 text-green-400" />
                      <span className="text-white/70 text-xs">
                        {opportunity.protocol}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      className="text-sm font-bold hover:scale-105 transition-transform duration-200 relative overflow-hidden group/btn"
                      style={{
                        backgroundColor: "#00d084",
                        color: "#000000",
                        border: "none",
                      }}
                    >
                      <span className="relative z-10">
                        {opportunity.action}
                      </span>
                      <div className="absolute inset-0 bg-white opacity-0 group-hover/btn:opacity-20 transition-opacity duration-200" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
});

RealTimeDeFiCard.displayName = "RealTimeDeFiCard";
