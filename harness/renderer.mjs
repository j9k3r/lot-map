// Lot Map 0.14.1, ea9de48. MIT; see LICENSE.

// ../../../lot-map/hooks/classify.ts
function cut(text, max) {
  if (text.length <= max) return text;
  const all = [...text];
  return all.length > max ? `${all.slice(0, max - 1).join("")}\u2026` : text;
}
function clean(label, max = 120) {
  const text = label.replace(/(?:(?![\u200c\u200d])[\p{Cc}\p{Cf}\p{Zl}\p{Zp}])+/gu, " ").replace(/ {2,}/g, " ").trim();
  return cut(text, max);
}
var FILE_WORDS = /* @__PURE__ */ new Set(["cat", "head", "tail", "sed", "grep", "rg", "find", "ls", "wc", "cp", "mv", "mkdir", "touch", "diff", "cmp", "sort", "uniq", "cut", "tr", "awk", "tee", "stat", "file", "du", "tree", "ln", "basename", "dirname", "realpath", "jq", "rm", "rmdir"]);
var NEUTRAL_WORDS = /* @__PURE__ */ new Set(["echo", "printf", "cd", "export", "true", "false", ":", "set", "pwd", "sleep", "which", "test", "[", "[[", "read", "local", "declare", "typeset", "readonly", "unset", "shopt", "umask", "pushd", "popd", "wait"]);
var NET_WORDS = /* @__PURE__ */ new Set(["curl", "wget", "gh", "ssh", "scp", "sftp", "ftp", "rsync", "nc", "ncat", "telnet", "ping", "dig", "nslookup", "nmap", "http", "https", "kubectl", "aws", "gcloud", "az", "uvx"]);
var NET_SUBCOMMANDS = {
  git: /* @__PURE__ */ new Set(["push", "pull", "fetch", "clone", "ls-remote", "submodule update", "remote update"]),
  svn: /* @__PURE__ */ new Set(["checkout", "co", "update", "up", "commit", "ci", "export"]),
  hg: /* @__PURE__ */ new Set(["clone", "pull", "push", "incoming", "outgoing"]),
  npm: /* @__PURE__ */ new Set(["install", "i", "ci", "add", "update", "publish", "view", "audit", "exec", "x"]),
  pnpm: /* @__PURE__ */ new Set(["install", "i", "add", "update", "publish", "dlx"]),
  yarn: /* @__PURE__ */ new Set(["install", "add", "upgrade", "publish", "dlx"]),
  bun: /* @__PURE__ */ new Set(["install", "i", "add", "update", "publish", "x"]),
  pip: /* @__PURE__ */ new Set(["install", "download"]),
  pipx: /* @__PURE__ */ new Set(["install", "upgrade", "upgrade-all", "run"]),
  uv: /* @__PURE__ */ new Set(["add", "sync", "lock", "publish", "tool install", "tool run"]),
  poetry: /* @__PURE__ */ new Set(["install", "add", "update", "lock", "publish"]),
  docker: /* @__PURE__ */ new Set(["pull", "push", "login"]),
  "docker compose": /* @__PURE__ */ new Set(["pull", "push"]),
  brew: /* @__PURE__ */ new Set(["install", "update", "upgrade", "fetch"]),
  cargo: /* @__PURE__ */ new Set(["install", "fetch", "publish", "update"]),
  go: /* @__PURE__ */ new Set(["get", "install", "mod download"]),
  apt: /* @__PURE__ */ new Set(["install", "update", "upgrade", "full-upgrade", "dist-upgrade"]),
  "apt-get": /* @__PURE__ */ new Set(["install", "update", "upgrade", "dist-upgrade"]),
  deno: /* @__PURE__ */ new Set(["install", "add", "cache"]),
  terraform: /* @__PURE__ */ new Set(["init", "plan", "apply", "destroy", "import", "refresh"]),
  helm: /* @__PURE__ */ new Set(["install", "upgrade", "pull", "push", "repo", "search", "dependency"]),
  openssl: /* @__PURE__ */ new Set(["s_client"]),
  claude: /* @__PURE__ */ new Set(["update", "install", "plugin install", "plugin update", "plugin marketplace add", "plugin marketplace update"])
};
var WRAPPERS = {
  sudo: { takes: ["-u", "-g", "-p", "-h", "-C", "-D", "-R", "-T", "-U", "-r", "-t", "--user", "--group", "--prompt", "--host", "--close-from", "--chdir", "--chroot", "--command-timeout", "--other-user", "--role", "--type"] },
  doas: { takes: ["-u", "-C"] },
  env: { takes: ["-u", "-C", "--unset", "--chdir"] },
  time: {},
  timeout: { takes: ["-s", "-k", "--signal", "--kill-after"], skip: 1 },
  nohup: {},
  nice: { takes: ["-n", "--adjustment"] },
  ionice: { takes: ["-c", "-n"] },
  stdbuf: { takes: ["-i", "-o", "-e"] },
  caffeinate: { takes: ["-t", "-w"] },
  command: { asks: ["-v", "-V"] },
  exec: { takes: ["-a"] },
  xargs: { takes: ["-n", "-I", "-P", "-L", "-d", "-E", "-s", "-a", "-J", "-R"] },
  watch: { takes: ["-n", "--interval"] }
};
var RUNNERS = /* @__PURE__ */ new Set(["python", "python3", "bash", "sh", "zsh", "node"]);
var SHELLS = /* @__PURE__ */ new Set(["bash", "sh", "zsh", "dash", "ksh"]);
var COMMON_WORDS = /* @__PURE__ */ new Set(["bunx", "pwsh", "powershell", "make", "cmake", "ninja", "gradle", "gradlew", "mvn", "ant", "bazel", "npx", "tsc", "vite", "jest", "vitest", "eslint", "prettier", "pytest", "tox", "ruff", "mypy", "black", "rustc", "gcc", "clang", "java", "javac", "kotlinc", "swift", "swiftc", "xcodebuild", "dotnet", "ruby", "perl", "php", "lua", "Rscript", "claude", "code", "open", "ps", "kill", "pkill", "date", "chmod", "chown", "tar", "zip", "unzip", "gzip", "gunzip", "xz", "sqlite3", "psql", "mysql", "redis-cli", "ffmpeg", "ffprobe", "magick", "pandoc", "man", "less", "more", "history", "uname", "whoami", "id", "hostname", "df", "free", "top", "lsof", "launchctl", "systemctl", "journalctl", "crontab", "adb", "emulator", "xcrun", "pod", "flutter", "dart", "bundle", "rake", "gem", "composer", "tmux", "screen", "source", "eval", "trap", "alias", "type", "hash", "jobs", "fg", "bg", "exit", "return", "shift", "getopts", "ulimit", "seq", "yes", "xxd", "od", "base64", "shasum", "sha256sum", "md5", "md5sum", "openssl", "gpg", "patch", "column", "paste", "join", "comm", "fold", "nl", "rev", "tac", "split", "expr", "bc", "envsubst", "mktemp", "pbcopy", "pbpaste", "osascript", "defaults", "say", "node", "deno", "bun"]);
var KNOWN_WORDS = /* @__PURE__ */ new Set([...FILE_WORDS, ...NEUTRAL_WORDS, ...NET_WORDS, ...Object.keys(NET_SUBCOMMANDS), ...Object.keys(WRAPPERS), ...RUNNERS, ...SHELLS, ...COMMON_WORDS]);
var PS_FILE_WORDS = /* @__PURE__ */ new Set(["get-content", "gc", "type", "set-content", "add-content", "out-file", "get-childitem", "gci", "dir", "get-item", "gi", "select-string", "sls", "copy-item", "cpi", "copy", "move-item", "mi", "move", "rename-item", "rni", "ren", "new-item", "ni", "md", "test-path", "resolve-path", "get-filehash"]);
var PS_NEUTRAL_WORDS = /* @__PURE__ */ new Set(["write-host", "write-output", "set-location", "sl", "get-location", "gl", "start-sleep", "select-object", "select", "where-object", "where", "?", "foreach-object", "foreach", "%", "sort-object", "measure-object", "measure", "format-table", "ft", "format-list", "fl", "out-string", "out-null"]);
var PS_NET_WORDS = /* @__PURE__ */ new Set(["invoke-webrequest", "iwr", "invoke-restmethod", "irm", "test-connection", "test-netconnection", "resolve-dnsname", "start-bitstransfer"]);
var PS_COMMON_WORDS = /* @__PURE__ */ new Set(["get-process", "stop-process", "start-process", "get-date", "get-command", "get-help", "get-member", "get-service", "get-variable", "set-variable", "remove-item", "ri", "del", "rd", "rmdir", "clear-host", "cls", "convertto-json", "convertfrom-json", "convertto-csv", "convertfrom-csv", "import-csv", "export-csv", "import-module", "join-path", "split-path", "compare-object", "group-object", "tee-object", "new-object", "write-error", "write-warning", "write-verbose", "out-host", "invoke-expression", "iex", "invoke-command", "start-job", "get-job", "receive-job", "wait-job", "expand-archive", "compress-archive", "pwsh", "powershell", "cmd"]);
var PS_KNOWN_WORDS = /* @__PURE__ */ new Set([...PS_FILE_WORDS, ...PS_NEUTRAL_WORDS, ...PS_NET_WORDS, ...PS_COMMON_WORDS]);
function shortModel(model) {
  const m = /claude-([a-z]+)-(\d+)(?:-(\d+))?/.exec(model);
  return m === null ? model : `${m[1]} ${m[2]}${m[3] !== void 0 ? `.${m[3]}` : ""}`;
}
function formatTokens(tokens) {
  const n = Math.max(0, Math.round(tokens));
  if (n < 1e3) return String(n);
  const k = Math.round(n / 1e3);
  return k < 1e3 ? `${k}k` : `${Math.round(n / 1e6)}M`;
}

