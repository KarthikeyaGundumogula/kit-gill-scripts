import type { Client } from "./src/client";
import {
  appendTransactionMessageInstructions,
  appendTransactionMessageInstruction,
  createTransactionMessage,
  generateKeyPairSigner,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
} from "@solana/kit";
import { getCreateAccountInstruction } from "@solana-program/system";
import {
  estimateComputeUnitLimitFactory,
  getSetComputeUnitLimitInstruction,
  getSetComputeUnitPriceInstruction,
} from "@solana-program/compute-budget";
import {
  getInitializeMintInstruction,
  getMintSize,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";

const setComputeLimitIx = getSetComputeUnitLimitInstruction({
  units: 50_000,
});
const setComputePriceIx = getSetComputeUnitPriceInstruction({
  microLamports: 10_000,
});

export async function createMint(
  client: Client,
  options: { decimals?: number }
) {
  const mintSize = getMintSize();
  const [mint, rentExemption] = await Promise.all([
    generateKeyPairSigner(),
    client.rpc.getMinimumBalanceForRentExemption(BigInt(mintSize)).send(),
  ]);

  const createAccountIx = getCreateAccountInstruction({
    payer: client.wallet,
    newAccount: mint,
    space: mintSize,
    lamports: rentExemption,
    programAddress: TOKEN_PROGRAM_ADDRESS,
  });
  const initializeMintIx = getInitializeMintInstruction({
    mint: mint.address,
    decimals: options.decimals ?? 0,
    mintAuthority: client.wallet.address,
  });

  const { value: latestBlockhash } = await client.rpc
    .getLatestBlockhash()
    .send();
  const txMsg = pipe(
    createTransactionMessage({ version: 0 }),
    (tx) => setTransactionMessageFeePayer(client.wallet.address, tx),
    (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
    (tx) =>
      appendTransactionMessageInstructions(
        [createAccountIx, initializeMintIx],
        tx
      ),
  );

  const estimateComputeUnitLimit = estimateComputeUnitLimitFactory({ rpc: client.rpc })
  const computeUnitsEstimate = await estimateComputeUnitLimit(txMsg);

  const txMsgWithComputeLimit = appendTransactionMessageInstruction(
    getSetComputeUnitLimitInstruction({ units: computeUnitsEstimate }),
    txMsg
  )
}
