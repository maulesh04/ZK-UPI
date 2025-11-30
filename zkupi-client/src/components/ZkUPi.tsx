"use client";

import { useEffect, useState } from "react";
import { BrowserWallet, type  Wallet } from "@meshsdk/core";
import { useCardanoWallet } from "@/utils/useCardanoWallet";
import { useWallet } from "./WalletContext";

type AvailableWallet = Wallet;

export default function ZkUpi() {
  const [amount, setAmount] = useState("0");
  const [upiId, setUpiId] = useState("user@paytm");
  const { adaBalance } = useWallet();
  const [adaPriceUSD, setAdaPriceUSD] = useState(0);
  const [inrAmount, setInrAmount] = useState(0);
  const [loading, setLoading] = useState(true);

  const handleMax = () => {
    setAmount(inrAmount.toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log({ amount, upiId });
  };

    useEffect(() => {
    const fetchAdaPrice = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/ada-price');
        const data = await res.json();
        
        if (data.price) {
          setAdaPriceUSD(data.price);
          
          // Calculate INR: adaBalance * adaPriceUSD * 88
          const balanceNum = parseFloat(adaBalance || '0');
          const usdValue = balanceNum * data.price;
          const inrValue = usdValue * 88;
          
          setInrAmount(Math.round(inrValue * 100) / 100); // Round to 2 decimals
        }
      } catch (error) {
        console.error('Failed to fetch ADA price:', error);
      } finally {
        setLoading(false);
      }
    };

    if (adaBalance) {
      fetchAdaPrice();
    }
  }, [adaBalance]);

  return (
    <div className="w-max max-w-md space-y-6">
      <section className="rounded-3xl bg-[#0B0B11] border border-zinc-800 px-6 py-6 space-y-4">
        <div className="text-sm text-zinc-400">Available Balance</div>
        <div className="text-4xl font-semibold tracking-tight">{adaBalance}</div>
        <div className="text-sm text-zinc-500">≈ ₹{inrAmount}</div>
        <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-xs text-zinc-500">Address hidden via ZK</span>
        </div>
        <div className="text-sm text-zinc-400">ZkINR Balance</div>
          <div className="text-md font-normal tracking-tight">7895</div>
        <div className="space-y-2 flex gap-2">
          
          <div className="rounded-2xl bg-black/40 border border-zinc-800 px-4 py-3 flex items-center">
            <input
              type="text"
              value={"input"}
              onChange={(e) => 0}
              className="w-full bg-transparent text-sm outline-none text-white"
            />
          </div>
          <button
          type="submit"
          className="w-max rounded-2xl h-10 bg-white text-black p-1 text-sm hover:bg-zinc-100 transition"
        >
          mint zkINR
        </button>
        </div>
        <div className="space-y-2 flex gap-2">
          <div className="rounded-2xl bg-black/40 border border-zinc-800 px-4 py-3 flex items-center">
            <input
              type="text"
              value={"input"}
              onChange={(e) => 0}
              className="w-full bg-transparent text-sm outline-none text-white"
            />
          </div>
          <button
          type="submit"
          className="w-max rounded-2xl bg-white text-black px-1 h-10 text-sm hover:bg-zinc-100 transition flex items-center"
        >
          burn zkINR
        </button>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl bg-[#050509] border border-zinc-800 px-6 py-6"
      >
        <div className="space-y-2">
          <div className="text-sm text-zinc-400">Generate Request</div>
          <label className="block text-xs text-zinc-500 mb-1">Amount</label>
          <div className="flex items-center gap-3">
            <div className="flex-1 rounded-2xl bg-black/40 border border-zinc-800 px-4 py-3 flex items-center">
              <input
                type="number"
                step="0.0001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-transparent text-sm outline-none text-white"
              />
            </div>
            <button
              type="button"
              onClick={handleMax}
              className="px-3 py-2 rounded-xl text-xs font-medium bg-zinc-900 border border-zinc-700 hover:border-zinc-500 transition"
            >
              MAX
            </button>
            <button
              type="button"
              className="px-3 py-2 rounded-xl text-xs font-medium bg-zinc-900 border border-zinc-700 flex items-center gap-1"
            >
              INR
              {/* <span className="text-[10px] text-zinc-500">▼</span> */}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs text-zinc-500">UPI ID</label>
          <div className="rounded-2xl bg-black/40 border border-zinc-800 px-4 py-3 flex items-center">
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full bg-transparent text-sm outline-none text-white"
            />
          </div>
        </div>

        <section className="rounded-2xl bg-[#0B0B11] border border-zinc-800 px-4 py-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔒</span>
            <span className="font-medium text-sm">Privacy Checks</span>
          </div>
          <ul className="space-y-2 text-xs text-zinc-400">
            <li className="flex gap-2">
              <span className="text-emerald-500">✓</span>
              <span>Fund ownership verified without revealing wallet</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-500">✓</span>
              <span>KYC validated without exposing identity</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-500">✓</span>
              <span>AML compliance through ZK circuits</span>
            </li>
          </ul>
        </section>

        <div className="flex gap-4 text-center text-xs">
          <div className="flex-1 rounded-2xl bg-[#0B0B11] border border-zinc-800 px-4 py-3">
            <div className="text-base font-semibold">₹2.5</div>
            <div className="text-zinc-500 mt-1">Network Fee</div>
          </div>
          <div className="flex-1 rounded-2xl bg-[#0B0B11] border border-zinc-800 px-4 py-3">
            <div className="text-base font-semibold">~30s</div>
            <div className="text-zinc-500 mt-1">Settlement</div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full mt-2 rounded-2xl bg-white text-black font-semibold py-3 text-sm hover:bg-zinc-100 transition"
        >
          Generate ZK Proof &amp; Add request
        </button>
      </form>
    </div>
  );
}