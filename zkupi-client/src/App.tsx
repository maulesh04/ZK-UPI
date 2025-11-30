import { BrowserRouter, Route, Routes } from "react-router-dom";
import { MidnightMeshProvider } from "@meshsdk/midnight-react";
import * as pino from "pino";
import {
  NetworkId,
  setNetworkId,
} from "@midnight-ntwrk/midnight-js-network-id";
import { ThemeProvider } from "./components/theme-provider";
import { MainLayout } from "./layouts/layout";
import { MeshProvider } from "@meshsdk/react"
import ZkUpi from "./components/ZkUPi"; // Your component
import AuthGate from "./components/Auth"; // Your Auth wrapper
import { WalletProvider } from "./components/WalletContext.tsx"
import { Counter } from "./pages/counter/index.tsx";
import { CounterAppProvider } from "@/modules/midnight/counter-ui";

export const logger = pino.pino({ level: "trace" });

// Midnight network config (keep as-is)
setNetworkId(NetworkId.Undeployed);
const contractAddress =
  "0200616f9ecf9710f508bf13f7f98dacbed239a0f38fb289f08d532d7b367dd57505";



function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      {" "}
      {/* Changed to dark */}
      <MidnightMeshProvider logger={logger}>
        <CounterAppProvider contractAddress={contractAddress} logger={logger}>
        <MeshProvider>
          <WalletProvider>
        <BrowserRouter basename="/">
          <Routes>
            <Route element={<MainLayout />}>
              {/* Your ZKUPI main page */}
              <Route
                path="/"
                element={
                  <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-black via-[#050711] to-gray-900">
                    <div className="flex w-full max-w-md flex-col items-stretch gap-4 px-4">
                      <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-white">
                          ZKUPI
                        </h1>
                        <p className="text-sm text-zinc-400 mt-1">
                          zero-knowledge powered
                        </p>
                      </div>
                      <AuthGate>
                        <ZkUpi />
                      </AuthGate>
                    </div>
                  </div>
                }
              />

              {/* Keep existing pages if needed */}
              <Route path="/wallet-ui" element={<div>Wallet UI</div>} />
              <Route path="/counter" element={<Counter/>} />
            </Route>
          </Routes>
        </BrowserRouter>
        </WalletProvider>
        </MeshProvider>
        </CounterAppProvider>
      </MidnightMeshProvider>
    </ThemeProvider>
  );
}

export default App;
