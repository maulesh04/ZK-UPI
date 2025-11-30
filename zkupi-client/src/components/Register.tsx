"use client";

import { supabase } from "../lib/supbaseClient"
import { useEffect, useState } from "react";
import { BrowserWallet, type Wallet } from "@meshsdk/core";
import { MidnightWallet } from "../modules/midnight/wallet-widget/index.ts";

type AvailableWallet = Wallet;

type KycData = {
  fullName: string;
  dob: string;
  gender: string;
  nationality: string;
  mobile: string;
  email: string;
  residentialAddress: string;
  permanentAddress: string;
  idDocType: string;
  idDocNumber: string;
  idIssueDate: string;
  idExpiryDate: string;
  addressProofType: string;
  addressProofNumber: string;
  imageUrl: string;
  imageFile: File | null;
  consentKyc: boolean;
  consentAuthenticity: boolean;
};

type AmlData = {
  occupation: string;
  incomeBracket: string;
  sourceOfFunds: string;
  amlFullName: string;
  amlDob: string;
  amlCountry: string;
  fundsLegit: boolean;
  noMoneyLaundering: boolean;
};

type CtfData = {
  ctfFullName: string;
  ctfDob: string;
  ctfAddress: string;
  ctfCountryOrigin: string;
  ctfNationalId: string;
  highRiskCitizen: string;
  highRiskResident: string;
  ngoAffiliation: string;
  armedGroupRelation: string;
  noTerrorGroups: boolean;
  noTerrorFinancing: boolean;
};

type RegistrationData = {
  walletAddress: string | null;
  networkId: number | null;
  adaBalance: string | null;
  kyc: KycData;
  aml: AmlData;
  ctf: CtfData;
};

const initialKyc: KycData = {
  fullName: "",
  dob: "",
  gender: "",
  nationality: "",
  mobile: "",
  email: "",
  residentialAddress: "",
  permanentAddress: "",
  idDocType: "Aadhar",
  idDocNumber: "",
  idIssueDate: "",
  idExpiryDate: "",
  addressProofType: "",
  addressProofNumber: "",
  imageUrl: "",
  imageFile:null,
  consentKyc: false,
  consentAuthenticity: false,
};

const initialAml: AmlData = {
  occupation: "",
  incomeBracket: "",
  sourceOfFunds: "",
  amlFullName: "",
  amlDob: "",
  amlCountry: "",
  fundsLegit: false,
  noMoneyLaundering: false,
};

const initialCtf: CtfData = {
  ctfFullName: "",
  ctfDob: "",
  ctfAddress: "",
  ctfCountryOrigin: "",
  ctfNationalId: "",
  highRiskCitizen: "no",
  highRiskResident: "no",
  ngoAffiliation: "",
  armedGroupRelation: "no",
  noTerrorGroups: false,
  noTerrorFinancing: false,
};

