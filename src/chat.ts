// Doors I and II: a streamed, multi-turn chat. Every turn goes to data/log.jsonl.
import { mkdirSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import type OpenAI from "openai";
import { MODEL, createClient, loadConfig, systemMessage } from "./lib/client.js";
import { LOG_PATH, logTurn } from "./lib/log.js";

const config = loadConfig();
const started = Date.now();
let client: OpenAI | undefined;
const messages: OpenAI.ChatCompletionMessageParam[] = [{ role: "system", content: systemMessage(config) }];

function banner() {
  console.log(`\n${config.name}  /  ${MODEL}  /  ${config.sourceId}\nLog: ${LOG_PATH}   •   /help   •   /exit\n`);
}

banner();

const rl = createInterface({ input: stdin, output: stdout });
rl.on("SIGINT", () => {
  rl.close();
  process.exit(0);
});

while (true) {
  let text: string;
  try {
    text = (await rl.question("You: ")).trim();
  } catch {
    break; // input closed
  }
  if (!text) continue;
  if (text === "/exit" || text === "/quit") break;
  if (text.startsWith("/")) {
    const history = messages.slice(1);
    switch (text) {
      case "/profile":
        console.log(`${config.name} by Xc000 • 0G Private Computer • ${MODEL} • Node ${process.version} (${process.platform})`);
        break;
      case "/stats":
        console.log(`Pesan: ${history.length / 2} • Balasan: ${history.length / 2} • Durasi: ${Math.floor((Date.now() - started) / 1000)} detik`);
        break;
      case "/history":
        for (const m of history) console.log(`${m.role}: ${m.content}`);
        break;
      case "/export": {
        const file = `data/session-${Date.now()}.json`;
        mkdirSync("data", { recursive: true });
        writeFileSync(file, JSON.stringify(history, null, 2), { mode: 0o600, flag: "wx" });
        console.log(`Ekspor tersimpan di ${file}`);
        break;
      }
      case "/clear":
        console.clear();
        banner();
        break;
      default:
        console.log("/profile   /stats   /history   /export   /clear (layar saja)   /exit");
    }
    continue;
  }

  client ??= createClient(config);
  messages.push({ role: "user", content: text });
  logTurn("user", text);

  stdout.write(`${config.name}: `);
  let reply = "";
  try {
    const stream = await client.chat.completions.create({ model: MODEL, messages, stream: true });
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? "";
      reply += delta;
      stdout.write(delta);
    }
    if (!reply.trim()) throw new Error("Balasan kosong.");
  } catch (err) {
    console.error(`\n[error] ${(err as Error).message}`);
    messages.pop();
    continue;
  }
  stdout.write("\n\n");

  messages.push({ role: "assistant", content: reply });
  logTurn("assistant", reply);
}

rl.close();
