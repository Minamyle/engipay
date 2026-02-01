"use client";

import { memo, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  ArrowUpRight,
  ArrowLeftRight,
  Target,
  ArrowDownLeft,
  Zap,
  Activity,
  RefreshCw,
} from "lucide-react";
import { Activity as ActivityType } from "@/types/dashboard";

interface RealTimeActivityCardProps {
  activities: ActivityType[];
  lastUpdated: Date | null;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export const RealTimeActivityCard = memo(function RealTimeActivityCard({
  activities,
  lastUpdated,
  isRefreshing,
  onRefresh,
}: RealTimeActivityCardProps) {
  const getActivityIcon = (type: string) => {
    const icons: Record<string, JSX.Element> = {
      payment: <ArrowUpRight className="w-5 h-5" />,
      swap: <ArrowLeftRight className="w-5 h-5" />,
      lending: <Target className="w-5 h-5" />,
      staking: <Zap className="w-5 h-5" />,
      airdrop: <ArrowDownLeft className="w-5 h-5" />,
    };
    return icons[type] || <Activity className="w-5 h-5" />;
  };

  const getActivityColor = (type: string) => {
    const colors: Record<string, string> = {
      payment: "#3b82f6",
      swap: "#8b5cf6",
      lending: "#00d084",
      staking: "#f59e0b",
      airdrop: "#ec4899",
    };
    return colors[type] || "#6b7280";
  };

  const getActivityGradient = (type: string) => {
    const gradients: Record<string, string> = {
      payment: "from-blue-500/20 to-blue-600/20",
      swap: "from-purple-500/20 to-purple-600/20",
      lending: "from-green-500/20 to-green-600/20",
      staking: "from-yellow-500/20 to-orange-600/20",
      airdrop: "from-pink-500/20 to-pink-600/20",
    };
    return gradients[type] || "from-gray-500/20 to-gray-600/20";
  };

  const getAmountColor = (amount: string) => {
    if (amount.startsWith("+")) return "#10b981";
    if (amount.startsWith("-")) return "#ef4444";
    return "#ffffff";
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, { bg: string; text: string }> = {
      completed: { bg: "#00d084", text: "#000000" },
      active: { bg: "#3b82f6", text: "#ffffff" },
      pending: { bg: "#f59e0b", text: "#000000" },
    };
    return colors[status] || { bg: "rgba(26, 26, 26, 0.8)", text: "#ffffff" };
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
      <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <CardHeader>
        <CardTitle
          className="flex items-center justify-between"
          style={{ color: "#ffffff" }}
        >
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Clock className="w-6 h-6" style={{ color: "#00d084" }} />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            </div>
            <span>Recent Activity</span>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30 animate-pulse">
              Live
            </Badge>
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-1 rounded-full hover:bg-white/10 transition-colors"
              title="Refresh activities"
            >
              <RefreshCw
                className={`w-4 h-4 text-green-400 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </CardTitle>
        {lastUpdated && (
          <p className="text-xs text-white/60">
            Last updated: {formatLastUpdated}
          </p>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <div className="text-center py-8 text-white/60">
              <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No recent activities</p>
              <p className="text-xs mt-1">Your transactions will appear here</p>
            </div>
          ) : (
            activities.map((activity, index) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-4 rounded-xl border hover:scale-102 transition-all duration-300 relative overflow-hidden group/item will-change-transform"
                style={{
                  backgroundColor: "rgba(26, 26, 26, 0.5)",
                  borderColor: "rgba(0, 208, 132, 0.2)",
                  animationDelay: `${index * 100}ms`,
                }}
              >
                {/* Activity type gradient background */}
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${getActivityGradient(activity.type)} opacity-0 group-hover/item:opacity-100 transition-opacity duration-300`}
                />

                <div className="flex items-center space-x-4 relative z-10">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg animate-pulse"
                    style={{
                      backgroundColor: "rgba(26, 26, 26, 0.8)",
                      color: getActivityColor(activity.type),
                      boxShadow: `0 0 20px ${getActivityColor(activity.type)}40`,
                    }}
                  >
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-white">
                      {activity.description}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <p className="text-white/70 text-xs">{activity.time}</p>
                      {activity.network && (
                        <Badge
                          variant="outline"
                          className="text-xs bg-purple-500/20 text-purple-300 border-purple-500/30"
                        >
                          {activity.network}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right relative z-10">
                  <p
                    className="font-bold text-lg"
                    style={{ color: getAmountColor(activity.amount) }}
                  >
                    {activity.amount}
                  </p>
                  <Badge
                    className="text-xs mt-1"
                    style={{
                      backgroundColor: getStatusColor(activity.status).bg,
                      color: getStatusColor(activity.status).text,
                    }}
                  >
                    {activity.status}
                  </Badge>
                </div>

                {/* Floating animation elements */}
                <div className="absolute top-2 right-2 w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover/item:opacity-60 animate-ping" />
                <div
                  className="absolute bottom-2 left-2 w-1 h-1 bg-blue-400 rounded-full opacity-0 group-hover/item:opacity-40 animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                />
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
});

RealTimeActivityCard.displayName = "RealTimeActivityCard";