export default function RegisterWizard({
  onSuccess,
}: {
  onSuccess: (walletAddress: string) => void;
}) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);

  // wallet state
  const [availableWallets, setAvailableWallets] = useState<AvailableWallet[]>([]);
  const [connecting, setConnecting] = useState(false);
  const [connectedWallet, setConnectedWallet] = useState<BrowserWallet | null>(null);
  const [selectedWalletName, setSelectedWalletName] = useState<string>("");
  const [networkId, setNetworkId] = useState<number | null>(null);
  const [lovelace, setLovelace] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // overall registration data
  const adaBalance =
    lovelace != null ? (Number(lovelace) / 1_000_000).toFixed(6) : null;

  const [kyc, setKyc] = useState<KycData>(initialKyc);
  const [aml, setAml] = useState<AmlData>(initialAml);
  const [ctf, setCtf] = useState<CtfData>(initialCtf);

  // load available wallets
  useEffect(() => {
    const loadWallets = async () => {
      try {
        const wallets = await BrowserWallet.getAvailableWallets();
        setAvailableWallets(wallets);
        if (wallets.length > 0) {
          setSelectedWalletName(wallets[0].name);
        }
      } catch (err) {
        console.error(err);
        setError("No CIP-30 wallets found or BrowserWallet not available.");
      }
    };
    loadWallets();
  }, []);

  const handleConnect = async () => {
    if (!selectedWalletName) return;
    setError(null);
    setConnecting(true);

    try {
      const wallet = await BrowserWallet.enable(selectedWalletName);
      setConnectedWallet(wallet);

      const nid = await wallet.getNetworkId();
      setNetworkId(nid);

      const l = await wallet.getLovelace();
      setLovelace(l.toString());

      const addresses = await wallet.getUsedAddresses();
      const first = addresses[0] ?? null;
      setWalletAddress(first);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Failed to connect wallet.");
      setConnectedWallet(null);
      setNetworkId(null);
      setLovelace(null);
      setWalletAddress(null);
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setConnectedWallet(null);
    setNetworkId(null);
    setLovelace(null);
    setWalletAddress(null);
  };

  const uploadImage = async () => {
  if (!kyc.imageFile) return;

  const file = kyc.imageFile;
  const fileName = `kyc/${Date.now()}-${file.name}`;

  const { data, error } = await supabase.storage
    .from("kyc-docs")              // bucket name
    .upload(fileName, file);

  if (error) {
    console.error(error);
    return;
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from("kyc-docs")
    .getPublicUrl(fileName);

  setKyc((prev) => ({ ...prev, imageUrl: urlData.publicUrl }));
};

 const nextStep = async () => {
  setError(null);
  // Validate checkboxes before moving to next step
  if (step === 1 ){
     await uploadImage();
  }
  if (step === 1 && !validateKycStep()) {
    setError("Please fill all mandatory fields and check all consent boxes.");
    return;
  }
  
  if (step === 2 && !validateAmlStep()) {
    setError("Please fill all mandatory fields and check all declaration boxes.");
    return;
  }
  
  setError(null); // Clear error if validation passes
  setStep((s) => (s < 3 ? ((s + 1) as any) : s));
};

  const prevStep = () => {
    setStep((s) => (s > 0 ? ((s - 1) as any) : s));
  };

  const validateKycStep = () => {
      const mandatoryFields = [
    kyc.fullName,
    kyc.dob,
    kyc.gender,
    kyc.nationality,
    kyc.mobile,
    kyc.email,
    kyc.residentialAddress,
    kyc.idDocType,
    kyc.idDocNumber,
    kyc.imageUrl
  ];
    const allFieldsFilled = mandatoryFields.every(field => field.trim() !== "");
    const checkboxesChecked = kyc.consentKyc && kyc.consentAuthenticity;
  return allFieldsFilled && checkboxesChecked;
};

const validateAmlStep = () => {
    const mandatoryFields = [
    aml.occupation,
    aml.incomeBracket,
    aml.sourceOfFunds,
    aml.amlFullName,
    aml.amlDob,
    aml.amlCountry,
  ];
  
  const allFieldsFilled = mandatoryFields.every(field => field.trim() !== "");
  const checkboxesChecked = aml.fundsLegit && aml.noMoneyLaundering;

  return allFieldsFilled && checkboxesChecked;
};

const validateCtfStep = () => {
    const mandatoryFields = [
    ctf.ctfFullName,
    ctf.ctfDob,
    ctf.ctfAddress,
    ctf.ctfCountryOrigin,
    ctf.ctfNationalId,
  ];
  
  const allFieldsFilled = mandatoryFields.every(field => field.trim() !== "");
  const checkboxesChecked = ctf.noTerrorGroups && ctf.noTerrorFinancing;
  
  return allFieldsFilled && checkboxesChecked;
};

  const handleSubmitAll = async () => {
    if (!validateCtfStep()) {
    setError("Please check all required declaration boxes to submit.");
    return;
  }
    setError(null)
    const payload: RegistrationData = {
      walletAddress,
      networkId,
      adaBalance,
      kyc,
      aml,
      ctf,
    };

     const { data, error } = await supabase
    .from("onboarding_profiles")
    .insert({
      wallet_address: payload.walletAddress,
      network_id: payload.networkId,
      ada_balance: payload.adaBalance ? Number(payload.adaBalance) : null,
      kyc: payload.kyc,
      aml: payload.aml,
      ctf: payload.ctf,
    })
    .select()
    .single();

  if (error) {
    console.error(error);
    // surface to UI
    setError(error.message);
    return;
  }

  console.log("Inserted onboarding row", data);
  if (walletAddress) {
    onSuccess(walletAddress);
  }
  };

  const stepLabels = ["Wallet", "KYC", "AML", "CTF"];

  return (
    <div className="w-full h-screen-min">
      {/* Stepper */}
      <div className="mb-6 flex items-center justify-between text-xs text-zinc-400">
        {stepLabels.map((label, index) => {
          const isActive = index === step;
          const isDone = index < step;
          return (
            <div key={label} className="flex flex-1 items-center">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] ${
                  isDone
                    ? "bg-emerald-500 text-black"
                    : isActive
                    ? "bg-white text-black"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {index + 1}
              </div>
              <span className="ml-2 mr-2">{label}</span>
              {index < stepLabels.length - 1 && (
                <div
                  className={`h-px flex-1 ${
                    index < step ? "bg-emerald-500" : "bg-zinc-700"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step content */}
      {step === 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Connect Cardano & Midnight Wallet</h2>

          {error && (
            <p className="rounded-xl border border-red-500 bg-red-950 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <div className="space-y-3">
            <label className="block text-xs text-zinc-400">Select Wallet</label>
            <select
              value={selectedWalletName}
              onChange={(e) => setSelectedWalletName(e.target.value)}
              className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm outline-none"
            >
              {availableWallets.length === 0 && (
                <option value="">No wallets detected</option>
              )}
              {availableWallets.map((w) => (
                <option key={w.name} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <MidnightWallet />
            {connectedWallet ? (
              <button
                type="button"
                onClick={handleDisconnect}
                className="flex-1 rounded-2xl bg-zinc-900 px-4 py-2 text-sm hover:bg-zinc-800"
              >
                Disconnect
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConnect}
                disabled={connecting || !selectedWalletName}
                className="flex-1 rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-60"
              >
                {connecting ? "Connecting..." : "Connect Wallet"}
              </button>
            )}
            <button
              type="button"
              onClick={nextStep}
              disabled={!walletAddress}
              className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50"
            >
              Continue
            </button>
          </div>

          {walletAddress && (
            <div className="mt-3 space-y-1 rounded-2xl bg-[#0B0B11] px-4 py-3 text-xs text-zinc-400">
              <div>
                <span className="font-semibold text-zinc-200">Wallet ID:</span>{" "}
                <span className="break-all">{walletAddress}</span>
              </div>
              <div>
                Network:{" "}
                {networkId === 1
                  ? "Mainnet"
                  : networkId === 0
                  ? "Testnet / Preprod"
                  : networkId ?? "Unknown"}
              </div>
              {adaBalance && <div>Balance: {adaBalance} ADA</div>}
            </div>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">KYC Details</h2>

          {/* Personal details */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Full Name"
              value={kyc.fullName}
              onChange={(e) => setKyc({ ...kyc, fullName: e.target.value })}
            />
            <input
              type="date"
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Date of Birth"
              value={kyc.dob}
              onChange={(e) => setKyc({ ...kyc, dob: e.target.value })}
            />
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Gender"
              value={kyc.gender}
              onChange={(e) => setKyc({ ...kyc, gender: e.target.value })}
            />
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Nationality"
              value={kyc.nationality}
              onChange={(e) => setKyc({ ...kyc, nationality: e.target.value })}
            />
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Mobile Number"
              value={kyc.mobile}
              onChange={(e) => setKyc({ ...kyc, mobile: e.target.value })}
            />
            <input
              type="email"
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Email Address"
              value={kyc.email}
              onChange={(e) => setKyc({ ...kyc, email: e.target.value })}
            />
          </div>

          <textarea
            className="mt-2 w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
            placeholder="Residential Address"
            value={kyc.residentialAddress}
            onChange={(e) =>
              setKyc({ ...kyc, residentialAddress: e.target.value })
            }
          />
          {/* <textarea
            className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
            placeholder="Permanent Address (optional)"
            value={kyc.permanentAddress}
            onChange={(e) =>
              setKyc({ ...kyc, permanentAddress: e.target.value })
            }
          /> */}

          {/* ID document */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                ID Document Type
              </label>
              <select
                className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
                value={kyc.idDocType}
                onChange={(e) =>
                  setKyc({ ...kyc, idDocType: e.target.value })
                }
              >
                <option value="Aadhar">Aadhar</option>
                <option value="PAN">PAN</option>
                <option value="Passport">Passport</option>
              </select>
            </div>
            {/* <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="ID Document Type (Aadhaar / PAN / Passport)"
              value={kyc.idDocType}
              onChange={(e) => setKyc({ ...kyc, idDocType: e.target.value })}
            /> */}
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="ID Document Number"
              value={kyc.idDocNumber}
              onChange={(e) => setKyc({ ...kyc, idDocNumber: e.target.value })}
            />
            {/* <input
              type="date"
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Issue Date"
              value={kyc.idIssueDate}
              onChange={(e) => setKyc({ ...kyc, idIssueDate: e.target.value })}
            />
            <input
              type="date"
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Expiry Date"
              value={kyc.idExpiryDate}
              onChange={(e) => setKyc({ ...kyc, idExpiryDate: e.target.value })}
            /> */}
          </div>

          {/* Address proof + selfie URLs (hook up to Supabase storage later) */}
          {/* <input
            className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
            placeholder="Address Proof Type"
            value={kyc.addressProofType}
            onChange={(e) =>
              setKyc({ ...kyc, addressProofType: e.target.value })
            }
          />
          <input
            className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
            placeholder="Address Proof Number (optional)"
            value={kyc.addressProofNumber}
            onChange={(e) =>
              setKyc({ ...kyc, addressProofNumber: e.target.value })
            }
          /> */}
          <input
            type="file"
            accept="image/*"
            className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
            onChange={(e) => setKyc({ ...kyc, imageFile: e.target.files?.[0] ?? null  })}
          />

          {/* Declarations */}
          <div className="mt-2 space-y-2 text-xs text-zinc-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={kyc.consentKyc}
                onChange={(e) =>
                  setKyc({ ...kyc, consentKyc: e.target.checked })
                }
              />
              <span>Consent for KYC</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={kyc.consentAuthenticity}
                onChange={(e) =>
                  setKyc({ ...kyc, consentAuthenticity: e.target.checked })
                }
              />
              <span>Documents are authentic and valid</span>
            </label>
          </div>

          <div className="mt-4 flex justify-between">
            <button
              type="button"
              onClick={prevStep}
              className="rounded-2xl bg-zinc-900 px-4 py-2 text-sm"
            >
              Back
            </button>
            <button
              type="button"
              onClick={nextStep}
              className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-black"
            >
              Continue to AML
            </button>
          </div>
        </div>
      )}

            {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">AML Details</h2>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Occupation / Employment Type"
              value={aml.occupation}
              onChange={(e) =>
                setAml({ ...aml, occupation: e.target.value })
              }
            />
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Annual Income Bracket"
              value={aml.incomeBracket}
              onChange={(e) =>
                setAml({ ...aml, incomeBracket: e.target.value })
              }
            />
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Source of Funds"
              value={aml.sourceOfFunds}
              onChange={(e) =>
                setAml({ ...aml, sourceOfFunds: e.target.value })
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Full Legal Name"
              value={aml.amlFullName}
              onChange={(e) =>
                setAml({ ...aml, amlFullName: e.target.value })
              }
            />
            <input
              type="date"
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="DOB"
              value={aml.amlDob}
              onChange={(e) => setAml({ ...aml, amlDob: e.target.value })}
            />
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Country of Residence"
              value={aml.amlCountry}
              onChange={(e) =>
                setAml({ ...aml, amlCountry: e.target.value })
              }
            />
          </div>

          <div className="space-y-2 text-xs text-zinc-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={aml.fundsLegit}
                onChange={(e) =>
                  setAml({ ...aml, fundsLegit: e.target.checked })
                }
              />
              <span>Funds are from legitimate sources</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={aml.noMoneyLaundering}
                onChange={(e) =>
                  setAml({
                    ...aml,
                    noMoneyLaundering: e.target.checked,
                  })
                }
              />
              <span>No involvement in money laundering</span>
            </label>
          </div>

          <div className="mt-4 flex justify-between">
            <button
              type="button"
              onClick={prevStep}
              className="rounded-2xl bg-zinc-900 px-4 py-2 text-sm"
            >
              Back
            </button>
            <button
              type="button"
              onClick={nextStep}
              className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-black"
            >
              Continue to CTF
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">CTF Details</h2>

          {/* Screening info */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Full Name"
              value={ctf.ctfFullName}
              onChange={(e) =>
                setCtf({ ...ctf, ctfFullName: e.target.value })
              }
            />
            <input
              type="date"
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Date of Birth"
              value={ctf.ctfDob}
              onChange={(e) =>
                setCtf({ ...ctf, ctfDob: e.target.value })
              }
            />
          </div>

          <textarea
            className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
            placeholder="Address"
            value={ctf.ctfAddress}
            onChange={(e) =>
              setCtf({ ...ctf, ctfAddress: e.target.value })
            }
          />

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="Country of Origin"
              value={ctf.ctfCountryOrigin}
              onChange={(e) =>
                setCtf({ ...ctf, ctfCountryOrigin: e.target.value })
              }
            />
            <input
              className="rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              placeholder="National ID (PAN / Aadhaar / Passport)"
              value={ctf.ctfNationalId}
              onChange={(e) =>
                setCtf({ ...ctf, ctfNationalId: e.target.value })
              }
            />
          </div>

          {/* High-risk indicators */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-sm">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Citizenship in high-risk country
              </label>
              <select
                className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
                value={ctf.highRiskCitizen}
                onChange={(e) =>
                  setCtf({ ...ctf, highRiskCitizen: e.target.value })
                }
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Residency in sanctioned regions
              </label>
              <select
                className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
                value={ctf.highRiskResident}
                onChange={(e) =>
                  setCtf({ ...ctf, highRiskResident: e.target.value })
                }
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>

          <input
            className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
            placeholder="Affiliation with NGOs / Organizations (optional)"
            value={ctf.ngoAffiliation}
            onChange={(e) =>
              setCtf({ ...ctf, ngoAffiliation: e.target.value })
            }
          />

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Any relationship with armed groups
            </label>
            <select
              className="w-full rounded-2xl border border-zinc-800 bg-black/40 px-3 py-2 text-sm"
              value={ctf.armedGroupRelation}
              onChange={(e) =>
                setCtf({ ...ctf, armedGroupRelation: e.target.value })
              }
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          {/* Declarations */}
          <div className="space-y-2 text-xs text-zinc-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={ctf.noTerrorGroups}
                onChange={(e) =>
                  setCtf({ ...ctf, noTerrorGroups: e.target.checked })
                }
              />
              <span>No association with terrorist groups</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={ctf.noTerrorFinancing}
                onChange={(e) =>
                  setCtf({ ...ctf, noTerrorFinancing: e.target.checked })
                }
              />
              <span>No involvement in terrorist financing</span>
            </label>
          </div>

          <div className="mt-4 flex justify-between">
            <button
              type="button"
              onClick={prevStep}
              className="rounded-2xl bg-zinc-900 px-4 py-2 text-sm"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleSubmitAll}
              className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-black"
            >
              Submit &amp; Register
            </button>
                </div>
              </div>
            )}
            </div>
          );
      }