import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';
import { Witnesses } from '../counter/contract/index.d.cts';


export type CounterPrivateState = {
    privateCounter: number;
};

export type CounterWitnesses = Witnesses<CounterPrivateState>;

/**
 * Create a new CounterPrivateState.
 */
export const createPrivateState = (value: number): CounterPrivateState => ({
    privateCounter: value,
});

/**
 * Example implementation of witnesses for CounterPrivateState.
 * These are stubs; adapt logic as needed.
 */
export const witnesses: CounterWitnesses = {
    getKYC(context) {
        // Replace with real mapping or secrets as required
        return [
            context.privateState,
            {
                fullName: "John Doe",
                dateOfBirth: "1990-01-01",
                gender: "Other",
                nationality: "Neverland",
                mobileNumber: "1234567890",
                emailAddress: "johndoe@example.com",
                residentialAddress: "123 Unknown St"
            }
        ];
    },
    getAML(context) {
        // Replace with real mapping or secrets as required
        return [
            context.privateState,
            {
                occupation: "Developer",
                annualIncomeBracket: "50k-100k",
                sourceOfFunds: "Employment"
            }
        ];
    },
    getCTF(context) {
        // Replace with real mapping or secrets as required
        return [
            context.privateState,
            {
                fullName: "John Doe",
                dateOfBirth: "1990-01-01",
                address: "123 Unknown St",
                countryOfOrigin: "Neverland",
                citizenshipInHighRiskCountry: false,
                residencyInSanctionedRegions: false,
                anyAffiliationWithNGOs: false,
                anyRelationshipWithArmedGroups: false
            }
        ];
    },
    getAdaBalance(context) {
        // Example: Encode privateCounter as a "balance"
        return [context.privateState, BigInt(context.privateState.privateCounter)];
    }
};