// ../../../lot-map/hooks/palette.ts
var DARK = {
  ground: "#0a0c11",
  raised: "#12151c",
  line: "#272c36",
  spoke: "#1a1e27",
  bone: "#ebe6dc",
  ash: "#9ba1ab",
  dim: "#6b7280",
  accent: "#e1ac6e",
  hot: "#f0c595",
  red: "#e8654f",
  mem: "#62c7ba",
  memHot: "#a5e6dc",
  // One step away from `bone`, so that the light rules can give the route a color of its own.
  trail: "#ebe6dd"
};
var LIGHT = {
  ground: "#f5f2ea",
  raised: "#ffffff",
  line: "#cfc9bc",
  spoke: "#e3ded2",
  bone: "#1f2228",
  ash: "#5f6570",
  dim: "#8b909a",
  accent: "#b8762a",
  hot: "#8f560f",
  red: "#c5402b",
  mem: "#1c8c81",
  memHot: "#136a62",
  trail: "#9c978b"
};
var lightRules = (own = {}) => `<style>@media (prefers-color-scheme: light){${Object.keys(DARK).filter((k) => own[k] === void 0 && !Object.values(own).includes(DARK[k])).map((k) => `[fill="${DARK[k]}"]{fill:${LIGHT[k]}}[stroke="${DARK[k]}"]{stroke:${LIGHT[k]}}`).join("")}}</style>`;
var COLOR_NAMES = {
  background: "ground",
  node: "raised",
  line: "line",
  spoke: "spoke",
  text: "bone",
  label: "ash",
  faint: "dim",
  accent: "accent",
  active: "hot",
  error: "red",
  memory: "mem",
  memoryActive: "memHot",
  route: "trail"
};

