import type { ImpureCircuitId, MidnightProviders } from '@midnight-ntwrk/midnight-js-types';
import type { DeployedContract, FoundContract } from '@midnight-ntwrk/midnight-js-contracts';
import { Contract, Ledger } from '../../../../counter/contract/index.cjs';
import { CounterPrivateState, createPrivateState } from '../../../../counter/witnesses.ts';

export type CounterCircuits = ImpureCircuitId<Contract<CounterPrivateState>>;

export const CounterPrivateStateId = 'counterPrivateState';

export type CounterProviders = MidnightProviders<CounterCircuits, typeof CounterPrivateStateId, CounterPrivateState>;

export type CounterContract = Contract<CounterPrivateState>;

export type DeployedCounterContract = DeployedContract<CounterContract> | FoundContract<CounterContract>;

export type UserAction = {
  increment: string | undefined;  
};

export type DerivedState = {
  readonly round: Ledger;
  readonly privateState: CounterPrivateState;
  readonly turns: UserAction;
};

export const emptyState: DerivedState = {
  round: {
    round: 0n,
    kycCommitment: new Uint8Array([]),
    amlCommitment: new Uint8Array([]),
    ctfCommitment: new Uint8Array([]),
    adaBalance: new Uint8Array([]),
    owner: { is_left: true, left: { bytes: new Uint8Array([]) }, right: { bytes: new Uint8Array([]) } },
  } as Ledger,
  privateState: createPrivateState(0),
  turns: { increment: undefined },
};
