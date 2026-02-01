"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, memo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Wallet,
  ExternalLink,
  Bitcoin,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { getBitcoinBalance } from "@/lib/xverse";

interface OptimizedDashboardHeaderProps {
  lastUpdated: Date | null;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export const OptimizedDashboardHeader = memo(function OptimizedDashboardHeader({
  lastUpdated,
  isRefreshing,
  onRefresh,
}: OptimizedDashboardHeaderProps) {
  const router = useRouter();
  const { walletAddress, walletName, disconnectWallet } = useWallet();
  const [btcBalance, setBtcBalance] = useState(0);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const loadBtcBalance = async () => {
      if (walletName === "Xverse") {
        try {
          const balance = await getBitcoinBalance();
          setBtcBalance(balance.total / 100000000); // Convert satoshis to BTC
        } catch (error) {
          console.error("Error loading BTC balance:", error);
        }
      }
    };
    loadBtcBalance();
  }, [walletName]);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleWalletDisconnect = () => {
    disconnectWallet();
    router.push("/");
  };

  const formatLastUpdated = () => {
    if (!lastUpdated) return "Never";
    const now = new Date();
    const diff = now.getTime() - lastUpdated.getTime();
    const seconds = Math.floor(diff / 1000);

    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <header style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Logo and Title Section */}
          <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
            <Link
              href="/"
              className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center flex-shrink-0">
                <img
                  src="/engipay.png"
                  alt="EngiPay Logo"
                  className="h-full w-full object-contain drop-shadow-lg filter brightness-0 invert"
                />
              </div>
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h1 className="text-lg sm:text-xl font-bold text-white truncate">
                  Dashboard
                </h1>
                <div className="flex items-center space-x-1">
                  {isOnline ? (
                    <Wifi className="w-4 h-4 text-green-400" />
                  ) : (
                    <WifiOff className="w-4 h-4 text-red-400" />
                  )}
                  <Badge
                    variant="outline"
                    className={`text-xs ${isOnline ? "border-green-500/30 text-green-300" : "border-red-500/30 text-red-300"}`}
                  >
                    {isOnline ? "Online" : "Offline"}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center space-x-4 mt-1">
                <p className="text-gray-300 text-xs sm:text-sm hidden sm:block">
                  Welcome back! Here's your financial overview
                </p>
                {lastUpdated && (
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-white/60">
                      Updated: {formatLastUpdated()}
                    </span>
                    <button
                      onClick={onRefresh}
                      disabled={isRefreshing}
                      className="p-1 rounded-full hover:bg-white/10 transition-colors"
                      title="Refresh dashboard"
                    >
                      <RefreshCw
                        className={`w-3 h-3 text-green-400 ${isRefreshing ? "animate-spin" : ""}`}
                      />
                    </button>
                  </div>
                )}
              </div>
              {walletName === "Xverse" && (
                <div className="flex items-center gap-2 mt-2">
                  <Bitcoin className="w-4 h-4 text-orange-400" />
                  <span className="text-sm text-orange-400">
                    BTC: {btcBalance.toFixed(8)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons Section */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              style={{
                borderColor: "rgba(255, 255, 255, 0.2)",
                color: "#00d084",
              }}
              className="hidden sm:flex hover:bg-green-500/10"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Explorer</span>
            </Button>
            <Button
              size="sm"
              onClick={handleWalletDisconnect}
              style={{
                backgroundColor: "#00d084",
                color: "#000000",
                border: "none",
              }}
              className="hover:opacity-90 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-200" />
              <Wallet className="w-4 h-4 mr-2 relative z-10" />
              <span className="hidden sm:inline relative z-10">
                {walletAddress
                  ? `${walletName} (${walletAddress.slice(0, 6)}...)`
                  : "Connect"}
              </span>
              <span className="sm:hidden relative z-10">
                {walletAddress ? walletAddress.slice(0, 4) + "..." : "Connect"}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
});

OptimizedDashboardHeader.displayName = "OptimizedDashboardHeader";