// ../../../lot-map/hooks/text.ts
var en = {
  title: "Work map",
  command: "Open the work map beside the chat",
  opened: "Work map opened.",
  cannotOpen: (reason) => `Nowhere to show the map right now: ${reason}`,
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  hideMap: "Hide map",
  showMap: "Show map",
  stations: {
    you: "You",
    model: "Model",
    memory: "Memory",
    files: "Files",
    shell: "Shell",
    web: "Network",
    browser: "Browser",
    agents: "Agents",
    skills: "Skills",
    hooks: "Hooks"
  },
  newMessage: "new message",
  answerReady: "answer ready",
  turnAborted: "turn interrupted",
  step: (n) => `step ${n}`,
  subagent: "subagent",
  compacting: "compacting context",
  addedContext: (when) => `added context ${when}`,
  addedMemory: (when) => `added memory ${when}`,
  toMessage: "to the message",
  atStart: "at session start",
  records: (n, shown) => `${n} record${n === 1 ? "" : "s"}: ${shown}`,
  stopped: (tool) => `stopped ${tool}`,
  askedPermission: (tool) => `asked permission: ${tool}`,
  checkBefore: (tool) => `check before ${tool}`,
  running: "running",
  nothingYet: "Nothing yet.",
  noCounts: "No counts yet.",
  noPictureHere: "No picture in iTerm2 before 3.7.8: it keeps every frame in memory. See the README.",
  idle: "Nothing is running.",
  context: "context",
  andMore: (n) => ` and ${n} more`,
  webSearch: "web search",
  artifact: "artifact",
  workflow: "workflow",
  skill: "skill",
  loadingTools: "loading tools",
  questionForYou: "question for you",
  fileForYou: "file for you",
  ms: (n) => `${n} ms`,
  seconds: (s) => `${s} s`,
  minutes: (m, s) => `${m} min ${s} s`,
  hours: (h, m) => `${h} h ${m} min`
};
var ru = {
  title: "\u041A\u0430\u0440\u0442\u0430 \u0440\u0430\u0431\u043E\u0442\u044B",
  command: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043A\u0430\u0440\u0442\u0443 \u0440\u0430\u0431\u043E\u0442\u044B \u0440\u044F\u0434\u043E\u043C \u0441 \u0447\u0430\u0442\u043E\u043C",
  opened: "\u041A\u0430\u0440\u0442\u0430 \u0440\u0430\u0431\u043E\u0442\u044B \u043E\u0442\u043A\u0440\u044B\u0442\u0430.",
  cannotOpen: (reason) => `\u041A\u0430\u0440\u0442\u0443 \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0433\u0434\u0435 \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C: ${reason}`,
  zoomOut: "\u0423\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C",
  zoomIn: "\u0423\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u044C",
  hideMap: "\u0421\u043A\u0440\u044B\u0442\u044C \u043A\u0430\u0440\u0442\u0443",
  showMap: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043A\u0430\u0440\u0442\u0443",
  stations: {
    you: "\u0422\u044B",
    model: "\u041C\u043E\u0434\u0435\u043B\u044C",
    memory: "\u041F\u0430\u043C\u044F\u0442\u044C",
    files: "\u0424\u0430\u0439\u043B\u044B",
    shell: "\u0422\u0435\u0440\u043C\u0438\u043D\u0430\u043B",
    web: "\u0421\u0435\u0442\u044C",
    browser: "\u0411\u0440\u0430\u0443\u0437\u0435\u0440",
    agents: "\u0410\u0433\u0435\u043D\u0442\u044B",
    skills: "\u0421\u043A\u0438\u043B\u043B\u044B",
    hooks: "\u0425\u0443\u043A\u0438"
  },
  newMessage: "\u043D\u043E\u0432\u043E\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435",
  answerReady: "\u043E\u0442\u0432\u0435\u0442 \u0433\u043E\u0442\u043E\u0432",
  turnAborted: "\u0445\u043E\u0434 \u043F\u0440\u0435\u0440\u0432\u0430\u043D",
  step: (n) => `\u0448\u0430\u0433 ${n}`,
  subagent: "\u0441\u0443\u0431\u0430\u0433\u0435\u043D\u0442",
  compacting: "\u0441\u0436\u0430\u0442\u0438\u0435 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442\u0430",
  addedContext: (when) => `\u0434\u043E\u0431\u0430\u0432\u0438\u043B \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 ${when}`,
  addedMemory: (when) => `\u043F\u043E\u0434\u043C\u0435\u0448\u0430\u043B \u043F\u0430\u043C\u044F\u0442\u044C ${when}`,
  toMessage: "\u043A \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044E",
  atStart: "\u043F\u0440\u0438 \u0441\u0442\u0430\u0440\u0442\u0435",
  records: (n, shown) => `\u0437\u0430\u043F\u0438\u0441\u0435\u0439 ${n}: ${shown}`,
  stopped: (tool) => `\u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u043B ${tool}`,
  askedPermission: (tool) => `\u0441\u043F\u0440\u043E\u0441\u0438\u043B \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u0435: ${tool}`,
  checkBefore: (tool) => `\u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430 \u043F\u0435\u0440\u0435\u0434 ${tool}`,
  running: "\u0438\u0434\u0451\u0442",
  nothingYet: "\u041F\u043E\u043A\u0430 \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u0431\u044B\u043B\u043E.",
  noCounts: "\u0421\u0447\u0451\u0442\u0447\u0438\u043A\u0438 \u043F\u0443\u0441\u0442\u044B.",
  noPictureHere: "\u0412 iTerm2 \u0434\u043E 3.7.8 \u043A\u0430\u0440\u0442\u0438\u043D\u043A\u0438 \u043D\u0435\u0442: \u043E\u043D \u0434\u0435\u0440\u0436\u0438\u0442 \u0432 \u043F\u0430\u043C\u044F\u0442\u0438 \u043A\u0430\u0436\u0434\u044B\u0439 \u043A\u0430\u0434\u0440. \u0421\u043C. README.",
  idle: "\u041E\u0436\u0438\u0434\u0430\u043D\u0438\u0435",
  context: "\u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442",
  andMore: (n) => ` \u0438 \u0435\u0449\u0451 ${n}`,
  webSearch: "\u043F\u043E\u0438\u0441\u043A \u0432 \u0441\u0435\u0442\u0438",
  artifact: "\u0430\u0440\u0442\u0435\u0444\u0430\u043A\u0442",
  workflow: "\u0440\u0430\u0431\u043E\u0447\u0438\u0439 \u043F\u0440\u043E\u0446\u0435\u0441\u0441",
  skill: "\u0441\u043A\u0438\u043B\u043B",
  loadingTools: "\u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432",
  questionForYou: "\u0432\u043E\u043F\u0440\u043E\u0441 \u0442\u0435\u0431\u0435",
  fileForYou: "\u0444\u0430\u0439\u043B \u0442\u0435\u0431\u0435",
  ms: (n) => `${n} \u043C\u0441`,
  seconds: (s) => `${s} \u0441`,
  minutes: (m, s) => `${m} \u043C\u0438\u043D ${s} \u0441`,
  hours: (h, m) => `${h} \u0447 ${m} \u043C\u0438\u043D`
};
var es = {
  title: "Mapa de trabajo",
  command: "Abrir el mapa de trabajo junto al chat",
  opened: "Mapa de trabajo abierto.",
  cannotOpen: (reason) => `Ahora no hay d\xF3nde mostrar el mapa: ${reason}`,
  zoomOut: "Alejar",
  zoomIn: "Acercar",
  hideMap: "Ocultar mapa",
  showMap: "Mostrar mapa",
  stations: {
    you: "T\xFA",
    model: "Modelo",
    memory: "Memoria",
    files: "Archivos",
    shell: "Terminal",
    web: "Red",
    browser: "Navegador",
    agents: "Agentes",
    skills: "Skills",
    hooks: "Hooks"
  },
  newMessage: "mensaje nuevo",
  answerReady: "respuesta lista",
  turnAborted: "turno interrumpido",
  step: (n) => `paso ${n}`,
  subagent: "subagente",
  compacting: "compactando el contexto",
  addedContext: (when) => `a\xF1adi\xF3 contexto ${when}`,
  addedMemory: (when) => `a\xF1adi\xF3 memoria ${when}`,
  toMessage: "al mensaje",
  atStart: "al iniciar la sesi\xF3n",
  records: (n, shown) => `${n} registro${n === 1 ? "" : "s"}: ${shown}`,
  stopped: (tool) => `detuvo ${tool}`,
  askedPermission: (tool) => `pidi\xF3 permiso: ${tool}`,
  checkBefore: (tool) => `comprobaci\xF3n antes de ${tool}`,
  running: "en curso",
  nothingYet: "Todav\xEDa nada.",
  noCounts: "A\xFAn no hay recuentos.",
  noPictureHere: "Sin imagen en iTerm2 anterior a 3.7.8: guarda en memoria cada fotograma. Ver el README.",
  idle: "No hay nada en ejecuci\xF3n.",
  context: "contexto",
  andMore: (n) => ` y ${n} m\xE1s`,
  webSearch: "b\xFAsqueda web",
  artifact: "artefacto",
  workflow: "flujo de trabajo",
  skill: "skill",
  loadingTools: "cargando herramientas",
  questionForYou: "pregunta para ti",
  fileForYou: "archivo para ti",
  ms: (n) => `${n} ms`,
  seconds: (s) => `${s} s`,
  minutes: (m, s) => `${m} min ${s} s`,
  hours: (h, m) => `${h} h ${m} min`
};
var fr = {
  title: "Carte du travail",
  command: "Ouvrir la carte du travail \xE0 c\xF4t\xE9 du chat",
  opened: "Carte du travail ouverte.",
  cannotOpen: (reason) => `Impossible d'afficher la carte pour le moment : ${reason}`,
  zoomOut: "D\xE9zoomer",
  zoomIn: "Zoomer",
  hideMap: "Masquer la carte",
  showMap: "Afficher la carte",
  stations: {
    you: "Vous",
    model: "Mod\xE8le",
    memory: "M\xE9moire",
    files: "Fichiers",
    shell: "Terminal",
    web: "R\xE9seau",
    browser: "Navigateur",
    agents: "Agents",
    skills: "Skills",
    hooks: "Hooks"
  },
  newMessage: "nouveau message",
  answerReady: "r\xE9ponse pr\xEAte",
  turnAborted: "tour interrompu",
  step: (n) => `\xE9tape ${n}`,
  subagent: "sous-agent",
  compacting: "compactage du contexte",
  addedContext: (when) => `contexte ajout\xE9 ${when}`,
  addedMemory: (when) => `m\xE9moire ajout\xE9e ${when}`,
  toMessage: "au message",
  atStart: "au d\xE9marrage de la session",
  records: (n, shown) => `${n} enregistrement${n > 1 ? "s" : ""} : ${shown}`,
  stopped: (tool) => `${tool} arr\xEAt\xE9`,
  askedPermission: (tool) => `autorisation demand\xE9e : ${tool}`,
  checkBefore: (tool) => `v\xE9rification avant ${tool}`,
  running: "en cours",
  nothingYet: "Rien pour le moment.",
  noCounts: "Aucun compteur pour le moment.",
  noPictureHere: "Pas d'image dans iTerm2 avant 3.7.8 : il garde chaque image en m\xE9moire. Voir le README.",
  idle: "Rien en cours.",
  context: "contexte",
  andMore: (n) => ` et ${n} de plus`,
  webSearch: "recherche web",
  artifact: "artefact",
  workflow: "workflow",
  skill: "skill",
  loadingTools: "chargement des outils",
  questionForYou: "question pour vous",
  fileForYou: "fichier pour vous",
  ms: (n) => `${n} ms`,
  seconds: (s) => `${s.replace(".", ",")} s`,
  minutes: (m, s) => `${m} min ${s} s`,
  hours: (h, m) => `${h} h ${m} min`
};
var de = {
  title: "Arbeitskarte",
  command: "Arbeitskarte neben dem Chat \xF6ffnen",
  opened: "Arbeitskarte ge\xF6ffnet.",
  cannotOpen: (reason) => `Die Karte kann gerade nirgends angezeigt werden: ${reason}`,
  zoomOut: "Verkleinern",
  zoomIn: "Vergr\xF6\xDFern",
  hideMap: "Karte ausblenden",
  showMap: "Karte zeigen",
  stations: {
    you: "Du",
    model: "Modell",
    memory: "Ged\xE4chtnis",
    files: "Dateien",
    shell: "Terminal",
    web: "Netzwerk",
    browser: "Browser",
    agents: "Agenten",
    skills: "Skills",
    hooks: "Hooks"
  },
  newMessage: "neue Nachricht",
  answerReady: "Antwort fertig",
  turnAborted: "Durchgang abgebrochen",
  step: (n) => `Schritt ${n}`,
  subagent: "Subagent",
  compacting: "Kontext wird komprimiert",
  addedContext: (when) => `Kontext ${when} hinzugef\xFCgt`,
  addedMemory: (when) => `Erinnerungen ${when} hinzugef\xFCgt`,
  toMessage: "zur Nachricht",
  atStart: "beim Sitzungsstart",
  records: (n, shown) => `${n} ${n === 1 ? "Eintrag" : "Eintr\xE4ge"}: ${shown}`,
  stopped: (tool) => `${tool} gestoppt`,
  askedPermission: (tool) => `um Erlaubnis gefragt: ${tool}`,
  checkBefore: (tool) => `Pr\xFCfung vor ${tool}`,
  running: "l\xE4uft",
  nothingYet: "Noch nichts.",
  noCounts: "Noch keine Z\xE4hlerst\xE4nde.",
  noPictureHere: "Kein Bild in iTerm2 vor 3.7.8: Es beh\xE4lt jedes Einzelbild im Speicher. Siehe README.",
  idle: "Nichts l\xE4uft.",
  context: "Kontext",
  andMore: (n) => ` und ${n} weitere`,
  webSearch: "Websuche",
  artifact: "Artefakt",
  workflow: "Workflow",
  skill: "Skill",
  loadingTools: "Werkzeuge werden geladen",
  questionForYou: "Frage an dich",
  fileForYou: "Datei f\xFCr dich",
  ms: (n) => `${n} ms`,
  seconds: (s) => `${s.replace(".", ",")} s`,
  minutes: (m, s) => `${m} Min. ${s} s`,
  hours: (h, m) => `${h} Std. ${m} Min.`
};
var it = {
  title: "Mappa del lavoro",
  command: "Apri la mappa del lavoro accanto alla chat",
  opened: "Mappa del lavoro aperta.",
  cannotOpen: (reason) => `Al momento non c'\xE8 dove mostrare la mappa: ${reason}`,
  zoomOut: "Riduci",
  zoomIn: "Ingrandisci",
  hideMap: "Nascondi mappa",
  showMap: "Mostra mappa",
  stations: {
    you: "Tu",
    model: "Modello",
    memory: "Memoria",
    files: "File",
    shell: "Terminale",
    web: "Rete",
    browser: "Browser",
    agents: "Agenti",
    skills: "Skill",
    hooks: "Hook"
  },
  newMessage: "nuovo messaggio",
  answerReady: "risposta pronta",
  turnAborted: "turno interrotto",
  step: (n) => `passo ${n}`,
  subagent: "subagente",
  compacting: "compattazione del contesto",
  addedContext: (when) => `contesto aggiunto ${when}`,
  addedMemory: (when) => `memoria aggiunta ${when}`,
  toMessage: "al messaggio",
  atStart: "all'avvio della sessione",
  records: (n, shown) => `${n} ${n === 1 ? "voce" : "voci"}: ${shown}`,
  stopped: (tool) => `${tool} fermato`,
  askedPermission: (tool) => `permesso chiesto: ${tool}`,
  checkBefore: (tool) => `controllo prima di ${tool}`,
  running: "in corso",
  nothingYet: "Ancora niente.",
  noCounts: "Ancora nessun conteggio.",
  noPictureHere: "Nessuna immagine in iTerm2 prima della 3.7.8: tiene in memoria ogni fotogramma. Vedi il README.",
  idle: "Niente in esecuzione.",
  context: "contesto",
  andMore: (n) => ` e altri ${n}`,
  webSearch: "ricerca web",
  artifact: "artefatto",
  workflow: "workflow",
  skill: "skill",
  loadingTools: "caricamento strumenti",
  questionForYou: "domanda per te",
  fileForYou: "file per te",
  ms: (n) => `${n} ms`,
  seconds: (s) => `${s.replace(".", ",")} s`,
  minutes: (m, s) => `${m} min ${s} s`,
  hours: (h, m) => `${h} h ${m} min`
};
var pt = {
  title: "Mapa de trabalho",
  command: "Abrir o mapa de trabalho ao lado do chat",
  opened: "Mapa de trabalho aberto.",
  cannotOpen: (reason) => `De momento n\xE3o h\xE1 onde mostrar o mapa: ${reason}`,
  zoomOut: "Reduzir",
  zoomIn: "Ampliar",
  hideMap: "Ocultar mapa",
  showMap: "Mostrar mapa",
  stations: {
    you: "Tu",
    model: "Modelo",
    memory: "Mem\xF3ria",
    files: "Ficheiros",
    shell: "Terminal",
    web: "Rede",
    browser: "Navegador",
    agents: "Agentes",
    skills: "Skills",
    hooks: "Hooks"
  },
  newMessage: "nova mensagem",
  answerReady: "resposta pronta",
  turnAborted: "turno interrompido",
  step: (n) => `passo ${n}`,
  subagent: "subagente",
  compacting: "a compactar o contexto",
  addedContext: (when) => `adicionou contexto ${when}`,
  addedMemory: (when) => `adicionou mem\xF3ria ${when}`,
  toMessage: "\xE0 mensagem",
  atStart: "no in\xEDcio da sess\xE3o",
  records: (n, shown) => `${n} registo${n === 1 ? "" : "s"}: ${shown}`,
  stopped: (tool) => `travou ${tool}`,
  askedPermission: (tool) => `pediu permiss\xE3o: ${tool}`,
  checkBefore: (tool) => `verifica\xE7\xE3o antes de ${tool}`,
  running: "em curso",
  nothingYet: "Ainda nada.",
  noCounts: "Ainda sem contagens.",
  noPictureHere: "Sem imagem no iTerm2 antes da 3.7.8: ele guarda cada quadro na mem\xF3ria. Veja o README.",
  idle: "Nada em execu\xE7\xE3o.",
  context: "contexto",
  andMore: (n) => ` e mais ${n}`,
  webSearch: "pesquisa na web",
  artifact: "artefacto",
  workflow: "workflow",
  skill: "skill",
  loadingTools: "a carregar ferramentas",
  questionForYou: "pergunta para ti",
  fileForYou: "ficheiro para ti",
  ms: (n) => `${n} ms`,
  seconds: (s) => `${s.replace(".", ",")} s`,
  minutes: (m, s) => `${m} min ${s} s`,
  hours: (h, m) => `${h} h ${m} min`
};
var vi = {
  title: "B\u1EA3n \u0111\u1ED3 c\xF4ng vi\u1EC7c",
  command: "M\u1EDF b\u1EA3n \u0111\u1ED3 c\xF4ng vi\u1EC7c b\xEAn c\u1EA1nh cu\u1ED9c tr\xF2 chuy\u1EC7n",
  opened: "\u0110\xE3 m\u1EDF b\u1EA3n \u0111\u1ED3 c\xF4ng vi\u1EC7c.",
  cannotOpen: (reason) => `Hi\u1EC7n kh\xF4ng c\xF3 ch\u1ED7 n\xE0o \u0111\u1EC3 hi\u1EC7n b\u1EA3n \u0111\u1ED3: ${reason}`,
  zoomOut: "Thu nh\u1ECF",
  zoomIn: "Ph\xF3ng to",
  hideMap: "\u1EA8n b\u1EA3n \u0111\u1ED3",
  showMap: "Hi\u1EC7n b\u1EA3n \u0111\u1ED3",
  stations: {
    you: "B\u1EA1n",
    model: "M\xF4 h\xECnh",
    memory: "T\xE2m tr\xED",
    files: "File",
    shell: "Terminal",
    web: "M\u1EA1ng",
    browser: "Browser",
    agents: "T\xE1c nh\xE2n",
    skills: "K\u1EF9 n\u0103ng",
    hooks: "Hooks"
  },
  newMessage: "tin nh\u1EAFn m\u1EDBi",
  answerReady: "\u0111\xE3 c\xF3 c\xE2u tr\u1EA3 l\u1EDDi",
  turnAborted: "l\u01B0\u1EE3t b\u1ECB ng\u1EAFt",
  step: (n) => `b\u01B0\u1EDBc ${n}`,
  subagent: "t\xE1c nh\xE2n con",
  compacting: "\u0111ang n\xE9n ng\u1EEF c\u1EA3nh",
  addedContext: (when) => `\u0111\xE3 th\xEAm ng\u1EEF c\u1EA3nh ${when}`,
  addedMemory: (when) => `\u0111\xE3 th\xEAm k\xFD \u1EE9c ${when}`,
  toMessage: "v\xE0o tin nh\u1EAFn",
  atStart: "l\xFAc b\u1EAFt \u0111\u1EA7u phi\xEAn",
  records: (n, shown) => `${n} b\u1EA3n ghi: ${shown}`,
  stopped: (tool) => `\u0111\xE3 d\u1EEBng ${tool}`,
  askedPermission: (tool) => `\u0111\xE3 xin ph\xE9p: ${tool}`,
  checkBefore: (tool) => `ki\u1EC3m tra tr\u01B0\u1EDBc ${tool}`,
  running: "\u0111ang ch\u1EA1y",
  nothingYet: "Ch\u01B0a c\xF3 g\xEC.",
  noCounts: "B\u1ED9 \u0111\u1EBFm c\xF2n tr\u1ED1ng.",
  noPictureHere: "Kh\xF4ng c\xF3 h\xECnh trong iTerm2 tr\u01B0\u1EDBc b\u1EA3n 3.7.8: n\xF3 gi\u1EEF m\u1ECDi khung h\xECnh trong b\u1ED9 nh\u1EDB. Xem README.",
  idle: "Kh\xF4ng c\xF3 g\xEC \u0111ang ch\u1EA1y.",
  context: "ng\u1EEF c\u1EA3nh",
  andMore: (n) => ` v\xE0 ${n} n\u1EEFa`,
  webSearch: "t\xECm ki\u1EBFm web",
  artifact: "artifact",
  workflow: "quy tr\xECnh",
  skill: "k\u1EF9 n\u0103ng",
  loadingTools: "\u0111ang t\u1EA3i c\xF4ng c\u1EE5",
  questionForYou: "c\xE2u h\u1ECFi cho b\u1EA1n",
  fileForYou: "file cho b\u1EA1n",
  ms: (n) => `${n} ms`,
  seconds: (s) => `${s.replace(".", ",")} gi\xE2y`,
  minutes: (m, s) => `${m} ph\xFAt ${s} gi\xE2y`,
  hours: (h, m) => `${h} gi\u1EDD ${m} ph\xFAt`
};
var TABLES = /* @__PURE__ */ new Map([["en", en], ["ru", ru], ["es", es], ["fr", fr], ["de", de], ["it", it], ["pt", pt], ["vi", vi]]);
var stringsFor = (language) => TABLES.get(language) ?? en;

