import { address } from "@solana/kit";
import { createClient } from "./client";

main();

async function main() {
  const client = await createClient();
  const { value: balance } = await client.rpc
    .getBalance(client.wallet.address)
    .send();
  console.log(balance);
}
