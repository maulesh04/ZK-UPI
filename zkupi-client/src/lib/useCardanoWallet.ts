"use client";

import { useEffect, useState } from "react";
import { BrowserWallet, type Wallet } from "@meshsdk/core";

export type AvailableWallet = Wallet;

export function useCardanoWallet() {
  const [availableWallets, setAvailableWallets] = useState<AvailableWallet[]>([]);
  const [selectedWalletName, setSelectedWalletName] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connectedWallet, setConnectedWallet] = useState<BrowserWallet | null>(null);
  const [networkId, setNetworkId] = useState<number | null>(null);
  const [lovelace, setLovelace] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adaBalance, setAdaBalance] = useState<string | null>(null);

  useEffect(() => {
    const loadWallets = async () => {
      try {
        const wallets = await BrowserWallet.getAvailableWallets();
        setAvailableWallets(wallets ?? []);
        if (wallets.length > 0) setSelectedWalletName(wallets[0].name);
      } catch (err) {
        console.error(err);
        setError("No CIP-30 wallets found or BrowserWallet not available.");
      }
    };
    loadWallets();
  }, []);

  const connect = async () => {
    if (!selectedWalletName) return null;
    setError(null);
    setConnecting(true);
    try {
      const wallet = await BrowserWallet.enable(selectedWalletName);
      setConnectedWallet(wallet);

      const nid = await wallet.getNetworkId();
      setNetworkId(nid);

      const lovelace = await wallet.getLovelace();
      setLovelace(lovelace.toString());
      
      setAdaBalance(lovelace != null ? (Number(lovelace) / 1_000_000).toFixed(6) : null)

      const used = await wallet.getUsedAddresses();
      const first = used[0] ?? null;
      setWalletAddress(first);

      return first;
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Failed to connect wallet.");
      setConnectedWallet(null);
      setNetworkId(null);
      setLovelace(null);
      setWalletAddress(null);
      return null;
    } finally {
      setConnecting(false);
    }
  };

  const disconnect = () => {
    setConnectedWallet(null);
    setNetworkId(null);
    setLovelace(null);
    setWalletAddress(null);
  };

  return {
    availableWallets,
    selectedWalletName,
    setSelectedWalletName,
    connecting,
    connectedWallet,
    networkId,
    adaBalance,
    walletAddress,
    error,
    connect,
    disconnect,
  };
}