// ../../../lot-map/hooks/setup.ts
var STATIONS = [
  { id: "you", icon: `${ring(0, -3.6, 3.4)}M-6.5 8c0-4 3-6.2 6.5-6.2s6.5 2.2 6.5 6.2` },
  { id: "model", icon: "M-5 -5h10v10h-10zM-2 -8.5v3.5M2 -8.5v3.5M-2 5v3.5M2 5v3.5M-8.5 -2h3.5M-8.5 2h3.5M5 -2h3.5M5 2h3.5" },
  { id: "memory", icon: `M-5 4.5L0 -5L6 3.5M-5 4.5L6 3.5${ring(-5, 4.5, 2.1)}${ring(0, -5, 2.1)}${ring(6, 3.5, 2.1)}` },
  { id: "files", icon: "M-5.5 -8h7.5l3.5 3.5v12.5h-11zM2 -8v3.5h3.5" },
  { id: "shell", icon: "M-7.5 -5l5 5l-5 5M0 6h7.5" },
  { id: "web", icon: `${ring(0, 0, 7.8)}M-7.8 0h15.6M0 -7.8c-4.2 4.2 -4.2 11.4 0 15.6M0 -7.8c4.2 4.2 4.2 11.4 0 15.6` },
  { id: "browser", icon: "M-8.5 -6.5h17v13h-17zM-8.5 -2.8h17M-6.3 -4.7h.1M-3.8 -4.7h.1" },
  { id: "agents", icon: `M0 -4v3.5M0 -.5L-6 4M0 -.5L6 4${ring(0, -6, 2.1)}${ring(-6.5, 5.5, 2.1)}${ring(6.5, 5.5, 2.1)}` },
  { id: "skills", icon: "M1.5 -8.5L-5.5 1h4.5l-1.5 7.5l7.5 -9.8h-4.5z" },
  { id: "hooks", icon: `M2.5 -5.5v8a4.2 4.2 0 1 1 -8.4 0v-1.5${ring(2.5, -7.3, 1.8)}` }
];
function ring(x, y, r) {
  return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
}
var CELL_SHAPE = 2.4;
function cellShapeFrom(value) {
  const n = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : Number.NaN;
  return Number.isFinite(n) && n >= 1.2 && n <= 4 ? n : CELL_SHAPE;
}
var SERVER_STATIONS = ["files", "shell", "web", "browser", "agents", "skills", "you"];
var flag = (v, byDefault) => v === true || v === "true" ? true : v === false || v === "false" ? false : byDefault;
var list = (v) => (Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : []).map((x) => String(x).trim()).filter((x) => x !== "");
function setupFrom(options = {}) {
  const memoryLabels = /* @__PURE__ */ new Map();
  for (const pair of list(options.memoryLabels)) {
    const at2 = pair.indexOf("=");
    if (at2 > 0 && at2 < pair.length - 1) memoryLabels.set(pair.slice(0, at2).trim(), pair.slice(at2 + 1).trim());
  }
  const stationsFrom = (value) => {
    const chosen = /* @__PURE__ */ new Map();
    for (const pair of list(value)) {
      const at2 = pair.indexOf("=");
      const station2 = SERVER_STATIONS.find((id) => id === pair.slice(at2 + 1).trim());
      if (at2 > 0 && station2 !== void 0) chosen.set(pair.slice(0, at2).trim(), station2);
    }
    return chosen;
  };
  const serverStations = stationsFrom(options.serverStations);
  const commandStations = stationsFrom(options.commandStations);
  const core = typeof options.coreName === "string" ? [...clean(options.coreName)].slice(0, 10).join("").trim() : "";
  return {
    t: stringsFor(options.language),
    core: core === "" ? "CLAUDE" : core,
    memoryServers: new Set(list(options.memoryServers)),
    memoryCommands: list(options.memoryCommands),
    memorySubcommands: new Set(list(options.memorySubcommands)),
    memoryPaths: list(options.memoryPaths),
    memoryLabels,
    serverStations,
    commandStations,
    hookRecords: flag(options.hookRecords, false),
    hookReasons: flag(options.hookReasons, false),
    guardedHooks: flag(options.guardedHooks, true),
    openAtStart: flag(options.openAtStart, true),
    subagentNames: flag(options.subagentNames, false),
    contextCost: flag(options.contextCost, false),
    contextWindow: options.contextWindow === "compaction" ? "compaction" : "model",
    theme: options.theme === "dark" || options.theme === "light" ? options.theme : "auto",
    background: options.background === "transparent" ? "transparent" : "solid",
    paneBackground: paneBackgroundFrom(options.paneBackground),
    colors: colorsFrom(options.colors),
    layout: options.layout === "you-bottom" ? "you-bottom" : "you-top",
    motion: options.motion === "reduced" ? "reduced" : "full",
    textSize: options.textSize === "caption" || options.textSize === "body" ? options.textSize : "footnote",
    logRows: options.logRows === "fill" ? "fill" : 16,
    terminalView: options.terminalView === "picture" || options.terminalView === "braille" ? options.terminalView : "text",
    cellShape: cellShapeFrom(options.cellShape)
  };
}
function paneBackgroundFrom(v) {
  const value = typeof v === "string" ? v.trim().toLowerCase() : "";
  if (value === "transparent") return "transparent";
  const digits = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(value)?.[1];
  if (digits === void 0) return "theme";
  return `#${digits.length === 3 ? [...digits].map((d) => d + d).join("") : digits}`;
}
function colorsFrom(v) {
  const out = {};
  for (const pair of list(v)) {
    const at2 = pair.indexOf("=");
    const key = COLOR_NAMES[pair.slice(0, at2).trim()];
    const hex = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.exec(pair.slice(at2 + 1).trim())?.[0].toLowerCase();
    if (at2 < 1 || key === void 0 || hex === void 0) continue;
    out[key] = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex;
  }
  return out;
}

