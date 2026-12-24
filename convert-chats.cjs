const fs = require("fs");

for (const file of fs.readdirSync("ai-chats")) {
  if (!file.endsWith(".jsonl")) continue;
  const lines = fs.readFileSync(`ai-chats/${file}`, "utf8").split("\n");
  const out = lines.filter((l) => l.trim()).map((line) => {
    const s = JSON.parse(line);
    let text = `## Step ${s.step_index}: ${s.source} (${s.type})\n\n`;
    if (s.content) text += `~~~~text\n${s.content}\n~~~~\n\n`;
    const { step_index, source, type, content, ...rest } = s;
    if (Object.keys(rest).length) {
      text += `~~~~json\n${JSON.stringify(rest, null, 2)}\n~~~~\n\n`;
    }
    return text;
  });
  fs.writeFileSync(`ai-chats/${file.replace(".jsonl", ".md")}`, out.join(""));
  console.log("Converted", file);
}