import { unwrapOption } from "@solana/kit";
import { fetchMint } from "@solana-program/token";

import { createClient } from "./client";
import { createMint } from "./create-mint";

async function main() {
  const client = await createClient();
  const mintAddress = await createMint(client, { decimals: 2 });
  const mintAccount = await fetchMint(client.rpc, mintAddress);
  console.log(`Mint created: ${mintAddress}.`);
  console.log(`Mint lamports: ${mintAccount.lamports}.`);
  console.log(
    `Mint authority: ${unwrapOption(mintAccount.data.mintAuthority)}.`
  );
  console.log(`Mint decimals: ${mintAccount.data.decimals}.`);
  console.log(`Mint supply: ${mintAccount.data.supply}.`);
}

main()