// ../../../lot-map/hooks/draw.ts
var W = 460;
var H = 430;
var MAP_ASPECT = H / W;
var CX = 230;
var CY = 212;
var RX = 176;
var RY = 164;
var NODE = 22;
var CORE = 40;
var HUB = CORE + 8;
var FONT = 'font-family="SF Mono, ui-monospace, Menlo, monospace"';
var PULSE_MS = 800;
var RIPPLE_MS = 450;
var GLOW_MS = 3200;
var ALARM_MS = 6e3;
var SWITCH_MS = 8e3;
var DONE_MS = 1100;
var TRAIL_STOPS = 7;
var TRAIL_HOLD_MS = 4e4;
var TRAIL_FADE_MS = 2e4;
var turn = (i, shift) => (i + shift) * 2 * Math.PI / STATIONS.length;
var at = (a, f = 1) => ({ x: CX + RX * f * Math.sin(a), y: CY - RY * f * Math.cos(a) });
var place = (i, shift) => at(turn(i, shift));
var indexOf = (id) => STATIONS.findIndex((s) => s.id === id);
var n1 = (v) => (Math.round(v * 10) / 10).toString();
var clock = (ms) => `${(ms / 1e3).toFixed(3)}s`;
function edge(from, to, r) {
  const d = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: from.x + (to.x - from.x) * r / d, y: from.y + (to.y - from.y) * r / d };
}
function aside(a, b, off) {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const dx = -(b.y - a.y) * off / d;
  const dy = (b.x - a.x) * off / d;
  return [{ x: a.x + dx, y: a.y + dy }, { x: b.x + dx, y: b.y + dy }];
}
function pulse(a, b, color, age, radius, isHollow = false) {
  const path = `M${n1(a.x)} ${n1(a.y)}L${n1(b.x)} ${n1(b.y)}`;
  let out = "";
  for (let k = isHollow ? 0 : 2; k >= 0; k--) {
    const timing = `begin="${clock(k * 45 - age)}" dur="${clock(PULSE_MS)}" fill="freeze"`;
    const peak = n1(1 - 0.36 * k);
    const paint = isHollow ? `fill="none" stroke="${color}" stroke-width="1.4"` : `fill="${color}"`;
    out += `<circle r="${n1(radius * (1 - 0.27 * k))}" ${paint} opacity="0"><animateMotion path="${path}" ${timing}/><animate attributeName="opacity" values="${peak};${peak};0" keyTimes="0;.82;1" ${timing}/></circle>`;
  }
  return out;
}
function ripple(p, r, color, age) {
  const timing = `begin="${clock(PULSE_MS - age)}" dur="${clock(RIPPLE_MS)}" fill="freeze"`;
  return `<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${r}" fill="none" stroke="${color}" stroke-width="1.2" opacity="0"><animate attributeName="r" values="${r};${r + 11}" ${timing}/><animate attributeName="opacity" values=".7;0" ${timing}/></circle>`;
}
function beam(a, b, color, age, isDashed) {
  return `<line x1="${n1(a.x)}" y1="${n1(a.y)}" x2="${n1(b.x)}" y2="${n1(b.y)}" stroke="${color}" stroke-width="1.4"${isDashed ? ' stroke-dasharray="3 4"' : ""} opacity="0"><animate attributeName="opacity" values=".75;0" begin="${clock(-age)}" dur="${clock(GLOW_MS / 2)}" fill="freeze"/></line>`;
}
var BEND = [0.5, 0.5, 0.4, 0.45, 0.55, 0.75];
function leg(i, j, shift) {
  const n = STATIONS.length;
  let steps = ((j - i) % n + n) % n;
  if (steps > n / 2) steps -= n;
  const bend = at(turn(i + steps / 2, shift), BEND[Math.abs(steps)] ?? 0.5);
  const a = edge(place(i, shift), bend, NODE + 4);
  const b = edge(place(j, shift), bend, NODE + 4);
  return { path: `M${n1(a.x)} ${n1(a.y)}Q${n1(bend.x)} ${n1(bend.y)} ${n1(b.x)} ${n1(b.y)}`, end: b };
}
function routeOf(entries, max = TRAIL_STOPS) {
  const stops = [];
  for (const e of entries) {
    if (e.from === "agents" || e.station === "model") continue;
    const last = stops[stops.length - 1];
    if (last !== void 0 && last.station === e.station) last.at = e.startedAt;
    else stops.push({ station: e.station, at: e.startedAt });
  }
  return stops.slice(-max);
}
function trail(entries, now, c, isStill, shift) {
  const stops = routeOf(entries);
  let out = "";
  for (let k = 1; k < stops.length; k++) {
    const from = stops[k - 1];
    const to = stops[k];
    if (from === void 0 || to === void 0) continue;
    const { path, end } = leg(indexOf(from.station), indexOf(to.station), shift);
    const isHead = k === stops.length - 1;
    const age = now - to.at;
    if (age >= TRAIL_HOLD_MS + TRAIL_FADE_MS) continue;
    const opacity = n1(0.12 + 0.5 * k / (stops.length - 1));
    const fade = `<animate attributeName="opacity" values="${opacity};0" begin="${clock(TRAIL_HOLD_MS - age)}" dur="${clock(TRAIL_FADE_MS)}" fill="freeze"/>`;
    const drawing = isHead && !isStill ? ` pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" values="1;0" begin="${clock(to.at - now)}" dur=".5s" fill="freeze"/>` : ">";
    out += `<path d="${path}" fill="none" stroke="${c.trail}" stroke-width="${isHead ? 1.5 : 1.1}" stroke-linecap="round" opacity="${opacity}"${drawing}${fade}</path>`;
    if (isHead) {
      out += `<circle cx="${n1(end.x)}" cy="${n1(end.y)}" r="2.4" fill="${c.trail}" opacity="${isStill ? ".85" : "0"}">` + (isStill ? "" : `<animate attributeName="opacity" values="0;.85" begin="${clock(to.at - now + 400)}" dur=".15s" fill="freeze"/>`) + `<animate attributeName="opacity" values=".85;0" begin="${clock(TRAIL_HOLD_MS - age)}" dur="${clock(TRAIL_FADE_MS)}" fill="freeze"/></circle>`;
    }
  }
  return out;
}
var SHOWN = 40;
var shownOf = (entries) => {
  const from = entries.length - SHOWN;
  return from <= 0 ? entries : entries.filter((e, i) => i >= from || e.status === "run");
};
function station(s, i, { entries, board, now, c, names, isStill, shift, spent }) {
  const p = place(i, shift);
  const x = n1(p.x);
  const y = n1(p.y);
  const count = board.counts[s.id] ?? 0;
  const own = entries.filter((e) => e.station === s.id);
  const running = own.filter((e) => e.status === "run");
  const latest = own.length > 0 ? own[own.length - 1] : void 0;
  const since = latest === void 0 ? Infinity : now - (latest.endedAt ?? latest.startedAt);
  const alarm = own.filter((e) => e.status === "block" || e.status === "err").pop();
  const alarmAge = alarm === void 0 ? Infinity : now - (alarm.endedAt ?? alarm.startedAt);
  const isAlarm = alarmAge < ALARM_MS;
  const isLit = running.length > 0 || since < GLOW_MS;
  const [main, hot] = s.id === "memory" ? [c.mem, c.memHot] : [c.accent, c.hot];
  const color = isAlarm ? c.red : main;
  const fade = isAlarm ? alarmAge : since;
  const span = isAlarm ? ALARM_MS : GLOW_MS;
  let under = "";
  if (isLit || isAlarm) {
    under += running.length > 0 && !isAlarm ? `<circle cx="${x}" cy="${y}" r="${NODE + 10}" fill="${color}" opacity=".16"/>` : `<circle cx="${x}" cy="${y}" r="${NODE + 10}" fill="${color}" opacity="0"><animate attributeName="opacity" values=".3;0" begin="${clock(-fade)}" dur="${clock(span)}" fill="freeze"/></circle>`;
  }
  if (running.length > 0) {
    const elapsed = now - Math.min(...running.map((e) => e.startedAt));
    const beat = `begin="${clock(-(elapsed % 1400))}" dur="1.4s" repeatCount="indefinite"`;
    if (!isStill) {
      under += `<circle cx="${x}" cy="${y}" r="${NODE}" fill="none" stroke="${color}" stroke-width="1.3"><animate attributeName="r" values="${NODE};${NODE + 15}" ${beat}/><animate attributeName="opacity" values=".9;0" ${beat}/></circle>`;
    }
    const hand = (r, width, lapMs, isOnce) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${hot}" stroke-width="${width}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" transform="rotate(-90 ${x} ${y})"><animate attributeName="stroke-dashoffset" values="1;0" begin="${clock(-(isOnce ? Math.min(elapsed, lapMs) : elapsed % lapMs))}" dur="${clock(lapMs)}" ${isOnce ? 'fill="freeze"' : 'repeatCount="indefinite"'}/></circle>`;
    under += hand(NODE + 4, 2.2, 6e4, false) + hand(NODE + 8, 1.2, 6e5, true);
  }
  const lit = `<circle cx="${x}" cy="${y}" r="${NODE}" fill="none" stroke="${color}" stroke-width="1.2"`;
  const cooling = running.length > 0 ? `${lit}/>` : isLit || isAlarm ? `${lit} opacity="0"><animate attributeName="opacity" values="1;0" begin="${clock(-fade)}" dur="${clock(span)}" fill="freeze"/></circle>` : "";
  const glyphColor = isAlarm ? c.red : isLit ? hot : s.id === "memory" && count > 0 ? main : c.ash;
  const rim = `paint-order="stroke" stroke="${c.ground}" stroke-width="3.5" stroke-linejoin="round"`;
  let over = `<circle cx="${x}" cy="${y}" r="${NODE}" fill="${c.raised}" stroke="${c.line}" stroke-width="1.2"/>${cooling}<path transform="translate(${x} ${y})" d="${s.icon}" fill="none" stroke="${glyphColor}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><text x="${x}" y="${n1(p.y + NODE + 15)}" text-anchor="middle" ${FONT} font-size="11.5" ${rim} fill="${isLit || isAlarm ? c.bone : c.ash}">${names[s.id]}</text>`;
  const delegated=s.id==='agents'&&board.delegation;
  if(delegated){
    over+=`<circle cx="${x}" cy="${y}" r="${NODE+2}" stroke="${c.accent}" fill="none"/><text x="${x}" y="${p.y-NODE-7}" text-anchor="middle" ${FONT} font-size="12" fill="${c.hot}">${escapeXml(delegated.environment)}</text>`;
    if(delegated.model)over+=modelLabel(delegated.model,x,p.y+NODE+29,110,c.bone);
  }
  if (count > 0 && !delegated) {
    const pushed = s.id === "memory" ? Math.min(count, board.pushed ?? 0) : 0;
    const asked = count - pushed;
    const figures = pushed === 0 ? String(count) : `${asked > 0 ? `${asked} ` : ""}<tspan fill="${main}">\u2193${pushed}</tspan>`;
    const tokens = spent?.[s.id] ?? 0;
    const cost = tokens > 0 ? ` \xB7 ${formatTokens(tokens)}` : "";
    over += `<text x="${x}" y="${n1(p.y + NODE + 28)}" text-anchor="middle" ${FONT} font-size="9.5" ${rim} fill="${c.dim}">${figures}${cost}</text>`;
  }
  const corner = NODE * 0.74;
  if (running.length > 1) {
    over += `<circle cx="${n1(p.x + corner)}" cy="${n1(p.y - corner)}" r="8" fill="${c.raised}" stroke="${color}" stroke-width="1"/><text x="${n1(p.x + corner)}" y="${n1(p.y - corner + 3)}" text-anchor="middle" ${FONT} font-size="8.5" fill="${hot}">\xD7${running.length}</text>`;
  }
  const faults = board.faults?.[s.id] ?? 0;
  if (faults > 0) {
    over += `<circle cx="${n1(p.x - corner)}" cy="${n1(p.y - corner)}" r="7.5" fill="${c.red}"/><text x="${n1(p.x - corner)}" y="${n1(p.y - corner + 3.1)}" text-anchor="middle" ${FONT} font-size="9" font-weight="700" fill="${c.ground}">${faults > 99 ? "99+" : faults}</text>`;
  }
  return { under, over: `<g data-map-node="${s.id}" aria-label="${names[s.id]}">${over}</g>` };
}
function lineForDelegation(a,b,color,still){
  const path=`M${n1(a.x)} ${n1(a.y)}L${n1(b.x)} ${n1(b.y)}`;
  return `<g pointer-events="none"><path d="${path}" stroke="${color}" opacity=".65"/>${still?'':`<circle r="3" fill="${color}"><animateMotion path="${path}" dur="1.6s" repeatCount="indefinite"/></circle>`}</g>`;
}
function modelLabel(model,x,y,width,color){
  const size=12, fit=model.length*size*0.61>width?` textLength="${width}" lengthAdjust="spacingAndGlyphs"`:'';
  return `<text x="${x}" y="${y}" text-anchor="middle" ${FONT} font-size="${size}"${fit} fill="${color}">${escapeXml(model)}</text>`;
}
function drawMap(board, now, setup) {
  const c = { ...setup.theme === "light" ? LIGHT : DARK, ...setup.colors };
  const shift = setup.layout === "you-bottom" ? STATIONS.length / 2 : 0;
  const core = { x: CX, y: CY };
  const recent = shownOf(board.entries);
  const isStill = setup.motion === "reduced";
  const flights = isStill ? [] : recent.filter((e) => now - e.startedAt < PULSE_MS + RIPPLE_MS).slice(-14);
  const returns = isStill ? [] : recent.filter((e) => e.endedAt !== void 0 && e.from !== "inbound" && now - e.endedAt < PULSE_MS + RIPPLE_MS).slice(-14);
  const beams = recent.filter((e) => now - e.startedAt < GLOW_MS / 2).slice(-10);
  const anyRunning = recent.some((e) => e.status === "run");
  const agentsAt = place(indexOf("agents"), shift);
  const isBad = (e) => e.status === "block" || e.status === "err";
  const tone = (e) => e.station === "memory" ? [c.mem, c.memHot] : [c.accent, c.hot];
  let body = setup.background === "transparent" ? "" : `<rect width="${W}" height="${H}" rx="12" fill="${c.ground}"/>`;
  for (const [rx, ry] of [[66, 62], [104, 97], [142, 132]]) {
    body += `<ellipse cx="${CX}" cy="${CY}" rx="${rx}" ry="${ry}" fill="none" stroke="${c.line}" stroke-width=".7" opacity=".45" stroke-dasharray="2 5"/>`;
  }
  STATIONS.forEach((s, i) => {
    const p = place(i, shift);
    const a = edge(core, p, HUB);
    const b = edge(p, core, NODE);
    const worn = Math.min(1, Math.log2(1 + (board.counts[s.id] ?? 0)) / 7);
    const line = `<line x1="${n1(a.x)}" y1="${n1(a.y)}" x2="${n1(b.x)}" y2="${n1(b.y)}" stroke-width="${n1(1 + 2.6 * worn)}" stroke-linecap="round"`;
    body += `${line} stroke="${c.spoke}"/>`;
    if (worn > 0) body += `${line} stroke="${s.id === "memory" ? c.mem : c.accent}" opacity="${n1(worn * 0.55)}"/>`;
  });
  const scene = { entries: recent, board, now, c, names: setup.t.stations, isStill, shift, spent: setup.contextCost ? board.spent : void 0 };
  const drawn = STATIONS.map((s, i) => station(s, i, scene));
  body += drawn.map((d) => d.under).join("");
  body += trail(board.entries.slice(-SHOWN), now, c, isStill, shift);
  const ends = (e) => {
    const p = place(indexOf(e.station), shift);
    const start = e.from === "agents" ? agentsAt : core;
    return [edge(start, p, e.from === "agents" ? NODE : HUB), edge(p, start, NODE)];
  };
  const lane = (list2, e) => {
    const peers = list2.filter((x) => x.station === e.station && x.from === e.from);
    return (peers.indexOf(e) - (peers.length - 1) / 2) * 5;
  };
  for (const e of beams) {
    const [a, b] = ends(e);
    body += beam(a, b, isBad(e) ? c.red : tone(e)[0], now - e.startedAt, e.from === "inbound");
  }
  for (const e of flights) {
    const [a, b] = aside(...ends(e), lane(flights, e));
    const age = now - e.startedAt;
    const color = e.status === "block" ? c.red : tone(e)[1];
    if (e.from === "inbound") {
      body += pulse(b, a, color, age, 3.8, true) + ripple(core, HUB - 2, color, age);
    } else {
      body += pulse(a, b, color, age, 3.8) + ripple(place(indexOf(e.station), shift), NODE, color, age);
    }
  }
  for (const e of returns) {
    const [a, b] = aside(...ends(e), lane(returns, e));
    body += pulse(b, a, e.status === "ok" ? c.ash : c.red, now - e.endedAt, 2.6);
  }
  body += drawn.map((d) => d.over).join("");
  const crew = (board.agents ?? []).slice(0, 6);
  crew.forEach((_, k) => {
    const lap = 7e3;
    const spin = `${n1(agentsAt.x)} ${n1(agentsAt.y)}`;
    if (isStill) {
      body += `<g transform="rotate(${n1(360 * k / crew.length)} ${spin})"><circle cx="${n1(agentsAt.x)}" cy="${n1(agentsAt.y - NODE - 6)}" r="3" fill="${c.hot}"/></g>`;
      return;
    }
    body += `<g><animateTransform attributeName="transform" type="rotate" from="0 ${spin}" to="360 ${spin}" begin="${clock(-((now + k * lap / crew.length) % lap))}" dur="${clock(lap)}" repeatCount="indefinite"/><circle cx="${n1(agentsAt.x)}" cy="${n1(agentsAt.y - NODE - 6)}" r="3" fill="${c.hot}"/></g>`;
  });
  const coreSize = Math.min(17, 62 / (0.75 * setup.core.length));
  const period = anyRunning ? 1600 : 4800;
  const breath = `begin="${clock(-(now % period))}" dur="${clock(period)}" repeatCount="indefinite"`;
  body += (isStill ? `<circle cx="${CX}" cy="${CY}" r="${CORE + 8}" fill="${c.accent}" opacity="${anyRunning ? ".16" : ".08"}"/>` : `<circle cx="${CX}" cy="${CY}" r="${CORE + 6}" fill="${c.accent}" opacity=".08"><animate attributeName="r" values="${CORE + 3};${CORE + 13};${CORE + 3}" ${breath}/><animate attributeName="opacity" values=".05;${anyRunning ? ".24" : ".12"};.05" ${breath}/></circle>`) + `<circle cx="${CX}" cy="${CY}" r="${CORE}" fill="${c.raised}" stroke="${anyRunning ? c.accent : c.line}" stroke-width="1.3"/>`;
  if (board.context !== void 0) {
    const full = Math.max(0, Math.min(100, Math.round(board.context)));
    const ring2 = `cx="${CX}" cy="${CY}" r="${CORE + 5}" fill="none" stroke-width="2.2"`;
    body += `<circle ${ring2} stroke="${c.line}" opacity=".7"/><circle ${ring2} stroke="${full >= 90 ? c.red : full >= 70 ? c.accent : c.ash}" pathLength="100" stroke-dasharray="${full} 100" transform="rotate(-90 ${CX} ${CY})"/><text x="${CX}" y="${CY - 19}" text-anchor="middle" ${FONT} font-size="8" fill="${c.dim}">${full}%</text>`;
  }
  const switchAge = board.switchedAt === void 0 ? Infinity : now - board.switchedAt;
  const isSwitching = switchAge >= 0 && switchAge < SWITCH_MS;
  if(Object.hasOwn(board,'harnessModel')){
    body+=`<g data-map-node="harness" aria-label="Harness"><circle cx="${CX}" cy="${CY}" r="${CORE}" fill="transparent"/><text x="${CX}" y="${CY-CORE-10}" text-anchor="middle" ${FONT} font-size="12" fill="${c.ash}">Harness</text>${modelLabel(board.harnessModel||'—',CX,CY+4,72,c.bone)}</g>`;
    if(board.delegation){
      const a=edge(core,agentsAt,CORE+2), b=edge(agentsAt,core,NODE+3);
      body+=lineForDelegation(a,b,c.accent,isStill);
    }
  }else
  body += `<text x="${CX}" y="${CY + (board.model === void 0 ? 6 : 1)}" text-anchor="middle" ${FONT} font-size="${n1(coreSize)}" letter-spacing="${n1(coreSize * 0.147)}" fill="${c.bone}">${escapeXml(setup.core)}</text>`;
  if (board.model !== void 0) {
    body += `<text x="${CX}" y="${CY + 17}" text-anchor="middle" ${FONT} font-size="9" fill="${isSwitching ? c.hot : c.ash}">${escapeXml(shortModel(board.model))}</text>`;
  }
  if (isSwitching && !isStill) {
    const model = place(indexOf("model"), shift);
    const laps = Math.ceil((SWITCH_MS - switchAge) / 1600);
    for (const [p, r] of [[core, CORE], [model, NODE]]) {
      const ringing = `begin="${clock(-(switchAge % 1600))}" dur="1.6s" repeatCount="${laps}" fill="freeze"`;
      body += `<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${r}" fill="none" stroke="${c.bone}" stroke-width="1.4" opacity="0"><animate attributeName="r" values="${r};${r + 26}" ${ringing}/><animate attributeName="opacity" values=".7;0" ${ringing}/></circle>`;
    }
  }
  const done = recent.filter((e) => e.mark === "done").pop();
  if (done !== void 0 && now - done.startedAt < DONE_MS && !isStill) {
    const leaving = `begin="${clock(done.startedAt - now)}" dur="${clock(DONE_MS)}" fill="freeze"`;
    body += `<circle cx="${CX}" cy="${CY}" r="${CORE}" fill="none" stroke="${c.bone}" stroke-width="1.6" opacity="0"><animate attributeName="r" values="${CORE};${CORE + 38}" ${leaving}/><animate attributeName="opacity" values=".6;0" ${leaving}/></circle>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">${setup.theme === "auto" ? lightRules(setup.colors) : ""}${body}</svg>`;
}
function escapeXml(text) {
  return text.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]);
}
export {
  drawMap,
  setupFrom
};
