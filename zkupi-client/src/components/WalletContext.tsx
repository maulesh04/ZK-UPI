"use client";

import { createContext, useContext } from "react";
import { useCardanoWallet } from "@/lib/useCardanoWallet";

const WalletContext = createContext<any>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const wallet = useCardanoWallet();
  return (
    <WalletContext.Provider value={wallet}>{children}</WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
