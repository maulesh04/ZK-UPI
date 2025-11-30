"use client";

import { useState } from "react";
import Login from "@/components/Login";
import RegisterWizard from "@/components/Register";

export default function AuthGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [isAuthed, setIsAuthed] = useState(false);
  const [activeWallet, setActiveWallet] = useState<string | null>(null);

  const handleAuthSuccess = (walletAddress: string) => {
    setActiveWallet(walletAddress);
    setIsAuthed(true);
  };

  // When NOT authenticated, show login / register UI
  if (!isAuthed) {
    return (
      <div className="w-full h-screen-min">
        <div className="w-full rounded-3xl border border-zinc-800 bg-black/60 p-6">
          {/* Switcher buttons */}
          <div className="flex mb-6 rounded-2xl bg-zinc-900 p-1 text-sm">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 rounded-2xl py-2 transition ${
                mode === "login" ? "bg-white text-black" : "text-zinc-400"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 rounded-2xl py-2 transition ${
                mode === "register" ? "bg-white text-black" : "text-zinc-400"
              }`}
            >
              Register
            </button>
          </div>

          {/* Auth forms */}
          {mode === "login" ? (
            <Login onSuccess={handleAuthSuccess} />
          ) : (
            <RegisterWizard onSuccess={handleAuthSuccess} />
          )}
        </div>
      </div>
    );
  }
  
  return <>{children}</>;
}
