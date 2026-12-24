import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { createInterface } from "node:readline";

const read = (file: string) => readFileSync(file, "utf8");
const pkg = JSON.parse(read("package.json"));
if (!pkg.scripts.init || existsSync(".env")) {
  throw new Error("Запускайте init в новой копии шаблона до создания .env.");
}

const input = createInterface({ input: process.stdin });
const lines = input[Symbol.asyncIterator]();

async function ask(
  label: string,
  fallback = "",
  valid = (value: string) => Boolean(value),
) {
  while (true) {
    process.stdout.write(label + (fallback ? ` [${fallback}]` : "") + ": ");
    const answer = await lines.next();
    if (answer.done) throw new Error("Ввод прерван. Файлы не изменены.");
    const value = answer.value.trim() || fallback;
    if (valid(value)) return value;
    console.log("Проверьте значение и повторите ввод.");
  }
}

async function yes(label: string) {
  const answer = await ask(label, "нет", (value) =>
    /^(да|нет|y|n|yes|no)$/i.test(value),
  );
  return /^(да|yes|y)$/i.test(answer);
}

function validOrigin(value: string) {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return (
    ["http:", "https:"].includes(url.protocol) &&
    !url.username &&
    !url.password &&
    url.pathname === "/" &&
    !url.search &&
    !url.hash
  );
}

async function init() {
  const folder = basename(process.cwd())
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-");
  const name = await ask(
    "Имя пакета",
    folder.replace(/^-+|-+$/g, "") || "my-site",
    (value) => /^[a-z0-9][a-z0-9._-]{0,213}$/.test(value),
  );
  const title = await ask("Название сайта", name);
  const description = await ask("Описание (необязательно)", "", () => true);
  const author = await ask("Автор (необязательно)", "", () => true);
  const origin = new URL(
    await ask("Адрес сайта без пути", "http://localhost:4321", validOrigin),
  ).origin;
  const lang = await ask("Язык (ru, en или en-GB)", "ru", (value) => {
    try {
      return Boolean(new Intl.Locale(value).maximize().region);
    } catch {
      return false;
    }
  });
  const locale = new Intl.Locale(lang).maximize();
  const demo = await yes("Оставить демо на главной?");
  const pages = await yes("Использовать GitHub Pages?");
  const config = {
    name: title,
    description,
    lang,
    locale: locale.language + "_" + locale.region,
    author,
  };
  const agents = read("AGENTS.md");
  const rules = agents
    .slice(agents.indexOf("## Стили и компоненты"))
    .replace("собранное демо", "собранный сайт")
    .replace("по инструкции в README", "с переменной BASE_PATH");
  if (!rules.startsWith("## Стили"))
    throw new Error("Проверьте разделы AGENTS.md.");

  const lock = read("bun.lock");
  const updated = lock.replace(`"name": "${pkg.name}"`, `"name": "${name}"`);
  if (name !== pkg.name && updated === lock)
    throw new Error("Проверьте имя пакета в bun.lock.");
  pkg.name = name;
  pkg.author = author;
  pkg.version = "0.1.0";
  delete pkg.scripts.init;

  const files: Record<string, string> = {
    "package.json": JSON.stringify(pkg, null, 2) + "\n",
    "bun.lock": updated,
    "src/config/site.ts":
      "export const site = {\n" +
      Object.entries(config)
        .map(([key, value]) => `  ${key}: ${JSON.stringify(value)},`)
        .join("\n") +
      "\n} as const;\n",
    "README.md": `# ${title}

${description}

## Разработка

\`\`\`sh
bun install
bun run dev
\`\`\`

Настройки сайта — src/config/site.ts. Скопируйте .env.example в .env, если файла ещё нет.
Перед публикацией задайте SITE_URL и BASE_PATH в окружении сборки.

- bun run format — форматирование
- bun run lint — линтинг
- bun run build — проверка типов и сборка в dist/
- bun run preview — просмотр сборки
${pages ? "\nДля публикации выберите GitHub Actions в Settings → Pages. При пуше в main workflow получает SITE_URL и BASE_PATH от GitHub Pages.\n" : ""}`,
    "AGENTS.md":
      "# " +
      title +
      "\n\n" +
      (demo
        ? agents.slice(
            agents.indexOf("## Демо"),
            agents.indexOf("## Стили и компоненты"),
          )
        : "") +
      (pages ? rules : rules.replace(/^- Пуш в .*\n?/m, "")),
  };
  if (!demo)
    files["src/pages/index.astro"] = `---
import Layout from "@layouts/Layout.astro";
---

<Layout>
  <main>
    <h1>Hello, Human!</h1>
  </main>
</Layout>
`;

  const remove = ["scripts/init.ts"];
  if (!demo) remove.push("src/components/Demo");
  if (!pages) remove.push(".github/workflows/deploy.yml");
  const backup = mkdtempSync(join(tmpdir(), "astro-init-"));
  for (const path of [...Object.keys(files), ...remove]) {
    if (existsSync(path)) cpSync(path, join(backup, path), { recursive: true });
  }
  console.log("Копия исходных файлов:", backup);
  writeFileSync(".env", `SITE_URL=${origin}\nBASE_PATH=/\n`, { flag: "wx" });
  for (const [path, data] of Object.entries(files)) writeFileSync(path, data);
  for (const path of remove) rmSync(path, { recursive: true, force: true });
  console.log("Проект готов. Запустите bun run dev");
}

try {
  await init();
} finally {
  input.close();
}
