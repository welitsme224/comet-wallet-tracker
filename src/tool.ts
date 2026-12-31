// Door VI: wallet activity and gift list tools.
// Usage: npm run tool   (or npm run tool -- "Add a scarf for my sister to the gift list.")
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import type OpenAI from "openai";
import { MODEL, createClient, loadConfig, systemMessage } from "./lib/client.js";
import { GIFTS_PATH, logTurn } from "./lib/log.js";
import { walletActivity } from "./lib/wallet.js";

type Gift = { person: string; gift: string; added: string };

const tools: OpenAI.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "summarize_wallet_activity",
      description: "Summarize an Ethereum address from a local transfer export. Returns exact ETH flows, excluding duplicate and removed transfers. No live chain access.",
      parameters: {
        type: "object",
        properties: { address: { type: "string", description: "0x followed by 40 hexadecimal characters" } },
        required: ["address"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_to_gift_list",
      description: "Add a gift idea for a person to the user's gift list.",
      parameters: {
        type: "object",
        properties: {
          person: { type: "string", description: "Who the gift is for" },
          gift: { type: "string", description: "The gift idea" },
        },
        required: ["person", "gift"],
      },
    },
  },
];

function readGifts(): Gift[] {
  return existsSync(GIFTS_PATH) ? (JSON.parse(readFileSync(GIFTS_PATH, "utf8")) as Gift[]) : [];
}

function runTool(name: string, rawArgs: string): string {
  if (name === "summarize_wallet_activity") {
    try {
      return JSON.stringify({ ok: true, ...walletActivity(JSON.parse(rawArgs)?.address) });
    } catch (error) {
      return JSON.stringify({ ok: false, error: error instanceof SyntaxError ? "Invalid JSON input." : "Check the Ethereum address and local transfer file." });
    }
  }
  if (name === "add_to_gift_list") {
    const args = JSON.parse(rawArgs || "{}") as Partial<Gift>;
    if (!args.person || !args.gift) return JSON.stringify({ ok: false, error: "person and gift are required" });
    const gifts = readGifts();
    gifts.push({ person: args.person, gift: args.gift, added: new Date().toISOString() });
    mkdirSync("data", { recursive: true });
    writeFileSync(GIFTS_PATH, JSON.stringify(gifts, null, 2));
    return JSON.stringify({ ok: true, count: gifts.length, list: gifts.map((g) => `${g.person}: ${g.gift}`) });
  }
  return JSON.stringify({ ok: false, error: `unknown tool ${name}` });
}

const config = loadConfig();
const client = createClient(config);
const messages: OpenAI.ChatCompletionMessageParam[] = [
  { role: "system", content: `${systemMessage(config)} Use summarize_wallet_activity for ETH flows. State the data source and preserve every digit. Net flow is not a live balance. You can also keep a gift list with add_to_gift_list.` },
];

async function turn(text: string): Promise<void> {
  messages.push({ role: "user", content: text });
  logTurn("user", text);
  // The model may call tools a few times before it answers in words.
  for (let step = 0; step < 5; step++) {
    const res = await client.chat.completions.create({ model: MODEL, messages, tools });
    const msg = res.choices[0]?.message;
    if (!msg) throw new Error("Missing model response.");
    messages.push(msg);
    const calls = msg.tool_calls ?? [];
    if (!calls.length) {
      const reply = msg.content?.trim();
      if (!reply) throw new Error("Empty model response.");
      console.log(`${config.name}: ${reply}\n`);
      logTurn("assistant", reply);
      return;
    }
    for (const call of calls) {
      if (call.type !== "function") continue;
      const result = runTool(call.function.name, call.function.arguments);
      console.log(`  [tool] ${call.function.name}(${call.function.arguments}) -> ${result}`);
      messages.push({ role: "tool", tool_call_id: call.id, content: result });
    }
  }
  throw new Error("Too many tool calls without an answer.");
}

const once = process.argv.slice(2).join(" ").trim();
if (once) {
  await turn(once);
} else {
  console.log(`Ask ${config.name} about wallet activity or your gift list. Type /exit to stop.`);
  console.log("Try: Summarize ETH flows for 0x1111111111111111111111111111111111111111.\n");
  const rl = createInterface({ input: stdin, output: stdout });
  while (true) {
    let text: string;
    try {
      text = (await rl.question("You: ")).trim();
    } catch {
      break;
    }
    if (!text) continue;
    if (text === "/exit" || text === "/quit") break;
    try {
      await turn(text);
    } catch (err) {
      console.error(`[error] ${(err as Error).message}`);
    }
  }
  rl.close();
}
