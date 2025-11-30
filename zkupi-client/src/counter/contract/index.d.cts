import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';

export type Witnesses<T> = {
  getKYC(context: __compactRuntime.WitnessContext<Ledger, T>): [T, { fullName: string,
                                                                     dateOfBirth: string,
                                                                     gender: string,
                                                                     nationality: string,
                                                                     mobileNumber: string,
                                                                     emailAddress: string,
                                                                     residentialAddress: string
                                                                   }];
  getAML(context: __compactRuntime.WitnessContext<Ledger, T>): [T, { occupation: string,
                                                                     annualIncomeBracket: string,
                                                                     sourceOfFunds: string
                                                                   }];
  getCTF(context: __compactRuntime.WitnessContext<Ledger, T>): [T, { fullName: string,
                                                                     dateOfBirth: string,
                                                                     address: string,
                                                                     countryOfOrigin: string,
                                                                     citizenshipInHighRiskCountry: boolean,
                                                                     residencyInSanctionedRegions: boolean,
                                                                     anyAffiliationWithNGOs: boolean,
                                                                     anyRelationshipWithArmedGroups: boolean
                                                                   }];
  getAdaBalance(context: __compactRuntime.WitnessContext<Ledger, T>): [T, bigint];
}

export type ImpureCircuits<T> = {
  mintZkINR(context: __compactRuntime.CircuitContext<T>,
            amount_0: bigint,
            nonce_0: Uint8Array,
            to_0: { is_left: boolean,
                    left: { bytes: Uint8Array },
                    right: { bytes: Uint8Array }
                  }): __compactRuntime.CircuitResults<T, []>;
  transferZkINR(context: __compactRuntime.CircuitContext<T>,
                to_0: { is_left: boolean,
                        left: { bytes: Uint8Array },
                        right: { bytes: Uint8Array }
                      },
                value_0: bigint): __compactRuntime.CircuitResults<T, boolean>;
}

export type PureCircuits = {
  getBurnAddress(): { is_left: boolean,
                      left: { bytes: Uint8Array },
                      right: { bytes: Uint8Array }
                    };
}

export type Circuits<T> = {
  mintZkINR(context: __compactRuntime.CircuitContext<T>,
            amount_0: bigint,
            nonce_0: Uint8Array,
            to_0: { is_left: boolean,
                    left: { bytes: Uint8Array },
                    right: { bytes: Uint8Array }
                  }): __compactRuntime.CircuitResults<T, []>;
  transferZkINR(context: __compactRuntime.CircuitContext<T>,
                to_0: { is_left: boolean,
                        left: { bytes: Uint8Array },
                        right: { bytes: Uint8Array }
                      },
                value_0: bigint): __compactRuntime.CircuitResults<T, boolean>;
  getBurnAddress(context: __compactRuntime.CircuitContext<T>): __compactRuntime.CircuitResults<T, { is_left: boolean,
                                                                                                    left: { bytes: Uint8Array
                                                                                                          },
                                                                                                    right: { bytes: Uint8Array
                                                                                                           }
                                                                                                  }>;
}

export type Ledger = {
  readonly round: bigint;
  readonly kycCommitment: Uint8Array;
  readonly amlCommitment: Uint8Array;
  readonly ctfCommitment: Uint8Array;
  readonly adaBalance: Uint8Array;
  readonly owner: { is_left: boolean,
                    left: { bytes: Uint8Array },
                    right: { bytes: Uint8Array }
                  };
}

export type ContractReferenceLocations = any;

export declare const contractReferenceLocations : ContractReferenceLocations;

export declare class Contract<T, W extends Witnesses<T> = Witnesses<T>> {
  witnesses: W;
  circuits: Circuits<T>;
  impureCircuits: ImpureCircuits<T>;
  constructor(witnesses: W);
  initialState(context: __compactRuntime.ConstructorContext<T>,
               _name_0: string,
               _symbol_0: string,
               _decimals_0: bigint,
               _owner_0: { is_left: boolean,
                           left: { bytes: Uint8Array },
                           right: { bytes: Uint8Array }
                         }): __compactRuntime.ConstructorResult<T>;
}

export declare function ledger(state: __compactRuntime.StateValue): Ledger;
export declare const pureCircuits: PureCircuits;
