"use client";

import { useState } from "react";
import { supabase } from "@/lib/supbaseClient";
import { useWallet } from "./WalletContext";
import { AvailableWallet } from "@/utils/useCardanoWallet";
import { MidnightWallet } from "../modules/midnight/wallet-widget/index.ts";

export default function Login({
  onSuccess,
}: {
  onSuccess: (walletAddress: string) => void;
}) {
  const {
    availableWallets,
    selectedWalletName,
    setSelectedWalletName,
    connecting,
    walletAddress,
    error,
    connect,
    disconnect,
  } = useWallet();

  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleLogin = async () => {
    setStatus(null);

    const addr = walletAddress || (await connect());
    if (!addr) return;

    setChecking(true);
    const { data, error: dbError } = await supabase
      .from("onboarding_profiles")
      .select("id")
      .eq("wallet_address", addr)
      .maybeSingle(); 
    setChecking(false);

    if (dbError) {
      console.error(dbError);
      setStatus("Error checking registration. Please try again.");
      return;
    }

    if (!data) {
      setStatus("User not registered. Please complete onboarding.");
      return;
    }

    setStatus(null);
    onSuccess(addr);
  };

  return (
    <div className="space-y-4 text-sm">
      <div className="space-y-2">
        <label className="block text-xs text-zinc-400">Select Wallet</label>
        <select
          value={selectedWalletName}
          onChange={(e) => setSelectedWalletName(e.target.value)}
          className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 outline-none"
        >
          {availableWallets.length === 0 && (
            <option value="">No wallets detected</option>
          )}
          {availableWallets.map((w: AvailableWallet) => (
            <option key={w.name} value={w.name}>
              {w.name}
            </option>
          ))}
        </select>
      </div>
      <MidnightWallet />

      {error && (
        <p className="text-xs text-red-400 rounded-xl bg-red-950 border border-red-700 px-3 py-2">
          {error}
        </p>
      )}

      {status && (
        <p className="text-xs text-amber-300 rounded-xl bg-amber-950 border border-amber-700 px-3 py-2">
          {status}
        </p>
      )}

      <div className="flex gap-3">
        {walletAddress && (
          <button
            type="button"
            onClick={disconnect}
            className="flex-1 rounded-2xl bg-zinc-900 px-4 py-2 text-sm hover:bg-zinc-800"
          >
            Disconnect
          </button>
        )}
        <button
          type="button"
          onClick={handleLogin}
          disabled={connecting || checking || !selectedWalletName}
          className="flex-1 rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-black disabled:opacity-60"
        >
          {connecting
            ? "Connecting..."
            : checking
            ? "Checking..."
            : "Login with Wallet"}
        </button>
      </div>

      {walletAddress && (
        <p className="mt-2 text-[11px] text-zinc-500 break-all">
          Connected: {walletAddress}
        </p>
      )}
    </div>
  );
}
