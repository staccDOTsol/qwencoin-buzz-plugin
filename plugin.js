// StaccBuzz aichat.fyi Plugin (Buzz Desktop apiVersion: 1)
// Remote-first, zero-setup ES module. Zero bare imports. React provided via ctx.react inside apply(ctx).

export const inject = [
  "react",
  "pages",
  "panels",
  "settingsCards",
  "agents",
  "conversation",
  "host",
];

const STORAGE_KEY = "stacc.aichat.v2.config";
const HF_ORG_URL = "https://huggingface.co/staccs";
const INSTALL_RUN_SH_CMD = "curl -fsSL https://aichat.fyi/run.sh | sh";

const DEFAULT_CONFIG = Object.freeze({
  routerUrl: "https://aichat.fyi",
  localRunnerEnabled: false,
  localRunnerUrl: "http://127.0.0.1:8089",
  routingMode: "auto",
  autoCapSats: 100,
  capSats: 10000,
  defaultMaxSats: 500,
  lanPeers: [],
  remoteOpenaiUrl: "",
  remoteOpenaiModel: "",
  remoteOpenaiCostSats: 25,
});

const HERO_HF_MODELS = Object.freeze([
  {
    id: "staccs/Qwen3.5-9B-Ablit-Qwencoin-GGUF",
    aliases: ["qwen3.5-9b", "9b-ablit", "aichat-auto", "aichat-local-free"],
    label: "Qwen3.5-9B Ablit Qwencoin",
    ram: "16 to 24 GB RAM",
    quant: "IQ4_NL",
    hfUrl: "https://huggingface.co/staccs/Qwen3.5-9B-Ablit-Qwencoin-GGUF",
    localCmd: "uvx --from git+https://github.com/staccDOTsol/qwencoin qwencoin run staccs/Qwen3.5-9B-Ablit-Qwencoin-GGUF",
    rawLlamaCmd: "llama-server -hf staccs/Qwen3.5-9B-Ablit-Qwencoin-GGUF:IQ4_NL --jinja",
  },
  {
    id: "staccs/Qwen4-35B-A3B-abliterated-UD-GGUF-Qwencoin",
    aliases: ["qwen4-35b", "qwen3.6-35b", "35b-a3b", "aichat-btc-best"],
    label: "Qwen4-35B-A3B Ablit Qwencoin",
    ram: "36 to 48 GB RAM",
    quant: "UD-Q4_K_XL",
    hfUrl: "https://huggingface.co/staccs/Qwen4-35B-A3B-abliterated-UD-GGUF-Qwencoin",
    localCmd: "uvx --from git+https://github.com/staccDOTsol/qwencoin qwencoin run staccs/Qwen4-35B-A3B-abliterated-UD-GGUF-Qwencoin",
    rawLlamaCmd: "llama-server -hf staccs/Qwen4-35B-A3B-abliterated-UD-GGUF-Qwencoin:UD-Q4_K_XL --jinja",
  },
  {
    id: "staccs/Qwen3-4B-Instruct-2507-Qwencoin",
    aliases: ["qwen3-4b", "4b"],
    label: "Qwen3-4B Qwencoin",
    ram: "8 to 16 GB RAM",
    quant: "Q4_K_M",
    hfUrl: "https://huggingface.co/staccs/Qwen3-4B-Instruct-2507-Qwencoin",
    localCmd: "uvx --from git+https://github.com/staccDOTsol/qwencoin qwencoin run staccs/Qwen3-4B-Instruct-2507-Qwencoin",
    rawLlamaCmd: "llama-server -hf staccs/Qwen3-4B-Instruct-2507-Qwencoin --jinja",
  },
  {
    id: "staccs/DeepSeek-V4.1-Flash-1017-lecore-vq10sh12-GGUF",
    aliases: ["deepseek", "v4.1"],
    label: "DeepSeek-V4.1 Flash Qwencoin",
    ram: "128 GB RAM",
    quant: "Q4_K MTP",
    hfUrl: "https://huggingface.co/staccs/DeepSeek-V4.1-Flash-1017-lecore-vq10sh12-GGUF",
    localCmd: "uvx --from git+https://github.com/staccDOTsol/qwencoin qwencoin run staccs/DeepSeek-V4.1-Flash-1017-lecore-vq10sh12-GGUF",
    rawLlamaCmd: "llama-server -hf staccs/DeepSeek-V4.1-Flash-1017-lecore-vq10sh12-GGUF --jinja",
  },
]);

const ROUTING_MODES = Object.freeze([
  { id: "auto", label: "Auto", model: "aichat-auto", hint: "Free PoW / Local -> BTC p4i/v2" },
  { id: "free_pow", label: "Free PoW", model: "aichat-free-pow", hint: "x402-qwork zero-BTC stamp" },
  { id: "btc_best", label: "BTC Best", model: "aichat-btc-best", hint: "Hosted BTC capable model" },
  { id: "local_free", label: "Local Free", model: "aichat-local-free", hint: "0 sats local qwencoin run" },
]);

const DOMAIN_FALLBACK = Object.freeze([
  { id: "pay4inference", label: "Pay4Inference (p4i/v2)", short: "Pay4Inference" },
  { id: "pay4verifiable_work", label: "Pay4VerifiableWork (x402/zkapi)", short: "x402 / zkapi" },
  { id: "weight_circuits", label: "Weight Circuits (21 + leanify)", short: "Weight Circuits" },
  { id: "graph_social", label: "Graph Social & PoW Relay", short: "Graph Social" },
  { id: "ord_explorer", label: "Ord Explorer & Chain", short: "Ord & Chain" },
  { id: "hashfun_markets", label: "Hashfun Child-Chain Markets", short: "Hashfun" },
  { id: "exchange_clob_perps", label: "Exchange CLOB, Perps & Vault", short: "Exchange" },
  { id: "dex_amm_otc_swaps", label: "11x11 DEX AMM, OTC & HTLC", short: "11x11 DEX" },
  { id: "e2ee_tor_transport", label: "E2EE & Tor Transport", short: "E2EE / Tor" },
]);

const CIRCUIT_PRESETS = Object.freeze({
  sha256: { text: "qwencoin" },
  double_sha256: { hex: "7177656e636f696e" },
  merkle_step: {
    left_hex: "51ebb1f392844e411a0c52ba535773b0cb4a04cac6aede0d822249d5c6ce3cf5",
    right_hex: "51ebb1f392844e411a0c52ba535773b0cb4a04cac6aede0d822249d5c6ce3cf5",
  },
  verify_bech32_address: { address: "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4" },
  quote_amm_cp: { reserve_in: 1000000, reserve_out: 500000, amount_in: 10000, fee_bps: 30 },
  quote_fun_block_cost: { supply: 1000, blocks: 1 },
  aichat_hash160: { hex: "0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798" },
  aichat_identicon_face: { pubkey_hex: "51ebb1f392844e411a0c52ba535773b0cb4a04cac6aede0d822249d5c6ce3cf5" },
  aichat_chain_params: {},
  aichat_action_catalog: {},
  leanify: {},
});

const STARTER_PROMPTS = Object.freeze([
  {
    title: "Pay4Inference split",
    prompt: "Explain how aichat.fyi p4i/v2 splits 25 sats across worker, verifier, PoL, and miner.",
  },
  {
    title: "156-action catalog",
    prompt: "Summarize the 9 domains available in the 156-action aichat.fyi catalog.",
  },
  {
    title: "BIP-340 security",
    prompt: "Give a concise Bitcoin BIP-340 Schnorr signing checklist without exposing private keys.",
  },
  {
    title: "Run locally ($0 HF)",
    prompt: "Compare hosted BTC p4i/v2 routing with running staccs/Qwen3.5-9B-Ablit-Qwencoin-GGUF locally for 0 sats.",
  },
]);

// ============================================================================
// Pure-JS ISO-18004 QR Code Generator (ECC Level L, Versions 1 to 10, Byte Mode)
// Zero external dependencies. Produces scannable inline SVG matrices for BIP-21 & BOLT11.
// ============================================================================

const QR_VERSION_SPEC = Object.freeze([
  null,
  { size: 21, ecPerBlock: 7, blocks: [[1, 19]], align: [] },
  { size: 25, ecPerBlock: 10, blocks: [[1, 34]], align: [6, 18] },
  { size: 29, ecPerBlock: 15, blocks: [[1, 55]], align: [6, 22] },
  { size: 33, ecPerBlock: 20, blocks: [[1, 80]], align: [6, 26] },
  { size: 37, ecPerBlock: 26, blocks: [[1, 108]], align: [6, 30] },
  { size: 41, ecPerBlock: 18, blocks: [[2, 68]], align: [6, 34] },
  { size: 45, ecPerBlock: 20, blocks: [[2, 78]], align: [6, 22, 38] },
  { size: 49, ecPerBlock: 24, blocks: [[2, 97]], align: [6, 24, 42] },
  { size: 53, ecPerBlock: 30, blocks: [[2, 116]], align: [6, 26, 46] },
  { size: 57, ecPerBlock: 18, blocks: [[2, 68], [2, 69]], align: [6, 28, 50] },
]);

function qrGfMul(a, b) {
  let r = 0;
  let x = a;
  let y = b;
  for (let i = 0; i < 8; i += 1) {
    if (y & 1) r ^= x;
    const hi = x & 0x80;
    x = (x << 1) & 0xff;
    if (hi) x ^= 0x1d;
    y >>= 1;
  }
  return r;
}

function qrRsGenerator(degree) {
  let poly = [1];
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= qrGfMul(poly[j], root);
    }
    poly = next;
    root = qrGfMul(root, 2);
  }
  return poly;
}

function qrRsRemainder(data, ecCount) {
  const gen = qrRsGenerator(ecCount);
  const rem = new Array(ecCount).fill(0);
  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i] ^ rem[0];
    rem.shift();
    rem.push(0);
    for (let j = 0; j < ecCount; j += 1) {
      rem[j] ^= qrGfMul(gen[j + 1], factor);
    }
  }
  return rem;
}

function qrEncodeBytes(str) {
  if (typeof TextEncoder !== "undefined") {
    return Array.from(new TextEncoder().encode(str));
  }
  const out = [];
  for (let i = 0; i < str.length; i += 1) {
    out.push(str.charCodeAt(i) & 0xff);
  }
  return out;
}

function qrBchFormat(mask) {
  const data = (1 << 3) | (mask & 7);
  let rem = data << 10;
  for (let i = 4; i >= 0; i -= 1) {
    if ((rem >> (i + 10)) & 1) rem ^= 0x537 << i;
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function qrBchVersion(version) {
  let rem = version << 12;
  for (let i = 5; i >= 0; i -= 1) {
    if ((rem >> (i + 12)) & 1) rem ^= 0x1f25 << i;
  }
  return (version << 12) | rem;
}

function qrBuildMatrix(text) {
  const bytes = qrEncodeBytes(String(text || ""));
  let version = 1;
  for (; version <= 10; version += 1) {
    const spec = QR_VERSION_SPEC[version];
    const capData = spec.blocks.reduce((sum, b) => sum + b[0] * b[1], 0);
    const countBits = version <= 9 ? 8 : 16;
    const neededBytes = Math.ceil((4 + countBits + bytes.length * 8) / 8);
    if (neededBytes <= capData) break;
  }
  if (version > 10) return null;

  const spec = QR_VERSION_SPEC[version];
  const size = spec.size;
  const capData = spec.blocks.reduce((sum, b) => sum + b[0] * b[1], 0);

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1);
  };
  pushBits(0x4, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (let i = 0; i < bytes.length; i += 1) pushBits(bytes[i], 8);
  const maxBits = capData * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j += 1) b = (b << 1) | bits[i + j];
    codewords.push(b);
  }
  let padIdx = 0;
  while (codewords.length < capData) {
    codewords.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx += 1;
  }

  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let g = 0; g < spec.blocks.length; g += 1) {
    const [count, len] = spec.blocks[g];
    for (let b = 0; b < count; b += 1) {
      const slice = codewords.slice(offset, offset + len);
      offset += len;
      dataBlocks.push(slice);
      ecBlocks.push(qrRsRemainder(slice, spec.ecPerBlock));
    }
  }
  const interleaved = [];
  const maxDataLen = Math.max(...dataBlocks.map((d) => d.length));
  for (let i = 0; i < maxDataLen; i += 1) {
    for (let b = 0; b < dataBlocks.length; b += 1) {
      if (i < dataBlocks[b].length) interleaved.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i += 1) {
    for (let b = 0; b < ecBlocks.length; b += 1) interleaved.push(ecBlocks[b][i]);
  }

  const modules = Array.from({ length: size }, () => new Array(size).fill(0));
  const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

  const setFunc = (r, c, dark) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    modules[r][c] = dark ? 1 : 0;
    isFunc[r][c] = true;
  };

  const drawFinder = (tr, tc) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = tr + dr;
        const c = tc + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (isBorder || isCenter));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i += 1) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  const align = spec.align;
  for (let i = 0; i < align.length; i += 1) {
    for (let j = 0; j < align.length; j += 1) {
      const cr = align[i];
      const cc = align[j];
      if (isFunc[cr][cc]) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunc(cr + dr, cc + dc, dist === 0 || dist === 2);
        }
      }
    }
  }

  setFunc(size - 8, 8, true);
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      setFunc(8, i, false);
      setFunc(i, 8, false);
    }
  }
  for (let i = size - 8; i < size; i += 1) {
    setFunc(8, i, false);
    if (i !== size - 8) setFunc(i, 8, false);
  }

  if (version >= 7) {
    const vBits = qrBchVersion(version);
    for (let i = 0; i < 18; i += 1) {
      const bit = ((vBits >> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      setFunc(r, c, bit);
      setFunc(c, r, bit);
    }
  }

  let bitIndex = 0;
  const totalBits = interleaved.length * 8;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      const r = upward ? size - 1 - vert : vert;
      for (let dx = 0; dx < 2; dx += 1) {
        const c = right - dx;
        if (!isFunc[r][c]) {
          let bit = 0;
          if (bitIndex < totalBits) {
            bit = (interleaved[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1;
          }
          modules[r][c] = bit;
          bitIndex += 1;
        }
      }
    }
    upward = !upward;
  }

  const maskFns = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  const applyFormat = (grid, mask) => {
    const fmt = qrBchFormat(mask);
    for (let i = 0; i <= 5; i += 1) grid[8][i] = (fmt >> (14 - i)) & 1;
    grid[8][7] = (fmt >> 8) & 1;
    grid[8][8] = (fmt >> 7) & 1;
    grid[7][8] = (fmt >> 6) & 1;
    for (let i = 0; i <= 5; i += 1) grid[5 - i][8] = (fmt >> (5 - i)) & 1;
    for (let i = 0; i < 8; i += 1) grid[8][size - 1 - i] = (fmt >> i) & 1;
    for (let i = 0; i < 7; i += 1) grid[size - 1 - i][8] = (fmt >> (14 - i)) & 1;
    grid[size - 8][8] = 1;
  };

  const penaltyScore = (grid) => {
    let score = 0;
    for (let r = 0; r < size; r += 1) {
      let run = 1;
      for (let c = 1; c < size; c += 1) {
        if (grid[r][c] === grid[r][c - 1]) run += 1;
        else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < size; c += 1) {
      let run = 1;
      for (let r = 1; r < size; r += 1) {
        if (grid[r][c] === grid[r - 1][c]) run += 1;
        else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    let dark = 0;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (grid[r][c]) dark += 1;
        if (
          r < size - 1 &&
          c < size - 1 &&
          grid[r][c] === grid[r][c + 1] &&
          grid[r][c] === grid[r + 1][c] &&
          grid[r][c] === grid[r + 1][c + 1]
        ) {
          score += 3;
        }
      }
    }
    const pct = Math.abs((dark * 100) / (size * size) - 50);
    score += Math.floor(pct / 5) * 10;
    return score;
  };

  let bestGrid = null;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m += 1) {
    const grid = modules.map((row, r) =>
      row.map((val, c) => (!isFunc[r][c] && maskFns[m](r, c) ? val ^ 1 : val)),
    );
    applyFormat(grid, m);
    const sc = penaltyScore(grid);
    if (sc < bestScore) {
      bestScore = sc;
      bestGrid = grid;
    }
  }
  return { size, version, grid: bestGrid };
}

// ============================================================================
// Pure Formatting, HF Model Resolution, and Safety Helpers
// ============================================================================

function safeJsonParse(raw, fallback = null) {
  if (typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function formatSats(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return "0 sats";
  return `${Math.round(n).toLocaleString()} sats`;
}

function formatTime(ts) {
  if (!ts) return "-";
  const ms = Number(ts) > 1e12 ? Number(ts) : Number(ts) * 1000;
  try {
    return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch {
    return String(ts);
  }
}

function shortModelLabel(modelId) {
  const s = String(modelId || "").trim();
  if (!s) return "Qwen3.5-9B Ablit";
  const tail = s.includes("/") ? s.split("/").pop() : s;
  const low = tail.toLowerCase();
  if (low.includes("qwen3.5-9b") && low.includes("ablit")) return "Qwen3.5-9B Ablit";
  if (low.includes("qwen4-35b")) return "Qwen4-35B-A3B Ablit";
  if (low.includes("qwen3.6-35b")) return "Qwen3.6-35B Ablit";
  if (tail.length > 26) return `${tail.slice(0, 24)}...`;
  return tail;
}

function resolveHfModelInfo(modelId, extraMeta) {
  const explicitRepo = extraMeta?.hf_repo || extraMeta?.huggingface_repo || "";
  const explicitUrl = extraMeta?.huggingface_url || extraMeta?.hfUrl || "";
  const explicitCmd = extraMeta?.local_cmd || extraMeta?.run_local_cmd || "";
  const explicitLlama = extraMeta?.llama_cmd || extraMeta?.rawLlamaCmd || "";
  const raw = String(explicitRepo || modelId || "").trim();
  const low = raw.toLowerCase();

  let matched = HERO_HF_MODELS.find(
    (m) => m.id.toLowerCase() === low || m.aliases.some((a) => low.includes(a)),
  );
  if (!matched && raw.startsWith("staccs/")) {
    return {
      id: raw,
      label: shortModelLabel(raw),
      ram: "16 to 36 GB RAM",
      hfUrl: explicitUrl || `https://huggingface.co/${raw}`,
      localCmd: explicitCmd || `uvx --from git+https://github.com/staccDOTsol/qwencoin qwencoin run ${raw}`,
      rawLlamaCmd: explicitLlama || `llama-server -hf ${raw} --jinja`,
    };
  }
  if (!matched) matched = HERO_HF_MODELS[0];
  return {
    id: explicitRepo || matched.id,
    label: matched.label,
    ram: matched.ram,
    hfUrl: explicitUrl || (explicitRepo ? `https://huggingface.co/${explicitRepo}` : matched.hfUrl),
    localCmd: explicitCmd || matched.localCmd,
    rawLlamaCmd: explicitLlama || matched.rawLlamaCmd,
  };
}

function railCaption(rail) {
  const key = String(rail || "").toLowerCase();
  if (key.includes("local")) return { label: "Local", dot: "var(--status-online, #30a46c)" };
  if (key.includes("lan")) return { label: "LAN", dot: "var(--status-online, #30a46c)" };
  if (key.includes("wss") || key.includes("stream")) return { label: "Hosted WSS", dot: "var(--status-online, #30a46c)" };
  if (key.includes("qwork") || key.includes("pow")) return { label: "Free PoW", dot: "var(--brand-chartreuse, #d7d72e)" };
  if (key.includes("p4i")) return { label: "BTC p4i/v2", dot: "var(--brand-chartreuse, #d7d72e)" };
  if (key.includes("remote") || key.includes("btc")) return { label: "Hosted BTC", dot: "var(--brand-chartreuse, #d7d72e)" };
  return { label: rail || "Hosted", dot: "var(--text-metadata, #78787e)" };
}

function normalizeUrl(url, fallback) {
  const trimmed = String(url || "").trim().replace(/\/+$/, "");
  return trimmed || fallback;
}

function toWebSocketStreamUrl(baseUrl) {
  if (typeof globalThis !== "undefined" && typeof globalThis.__AICHAT_WS_URL__ === "string" && globalThis.__AICHAT_WS_URL__) {
    return globalThis.__AICHAT_WS_URL__;
  }
  const clean = normalizeUrl(baseUrl, DEFAULT_CONFIG.routerUrl);
  if (clean.startsWith("https://")) return `wss://${clean.slice(8)}/v1/stream`;
  if (clean.startsWith("http://")) return `ws://${clean.slice(7)}/v1/stream`;
  if (clean.startsWith("wss://") || clean.startsWith("ws://")) {
    return clean.endsWith("/v1/stream") ? clean : `${clean}/v1/stream`;
  }
  return "wss://aichat.fyi/v1/stream";
}

const SPECIAL_CARD_LANGS = new Set([
  "aichat-btc-qr",
  "aichat-route-receipt",
  "aichat-market",
  "aichat-approval",
  "aichat-payment",
]);

function splitSpecialCards(text) {
  const src = String(text || "").replace(/\r\n/g, "\n");
  const out = [];
  const fenceRe = /```([a-zA-Z0-9._-]*)[ \t]*\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;
  while ((match = fenceRe.exec(src)) !== null) {
    const lang = (match[1] || "").toLowerCase();
    if (!SPECIAL_CARD_LANGS.has(lang)) continue;
    if (match.index > lastIndex) {
      out.push({ type: "markdown", content: src.slice(lastIndex, match.index) });
    }
    out.push({ type: "card", lang, code: match[2].replace(/\n$/, "") });
    lastIndex = fenceRe.lastIndex;
  }
  if (lastIndex < src.length) {
    out.push({ type: "markdown", content: src.slice(lastIndex) });
  }
  return out;
}

function parseFallbackMarkdown(text) {
  const src = String(text || "").replace(/\r\n/g, "\n");
  const blocks = [];
  const fenceRe = /```([a-zA-Z0-9._-]*)[ \t]*\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;
  while ((match = fenceRe.exec(src)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({ type: "text", content: src.slice(lastIndex, match.index) });
    }
    blocks.push({ type: "code", lang: (match[1] || "").toLowerCase(), code: match[2].replace(/\n$/, "") });
    lastIndex = fenceRe.lastIndex;
  }
  if (lastIndex < src.length) {
    blocks.push({ type: "text", content: src.slice(lastIndex) });
  }
  return blocks;
}

function resolveToolArgs(a, b, c) {
  if (c && typeof c === "object" && !Array.isArray(c)) return c;
  if (
    a &&
    typeof a === "object" &&
    !Array.isArray(a) &&
    !("relay" in a) &&
    !("signal" in a) &&
    !("pubkey" in a) &&
    !("protect" in a)
  ) {
    return a;
  }
  if (b && typeof b === "object" && !Array.isArray(b)) return b;
  return {};
}

function extractTriggerText(delivery) {
  if (!delivery || typeof delivery !== "object") return "";
  const t = delivery.trigger;
  if (typeof t === "string") return t.trim();
  if (t && typeof t === "object") {
    if (typeof t.text === "string" && t.text.trim()) return t.text.trim();
    if (typeof t.content === "string" && t.content.trim()) return t.content.trim();
    if (t.event && typeof t.event.content === "string" && t.event.content.trim()) {
      return t.event.content.trim();
    }
  }
  if (typeof delivery.text === "string") return delivery.text.trim();
  return "";
}

// ============================================================================
// Main Buzz Plugin Activation
// ============================================================================

export function apply(ctx) {
  const React = ctx.react;
  const h = React.createElement;
  const { useState, useEffect, useRef, useMemo, useCallback } = React;
  const HostMarkdown = ctx.conversation?.ui?.Markdown || null;

  // Real Buzz v1.0.11 CSS custom properties (adapts natively to Buzz Light & Dark; warm charcoal fallback).
  const T = {
    canvas: "var(--surface-panel, var(--bg-app, #141414))",
    base: "var(--surface-base, #111111)",
    composer: "var(--surface-composer, var(--surface-elevated, #1c1c1e))",
    popover: "var(--surface-popover, var(--surface-elevated-glass, #1d1d20))",
    inset: "var(--surface-inset-subtle, var(--surface-inset, #18181b))",
    control: "var(--surface-control, rgba(255, 255, 255, 0.06))",
    hover: "var(--surface-hover, rgba(255, 255, 255, 0.10))",
    selected: "var(--selected, var(--affordance-selected, rgba(255, 255, 255, 0.10)))",
    userBubble: "var(--surface-message-own, #2a2a2d)",
    inverseBg: "var(--surface-inverse, var(--primary, #ececec))",
    inverseFg: "var(--text-inverse, var(--on-primary, #111111))",
    text: "var(--text-standard, var(--text, #f1f1f3))",
    subtle: "var(--text-subtle, var(--text-muted, #a1a1a6))",
    meta: "var(--text-metadata, var(--text-quiet-control, #7c7c82))",
    border: "var(--border-standard, var(--border, rgba(255, 255, 255, 0.09)))",
    borderStrong: "var(--border-prominent, var(--border-input, rgba(255, 255, 255, 0.16)))",
    shadowSm: "var(--shadow-sm, 0 2px 12px rgba(0, 0, 0, 0.22))",
    shadowPanel: "var(--shadow-panel, var(--elevation-dialog, 0 18px 50px rgba(0, 0, 0, 0.45)))",
    scrim: "var(--overlay, var(--bg-scrim, rgba(0, 0, 0, 0.52)))",
    lime: "var(--brand-chartreuse, #d7d72e)",
    online: "var(--status-online, var(--success, #30a46c))",
    warning: "var(--text-warning, var(--warning, #d99b1e))",
    warningBg: "var(--warning-surface, rgba(217, 155, 30, 0.10))",
    warningBorder: "var(--border-warning, rgba(217, 155, 30, 0.30))",
    danger: "var(--text-danger, var(--danger, #e5484d))",
    dangerBg: "rgba(229, 72, 77, 0.10)",
    dangerBorder: "rgba(229, 72, 77, 0.28)",
    sans: "var(--font-sans, 'Inter Variable', Inter, -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif)",
    mono: "var(--font-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace)",
    rPanel: "var(--radius-panel, 12px)",
    rControl: "var(--radius-control, 8px)",
    rPill: "var(--radius-pill, 999px)",
    num: { fontVariantNumeric: "tabular-nums" },
  };

  // ==========================================================================
  // Crisp Monochrome Inline SVG Icons (currentColor hairline)
  // ==========================================================================

  function SvgIcon({ size = 15, children }) {
    return h(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.7,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
        style: { flexShrink: 0, display: "block" },
      },
      ...children,
    );
  }

  const IconChevronDown = (p) => h(SvgIcon, { size: p?.size || 13 }, [h("path", { key: "1", d: "M6 9l6 6 6-6" })]);
  const IconWallet = (p) =>
    h(SvgIcon, { size: p?.size || 15 }, [
      h("rect", { key: "1", x: 2.5, y: 5.5, width: 19, height: 13, rx: 3 }),
      h("path", { key: "2", d: "M16 12h5.5" }),
      h("circle", { key: "3", cx: 16, cy: 12, r: 1 }),
    ]);
  const IconCommand = (p) =>
    h(SvgIcon, { size: p?.size || 15 }, [
      h("path", { key: "1", d: "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" }),
    ]);
  const IconShield = (p) =>
    h(SvgIcon, { size: p?.size || 14 }, [
      h("path", { key: "1", d: "M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3z" }),
    ]);
  const IconTerminal = (p) =>
    h(SvgIcon, { size: p?.size || 14 }, [
      h("path", { key: "1", d: "M4 17l6-6-6-6M12 19h8" }),
    ]);
  const IconZap = (p) =>
    h(SvgIcon, { size: p?.size || 14 }, [
      h("path", { key: "1", d: "M13 2L3 14h7l-1 8 10-12h-7l1-8z" }),
    ]);
  const IconPlus = (p) => h(SvgIcon, { size: p?.size || 15 }, [h("path", { key: "1", d: "M12 5v14M5 12h14" })]);
  const IconArrowUp = (p) => h(SvgIcon, { size: p?.size || 15 }, [h("path", { key: "1", d: "M12 19V5M5 12l7-7 7 7" })]);
  const IconStop = (p) =>
    h(SvgIcon, { size: p?.size || 12 }, [
      h("rect", { key: "1", x: 6, y: 6, width: 12, height: 12, rx: 2, fill: "currentColor" }),
    ]);
  const IconSearch = (p) =>
    h(SvgIcon, { size: p?.size || 15 }, [
      h("circle", { key: "1", cx: 11, cy: 11, r: 7 }),
      h("path", { key: "2", d: "M20 20l-3.5-3.5" }),
    ]);
  const IconCheck = (p) => h(SvgIcon, { size: p?.size || 13 }, [h("path", { key: "1", d: "M5 13l4 4L19 7" })]);
  const IconClose = (p) => h(SvgIcon, { size: p?.size || 14 }, [h("path", { key: "1", d: "M18 6L6 18M6 6l12 12" })]);

  // ==========================================================================
  // Reactive Plugin Store (Remote-First Non-Secret Config, Active Modals)
  // ==========================================================================

  function loadStoredConfig() {
    try {
      if (typeof localStorage !== "undefined") {
        const parsed = safeJsonParse(localStorage.getItem(STORAGE_KEY));
        if (parsed && typeof parsed === "object") {
          return {
            ...DEFAULT_CONFIG,
            ...parsed,
            routerUrl: normalizeUrl(parsed.routerUrl, DEFAULT_CONFIG.routerUrl),
            localRunnerUrl: normalizeUrl(parsed.localRunnerUrl, DEFAULT_CONFIG.localRunnerUrl),
            localRunnerEnabled: Boolean(parsed.localRunnerEnabled),
            lanPeers: Array.isArray(parsed.lanPeers) ? parsed.lanPeers : [],
          };
        }
      }
    } catch {
      // Ignore storage restrictions.
    }
    return { ...DEFAULT_CONFIG };
  }

  let state = {
    config: loadStoredConfig(),
    activeApproval: null,
    activePayment402: null,
    localGuideModel: null,
    approvalsVersion: 0,
    walletVersion: 0,
    lastTransport: "wss",
  };
  const listeners = new Set();
  const activeSockets = new Set();

  function emitState() {
    for (const fn of listeners) {
      try {
        fn(state);
      } catch {
        // Isolate subscriber errors.
      }
    }
  }

  function setPluginState(patch) {
    state = { ...state, ...patch };
    emitState();
  }

  function getActiveBaseUrl(overrideBase) {
    if (overrideBase) return normalizeUrl(overrideBase, DEFAULT_CONFIG.routerUrl);
    if (state.config.localRunnerEnabled && state.config.localRunnerUrl) {
      return normalizeUrl(state.config.localRunnerUrl, DEFAULT_CONFIG.localRunnerUrl);
    }
    return normalizeUrl(state.config.routerUrl, DEFAULT_CONFIG.routerUrl);
  }

  function updateConfig(patch) {
    const next = {
      ...state.config,
      ...patch,
      routerUrl: normalizeUrl(patch.routerUrl !== undefined ? patch.routerUrl : state.config.routerUrl, DEFAULT_CONFIG.routerUrl),
      localRunnerUrl: normalizeUrl(
        patch.localRunnerUrl !== undefined ? patch.localRunnerUrl : state.config.localRunnerUrl,
        DEFAULT_CONFIG.localRunnerUrl,
      ),
    };
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
    } catch {
      // Ignore quota errors.
    }
    setPluginState({ config: next });
    return next;
  }

  function usePluginState() {
    const [snap, setSnap] = useState(state);
    useEffect(() => {
      const sub = (s) => setSnap(s);
      listeners.add(sub);
      return () => listeners.delete(sub);
    }, []);
    return snap;
  }

  // Clean up any open WebSockets when Buzz reloads or disables the plugin.
  ctx.effect(() => {
    return () => {
      for (const ws of activeSockets) {
        try {
          ws.close(1000, "plugin-unload");
        } catch {
          // Best-effort cleanup.
        }
      }
      activeSockets.clear();
    };
  });

  // ==========================================================================
  // Clipboard Helper
  // ==========================================================================

  async function copyText(text) {
    const value = String(text || "");
    if (!value) return false;
    try {
      if (ctx.host && typeof ctx.host.writeClipboardText === "function") {
        await ctx.host.writeClipboardText(value);
        return true;
      }
    } catch {
      // Fallback to navigator clipboard.
    }
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch {
      // Ignore clipboard restrictions.
    }
    return false;
  }

  // ==========================================================================
  // Hosted Gateway Wire Protocol Helpers:
  //   1. WebCrypto SHA-256 micro-PoW solver (matching hosted_gateway/web_pages.py)
  //   2. Safe 402 / payment_required normalization (nested invoice + error objects)
  //   3. L402 / preimage paid-retry credential builder
  // ==========================================================================

  const SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  function sha256HexPureJs(str) {
    const bytes = new TextEncoder().encode(str);
    const bitLen = bytes.length * 8;
    const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
    const buf = new Uint8Array(padLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(padLen - 4, bitLen >>> 0, false);

    let h0 = 0x6a09e667;
    let h1 = 0xbb67ae85;
    let h2 = 0x3c6ef372;
    let h3 = 0xa54ff53a;
    let h4 = 0x510e527f;
    let h5 = 0x9b05688c;
    let h6 = 0x1f83d9ab;
    let h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i += 1) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0;
      let b = h1;
      let c = h2;
      let d = h3;
      let e = h4;
      let f = h5;
      let g = h6;
      let hVal = h7;
      for (let i = 0; i < 64; i += 1) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (hVal + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        hVal = g;
        g = f;
        f = e;
        e = (d + t1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + hVal) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((v) => v.toString(16).padStart(8, "0")).join("");
  }

  async function sha256Hex(str) {
    if (typeof globalThis !== "undefined" && globalThis.crypto && globalThis.crypto.subtle && typeof globalThis.crypto.subtle.digest === "function") {
      const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return sha256HexPureJs(str);
  }

  function leadingZeroBitsHex(hex) {
    let bits = 0;
    for (let i = 0; i < hex.length; i += 1) {
      const v = parseInt(hex[i], 16);
      if (v === 0) {
        bits += 4;
      } else {
        bits += 4 - v.toString(2).length;
        break;
      }
    }
    return bits;
  }

  async function solvePowStamp(challenge, bits, signal, maxIters = 500000) {
    const ch = String(challenge || "").trim();
    const targetBits = Math.max(1, Math.min(24, Number(bits) || 12));
    const batchSize = 64;
    for (let base = 0; base < maxIters; base += batchSize) {
      if (signal && signal.aborted) {
        throw new Error("Request aborted");
      }
      const end = Math.min(maxIters, base + batchSize);
      const promises = [];
      for (let n = base; n < end; n += 1) {
        promises.push(sha256Hex(`${ch}:${n}`));
      }
      const hashes = await Promise.all(promises);
      for (let i = 0; i < hashes.length; i += 1) {
        if (leadingZeroBitsHex(hashes[i]) >= targetBits) {
          return {
            challenge: ch,
            nonce: String(base + i),
            digest: hashes[i],
            bits: targetBits,
          };
        }
      }
    }
    throw new Error("PoW budget exceeded");
  }

  function asDisplayText(val, fallback = "") {
    if (typeof val === "string") return val;
    if (typeof val === "number" || typeof val === "boolean") return String(val);
    if (val && typeof val === "object") {
      if (typeof val.message === "string" && val.message) return val.message;
      if (typeof val.reason === "string" && val.reason) return val.reason;
      if (typeof val.detail === "string" && val.detail) return val.detail;
      if (typeof val.code === "string" && val.code) return val.code;
    }
    return fallback;
  }

  function normalizePayment402(raw, fallbackModel = "", rawText = "") {
    const p = raw && typeof raw === "object" ? raw : {};
    const invObj = p.invoice && typeof p.invoice === "object" ? p.invoice : null;
    const doorPay =
      p.doors && typeof p.doors === "object" && p.doors.top_up_instant && typeof p.doors.top_up_instant === "object"
        ? p.doors.top_up_instant
        : null;
    const doorHf =
      p.doors && typeof p.doors === "object" && p.doors.run_locally_free && typeof p.doors.run_locally_free === "object"
        ? p.doors.run_locally_free
        : null;
    const localHfObj = p.local_hf && typeof p.local_hf === "object" ? p.local_hf : null;

    const bolt11 =
      (typeof p.bolt11 === "string" && p.bolt11) ||
      (typeof p.invoice === "string" && p.invoice) ||
      (typeof invObj?.bolt11 === "string" && invObj.bolt11) ||
      (typeof doorPay?.bolt11 === "string" && doorPay.bolt11) ||
      "";

    const address =
      (typeof p.address === "string" && p.address) ||
      (typeof p.taproot_l1_address === "string" && p.taproot_l1_address) ||
      (typeof invObj?.taproot_l1_address === "string" && invObj.taproot_l1_address) ||
      (typeof doorPay?.taproot_l1_address === "string" && doorPay.taproot_l1_address) ||
      "";

    const bip21Uri =
      (typeof p.bip21_uri === "string" && p.bip21_uri) ||
      (address ? `bitcoin:${address}` : "");

    const amountRaw = invObj?.amount_sats ?? p.amount_sats ?? p.spot_sats ?? 25;
    const amountSats = Number.isFinite(Number(amountRaw)) ? Number(amountRaw) : 25;

    const summary =
      asDisplayText(p.summary) ||
      asDisplayText(p.reason) ||
      asDisplayText(p.error) ||
      (typeof rawText === "string" && rawText && !rawText.trim().startsWith("{") ? rawText : "") ||
      "Free PoW tier reached or paid sats required to continue on hosted GPUs.";

    const hfRepo =
      (typeof p.hf_repo === "string" && p.hf_repo) ||
      (typeof localHfObj?.hf_repo === "string" && localHfObj.hf_repo) ||
      (typeof doorHf?.hf_repo === "string" && doorHf.hf_repo) ||
      "";

    const modelId =
      (typeof p.model === "string" && p.model) ||
      hfRepo ||
      (typeof fallbackModel === "string" && fallbackModel) ||
      HERO_HF_MODELS[0].id;

    const hf = resolveHfModelInfo(modelId, {
      hf_repo: hfRepo,
      huggingface_url: p.huggingface_url || localHfObj?.huggingface_url || doorHf?.huggingface_url,
      local_cmd: p.local_cmd || localHfObj?.local_cmd || doorHf?.local_cmd,
      llama_cmd: p.llama_cmd || localHfObj?.llama_cmd,
    });

    const macaroon =
      (typeof p.macaroon === "string" && p.macaroon) ||
      (typeof invObj?.macaroon === "string" && invObj.macaroon) ||
      "";

    const paymentHash =
      (typeof p.payment_hash === "string" && p.payment_hash) ||
      (typeof invObj?.payment_hash === "string" && invObj.payment_hash) ||
      (typeof doorPay?.payment_hash === "string" && doorPay.payment_hash) ||
      "";

    const l402Header =
      (typeof p.l402_header === "string" && p.l402_header) ||
      (typeof invObj?.l402_header === "string" && invObj.l402_header) ||
      (typeof doorPay?.l402_header === "string" && doorPay.l402_header) ||
      "";

    return {
      status: 402,
      summary: String(summary),
      amount_sats: amountSats,
      invoice: bolt11,
      bolt11,
      macaroon,
      payment_hash: paymentHash,
      l402_header: l402Header,
      bip21_uri: bip21Uri,
      address,
      model: modelId,
      hf_repo: hf.id,
      huggingface_url: hf.hfUrl,
      local_cmd: hf.localCmd,
      llama_cmd: hf.rawLlamaCmd,
      run_sh:
        (typeof p.run_sh === "string" && p.run_sh) ||
        (typeof localHfObj?.run_sh === "string" && localHfObj.run_sh) ||
        (typeof doorHf?.run_sh === "string" && doorHf.run_sh) ||
        INSTALL_RUN_SH_CMD,
      pow_challenge: p.pow_challenge && typeof p.pow_challenge === "object" ? p.pow_challenge : null,
    };
  }

  function buildPaidAuthFields(payloadOrToken, fallbackMacaroon = "") {
    let rawPre = "";
    let rawAuth = "";
    let rawTok = "";
    let mac = String(fallbackMacaroon || "").trim();

    if (typeof payloadOrToken === "string") {
      rawTok = payloadOrToken.trim();
    } else if (payloadOrToken && typeof payloadOrToken === "object") {
      rawPre = String(payloadOrToken.preimage || "").trim();
      rawAuth = String(payloadOrToken.authorization || "").trim();
      rawTok = String(payloadOrToken.payment_token || "").trim();
      if (!mac && typeof payloadOrToken.macaroon === "string") mac = payloadOrToken.macaroon.trim();
    }

    const lowTok = rawTok.toLowerCase();
    if (!rawAuth && (lowTok.startsWith("l402 ") || lowTok.startsWith("lsat "))) {
      rawAuth = rawTok;
    } else if (!rawAuth && rawTok.includes(":")) {
      rawAuth = `L402 ${rawTok}`;
    } else if (!rawPre && /^[0-9a-f]{64}$/i.test(rawTok)) {
      rawPre = rawTok.toLowerCase();
      if (mac) rawAuth = `L402 ${mac}:${rawPre}`;
    }

    if (!rawPre && rawAuth) {
      const parts = rawAuth.replace(/^(?:l402|lsat)\s+/i, "").split(":");
      if (parts.length >= 2 && /^[0-9a-f]{64}$/i.test(parts[1].trim())) {
        rawPre = parts[1].trim().toLowerCase();
      }
    }
    if (!rawAuth && rawPre && mac) {
      rawAuth = `L402 ${mac}:${rawPre}`;
    }

    const paymentToken = rawTok || rawAuth || rawPre;
    const httpHeaders = {};
    if (rawPre) httpHeaders["X-Aichat-Preimage"] = rawPre;
    if (rawAuth) httpHeaders.Authorization = rawAuth;

    return {
      preimage: rawPre,
      authorization: rawAuth,
      payment_token: paymentToken,
      hasPaidAuth: Boolean(rawPre || rawAuth || paymentToken),
      httpHeaders,
    };
  }

  function isMissingPowOnlyReason(reasonText) {
    const low = String(reasonText || "").toLowerCase();
    if (!low) return false;
    if (
      low.includes("rate_limit") ||
      low.includes("replayed") ||
      low.includes("insufficient_pow") ||
      low.includes("invoice_") ||
      low.includes("preimage") ||
      low.includes("macaroon") ||
      low.includes("unknown_payment_hash") ||
      low.includes("underpaid")
    ) {
      return false;
    }
    return (
      low.includes("x-qwencoin-work") ||
      low.includes("missing_pow") ||
      low.includes("micro-pow") ||
      low.includes("payment_or_pow_required")
    );
  }

  async function fetchHostedPowStamp(baseUrl, signal) {
    try {
      const res = await apiRequest("GET", "/v1/pow-challenge", null, null, {
        baseUrl,
        timeoutMs: 2500,
        signal,
      });
      if (res.status === 200 && res.data && typeof res.data.challenge === "string" && typeof res.data.bits === "number") {
        return await solvePowStamp(res.data.challenge, res.data.bits, signal);
      }
    } catch (err) {
      if (signal && signal.aborted) throw err;
    }
    return null;
  }

  // ==========================================================================
  // 3-Mode Transport Adapter:
  //   1. Native wss://aichat.fyi/v1/stream WebSocket streaming (Buzz CSP safe, 0 processes)
  //   2. Sanctioned HTTPS ctx.host.request fallback (https://aichat.fyi)
  //   3. Opt-in Local Runner (http://127.0.0.1:8089 via fetch SSE or ws://)
  // ==========================================================================

  function shouldUseHostRequest(fullUrl) {
    if (!ctx.host || typeof ctx.host.request !== "function") return false;
    return fullUrl.startsWith("https://aichat.fyi");
  }

  async function apiRequest(method, path, body, extraHeaders, opts = {}) {
    const base = getActiveBaseUrl(opts.baseUrl);
    const fullUrl = path.startsWith("http://") || path.startsWith("https://") ? path : `${base}${path}`;
    const headers = {
      Accept: "application/json",
      ...(body !== undefined && body !== null ? { "Content-Type": "application/json" } : {}),
      ...(extraHeaders || {}),
    };
    const bodyStr = body !== undefined && body !== null ? JSON.stringify(body) : undefined;

    if (shouldUseHostRequest(fullUrl)) {
      const resp = await ctx.host.request({
        url: fullUrl,
        method,
        headers,
        body: bodyStr,
        timeoutMs: opts.timeoutMs || 60000,
      });
      const lowerHeaders = {};
      if (resp && resp.headers && typeof resp.headers === "object") {
        for (const [k, v] of Object.entries(resp.headers)) {
          lowerHeaders[k.toLowerCase()] = String(v);
        }
      }
      const data = safeJsonParse(resp?.body, { raw: resp?.body || "" });
      return { status: resp?.status || 200, headers: lowerHeaders, data, raw: resp?.body || "" };
    }

    const resp = await fetch(fullUrl, {
      method,
      headers,
      body: bodyStr,
      signal: opts.signal,
    });
    const lowerHeaders = {};
    resp.headers.forEach((v, k) => {
      lowerHeaders[k.toLowerCase()] = v;
    });
    const raw = await resp.text();
    const data = safeJsonParse(raw, { raw });
    return { status: resp.status, headers: lowerHeaders, data, raw };
  }

  function extractRouteMetaFromHeaders(headers) {
    if (!headers) return null;
    const route = headers["x-aichat-route"];
    const model = headers["x-aichat-model"];
    const rail = headers["x-aichat-rail"];
    const costRaw = headers["x-aichat-cost-sats"];
    const reason = headers["x-aichat-reason"];
    const receiptId = headers["x-aichat-receipt-id"];
    const hfRepo = headers["x-qwencoin-hf-repo"] || "";
    const localCmd = headers["x-qwencoin-run-local"] || "";
    if (!route && !model && !rail && costRaw === undefined && !hfRepo) return null;
    return {
      route: route || (state.config.localRunnerEnabled ? "local_gpu" : "hosted_gateway"),
      model: model || "",
      rail: rail || (state.config.localRunnerEnabled ? "local_free" : "x402-qwork"),
      cost_sats: Number(costRaw || 0),
      reason: reason || "",
      receipt_id: receiptId || "",
      ...(hfRepo ? { hf_repo: hfRepo } : {}),
      ...(localCmd ? { local_cmd: localCmd } : {}),
    };
  }

  function streamViaWebSocket(baseUrl, payload, callbacks) {
    const { onMeta, onDelta, onToolCalls, onApprovalRequired, onPaymentRequired, onDone, signal } = callbacks;
    const wsUrl = toWebSocketStreamUrl(baseUrl);
    if (typeof WebSocket !== "function") {
      return Promise.reject(new Error("WebSocket unavailable"));
    }

    const paidAuth = buildPaidAuthFields(payload);
    const routingMode = payload.routing_mode || state.config.routingMode || "auto";

    return new Promise((resolve, reject) => {
      let ws;
      let opened = false;
      let receivedAny = false;
      let settled = false;
      let retriedPow = false;
      let accumContent = "";
      let accumTools = [];
      let latestMeta = null;
      const startedAt = Date.now();

      const cleanup = () => {
        if (ws) activeSockets.delete(ws);
        if (signal && onAbort) signal.removeEventListener("abort", onAbort);
      };

      const finish = (err, out) => {
        if (settled) return;
        settled = true;
        cleanup();
        try {
          if (ws && ws.readyState === WebSocket.OPEN) ws.close(1000, "done");
        } catch {
          // Ignore close error.
        }
        if (err) reject(err);
        else resolve(out);
      };

      const sendChatFrame = (powObj) => {
        if (!ws || ws.readyState !== WebSocket.OPEN || settled) return;
        ws.send(
          JSON.stringify({
            type: "chat",
            model: payload.model || "aichat-auto",
            routing_mode: routingMode,
            ...(payload.max_tokens ? { max_tokens: payload.max_tokens } : {}),
            ...(payload.max_sats !== undefined && payload.max_sats !== null ? { max_sats: payload.max_sats } : {}),
            ...(payload.approval_id ? { approval_id: payload.approval_id } : {}),
            ...(paidAuth.preimage ? { preimage: paidAuth.preimage } : {}),
            ...(paidAuth.authorization ? { authorization: paidAuth.authorization } : {}),
            ...(paidAuth.payment_token ? { payment_token: paidAuth.payment_token } : {}),
            ...(powObj ? { pow: powObj } : {}),
            messages: payload.messages || [],
            stream: true,
          }),
        );
      };

      const onAbort = () => {
        if (settled) return;
        const sock = ws;
        ws = null;
        try {
          if (sock && sock.readyState === WebSocket.OPEN) {
            sock.send(JSON.stringify({ type: "cancel" }));
            setTimeout(() => {
              try {
                if (sock.readyState === WebSocket.OPEN) sock.close(1000, "aborted");
              } catch {
                // Ignore delayed close error.
              } finally {
                activeSockets.delete(sock);
              }
            }, 120);
          } else if (sock) {
            activeSockets.delete(sock);
          }
        } catch {
          // Ignore abort error.
        }
        finish(null, { cancelled: true, content: accumContent, toolCalls: accumTools, meta: latestMeta });
      };

      if (signal) {
        if (signal.aborted) return finish(null, { cancelled: true, content: "", toolCalls: [], meta: null });
        signal.addEventListener("abort", onAbort, { once: true });
      }

      const connectTimer = setTimeout(() => {
        if (!opened && !settled) {
          try {
            ws?.close();
          } catch {
            // Ignore timeout close error.
          }
          finish(new Error("WebSocket connect timeout"));
        }
      }, 4500);

      try {
        ws = new WebSocket(wsUrl);
        activeSockets.add(ws);
      } catch (e) {
        clearTimeout(connectTimer);
        return finish(e instanceof Error ? e : new Error(String(e)));
      }

      ws.onopen = () => {
        opened = true;
        clearTimeout(connectTimer);
        setPluginState({ lastTransport: "wss" });
        sendChatFrame(payload.pow || null);
      };

      ws.onmessage = (ev) => {
        const msg = safeJsonParse(typeof ev.data === "string" ? ev.data : "");
        if (!msg || typeof msg !== "object") return;
        receivedAny = true;

        if (msg.type === "pow_challenge") {
          if (typeof msg.challenge === "string" && typeof msg.bits === "number") {
            solvePowStamp(msg.challenge, msg.bits, signal)
              .then((solved) => sendChatFrame(solved))
              .catch((err) => {
                if (signal && signal.aborted) {
                  finish(null, { cancelled: true, content: accumContent, toolCalls: accumTools, meta: latestMeta });
                } else {
                  finish(err instanceof Error ? err : new Error(String(err)));
                }
              });
          }
          return;
        }

        if (msg.type === "meta" || msg.type === "route") {
          latestMeta = {
            ...(latestMeta || {}),
            route: msg.route || msg.tier || "hosted_wss",
            model: msg.model || payload.model || "staccs/Qwen3.5-9B-Ablit-Qwencoin-GGUF",
            rail: msg.rail || "wss_stream",
            cost_sats: Number(msg.cost_sats ?? 0),
            reason: asDisplayText(msg.reason) || "Streamed via wss://aichat.fyi/v1/stream",
            receipt_id: msg.receipt_id || "",
            ...(msg.worker_id ? { worker_id: msg.worker_id } : {}),
            ...(msg.hf_repo ? { hf_repo: msg.hf_repo } : {}),
            ...(msg.huggingface_url ? { huggingface_url: msg.huggingface_url } : {}),
            ...(msg.local_cmd ? { local_cmd: msg.local_cmd } : {}),
            ...(msg.llama_cmd ? { llama_cmd: msg.llama_cmd } : {}),
          };
          if (onMeta) onMeta(latestMeta);
          return;
        }

        if (msg.type === "delta") {
          if (typeof msg.content === "string" && msg.content.length > 0) {
            accumContent += msg.content;
            if (onDelta) onDelta(msg.content, accumContent);
          }
          if (Array.isArray(msg.tool_calls) && msg.tool_calls.length > 0) {
            accumTools = msg.tool_calls;
            if (onToolCalls) onToolCalls(accumTools);
          }
          return;
        }

        if (msg.type === "cancelled") {
          finish(null, { cancelled: true, content: accumContent, toolCalls: accumTools, meta: latestMeta });
          return;
        }

        if (msg.type === "payment_required" || msg.status === 402) {
          const p402 = normalizePayment402(msg, payload.model);
          const canAutoPow =
            !retriedPow &&
            !payload.pow &&
            !paidAuth.hasPaidAuth &&
            !payload.skipPow &&
            !state.config.localRunnerEnabled &&
            routingMode !== "btc_best" &&
            p402.pow_challenge &&
            typeof p402.pow_challenge.challenge === "string" &&
            typeof p402.pow_challenge.bits === "number" &&
            isMissingPowOnlyReason(p402.summary);

          if (canAutoPow) {
            retriedPow = true;
            solvePowStamp(p402.pow_challenge.challenge, p402.pow_challenge.bits, signal)
              .then((solved) => sendChatFrame(solved))
              .catch((err) => {
                if (signal && signal.aborted) {
                  finish(null, { cancelled: true, content: accumContent, toolCalls: accumTools, meta: latestMeta });
                } else {
                  if (onPaymentRequired) onPaymentRequired(p402);
                  finish(null, { paymentRequired: p402 });
                }
              });
            return;
          }

          if (onPaymentRequired) onPaymentRequired(p402);
          finish(null, { paymentRequired: p402 });
          return;
        }

        if (msg.type === "approval_required" || msg.status === "approval_required") {
          if (onApprovalRequired) onApprovalRequired(msg);
          finish(null, { approvalRequired: msg });
          return;
        }

        if (msg.type === "done") {
          if (typeof msg.content === "string" && !accumContent) {
            accumContent = msg.content;
            if (onDelta) onDelta(msg.content, accumContent);
          }
          const elapsedMs = Math.max(1, Date.now() - startedAt);
          const rcpt = msg.receipt && typeof msg.receipt === "object" ? msg.receipt : msg.meta && typeof msg.meta === "object" ? msg.meta : {};
          const resolvedHf = resolveHfModelInfo(rcpt.model || msg.model || latestMeta?.model, {
            hf_repo: msg.hf_repo || rcpt.hf_repo || latestMeta?.hf_repo,
            huggingface_url: msg.huggingface_url || latestMeta?.huggingface_url,
            local_cmd: msg.local_cmd || rcpt.local_cmd || latestMeta?.local_cmd,
            llama_cmd: msg.llama_cmd || latestMeta?.llama_cmd,
          });
          latestMeta = {
            ...(latestMeta || {}),
            ...rcpt,
            route: rcpt.route || latestMeta?.route || "hosted_wss",
            model: rcpt.model || msg.model || latestMeta?.model || resolvedHf.id,
            rail: rcpt.rail || latestMeta?.rail || "wss_stream",
            cost_sats: Number(rcpt.cost_sats ?? latestMeta?.cost_sats ?? 0),
            receipt_id: rcpt.receipt_id || latestMeta?.receipt_id || "",
            hf_repo: resolvedHf.id,
            huggingface_url: resolvedHf.hfUrl,
            local_cmd: resolvedHf.localCmd,
            llama_cmd: resolvedHf.rawLlamaCmd,
            elapsed_ms: elapsedMs,
          };
          if (onMeta) onMeta(latestMeta);
          const out = { content: accumContent, toolCalls: accumTools, meta: latestMeta };
          if (onDone) onDone(out);
          finish(null, out);
          return;
        }

        if (msg.type === "error") {
          finish(new Error(asDisplayText(msg.error) || asDisplayText(msg.message) || "WebSocket stream error"));
        }
      };

      ws.onerror = () => {
        clearTimeout(connectTimer);
        finish(new Error(receivedAny ? "WebSocket interrupted" : "WebSocket unavailable"));
      };

      ws.onclose = () => {
        clearTimeout(connectTimer);
        if (!settled) {
          if (accumContent) {
            const out = { content: accumContent, toolCalls: accumTools, meta: latestMeta };
            if (onDone) onDone(out);
            finish(null, out);
          } else {
            finish(new Error("WebSocket closed before response"));
          }
        }
      };
    });
  }

  async function streamChatCompletion(payload, callbacks = {}) {
    const { onMeta, onDelta, onToolCalls, onApprovalRequired, onPaymentRequired, onDone, onError, signal } = callbacks;
    const base = getActiveBaseUrl();
    const routingMode = payload.routing_mode || state.config.routingMode || "auto";
    const paidAuth = buildPaidAuthFields(payload);

    // Pre-solve hosted gateway micro-PoW stamp in hosted auto/free mode so 1st free turn streams for 0 sats without hitting 402.
    let effectivePayload = payload;
    if (
      !payload.pow &&
      !paidAuth.hasPaidAuth &&
      !state.config.localRunnerEnabled &&
      routingMode !== "btc_best" &&
      !payload.skipPow
    ) {
      const solvedPow = await fetchHostedPowStamp(base, signal);
      if (solvedPow) {
        effectivePayload = { ...payload, pow: solvedPow };
      }
    }

    // Mode 1: Prefer native wss:// (or ws:// in UAT/local) token streaming first!
    const tryWs = typeof WebSocket === "function" && effectivePayload.transport !== "http";
    if (tryWs) {
      let sawFirstToken = false;
      try {
        return await streamViaWebSocket(base, effectivePayload, {
          ...callbacks,
          onDelta: (d, full) => {
            sawFirstToken = true;
            if (onDelta) onDelta(d, full);
          },
        });
      } catch (wsErr) {
        if (signal && signal.aborted) {
          return { cancelled: true, content: "", toolCalls: [], meta: null };
        }
        // Transparently fall back to Mode 2 (HTTPS ctx.host.request) or Mode 3 (local fetch SSE) if WS failed before tokens.
        if (sawFirstToken) {
          if (onError) onError(wsErr instanceof Error ? wsErr : new Error(String(wsErr)));
          throw wsErr;
        }
      }
    }

    const fullUrl = `${base}/v1/chat/completions`;
    const headers = {
      "Content-Type": "application/json",
      Accept: "text/event-stream, application/json",
      "X-Aichat-Mode": routingMode,
      ...(effectivePayload.max_sats !== undefined && effectivePayload.max_sats !== null
        ? { "X-Aichat-Max-Sats": String(effectivePayload.max_sats) }
        : {}),
      ...(effectivePayload.approval_id ? { "X-Aichat-Approval-Id": String(effectivePayload.approval_id) } : {}),
      ...(effectivePayload.pow && effectivePayload.pow.challenge && effectivePayload.pow.nonce !== undefined
        ? { "X-Qwencoin-Work": `${effectivePayload.pow.challenge}:${effectivePayload.pow.nonce}` }
        : {}),
      ...paidAuth.httpHeaders,
    };
    const startedAt = Date.now();
    const useHostReq = shouldUseHostRequest(fullUrl);
    const reqBodyObj = {
      ...effectivePayload,
      ...(paidAuth.preimage ? { preimage: paidAuth.preimage } : {}),
      ...(paidAuth.authorization ? { authorization: paidAuth.authorization } : {}),
      ...(paidAuth.payment_token ? { payment_token: paidAuth.payment_token } : {}),
      stream: !useHostReq,
    };
    const bodyStr = JSON.stringify(reqBodyObj);

    let lineBuf = "";
    let accumContent = "";
    let accumTools = [];
    let latestMeta = null;
    let sawApproval = false;
    let sawPayment = false;
    let completionTokens = 0;

    const enrichMeta = (m) => {
      if (!m) return null;
      const elapsedMs = Math.max(1, Date.now() - startedAt);
      const tps = completionTokens > 2 ? Math.round((completionTokens / (elapsedMs / 1000)) * 10) / 10 : null;
      const hf = resolveHfModelInfo(m.model || effectivePayload.model, m);
      return {
        ...m,
        hf_repo: m.hf_repo || hf.id,
        huggingface_url: m.huggingface_url || hf.hfUrl,
        local_cmd: m.local_cmd || hf.localCmd,
        elapsed_ms: elapsedMs,
        ...(tps ? { tok_per_sec: tps } : {}),
      };
    };

    const normalize402 = (parsed, rawText) => normalizePayment402(parsed, effectivePayload.model, rawText);

    const processSseLine = (rawLine) => {
      const line = rawLine.replace(/\r$/, "");
      if (!line) return;
      if (line.startsWith(": aichat-route ")) {
        const meta = safeJsonParse(line.slice(": aichat-route ".length));
        if (meta) {
          latestMeta = { ...(latestMeta || {}), ...meta };
          if (onMeta) onMeta(latestMeta);
        }
        return;
      }
      if (line.startsWith(":") || !line.startsWith("data:")) return;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === "[DONE]") return;
      const chunk = safeJsonParse(dataStr);
      if (!chunk) return;
      if (chunk.status === "approval_required") {
        sawApproval = true;
        if (onApprovalRequired) onApprovalRequired(chunk);
        return;
      }
      if (chunk.status === 402 || chunk.type === "payment_required") {
        sawPayment = true;
        if (onPaymentRequired) onPaymentRequired(normalize402(chunk, ""));
        return;
      }
      if (chunk.usage && typeof chunk.usage.completion_tokens === "number") {
        completionTokens = chunk.usage.completion_tokens;
      }
      const choice = chunk.choices && chunk.choices[0];
      const delta = choice && choice.delta;
      if (delta && typeof delta.content === "string" && delta.content.length > 0) {
        accumContent += delta.content;
        if (onDelta) onDelta(delta.content, accumContent);
      }
      if (delta && Array.isArray(delta.tool_calls) && delta.tool_calls.length > 0) {
        for (const tc of delta.tool_calls) {
          const idx = typeof tc.index === "number" ? tc.index : accumTools.length;
          if (!accumTools[idx]) accumTools[idx] = { id: tc.id || `tc_${idx}`, name: "", arguments: "" };
          if (tc.id) accumTools[idx].id = tc.id;
          if (tc.function && tc.function.name) accumTools[idx].name += tc.function.name;
          if (tc.function && tc.function.arguments) accumTools[idx].arguments += tc.function.arguments;
        }
        if (onToolCalls) onToolCalls(accumTools.slice());
      }
    };

    const feedChunk = (text) => {
      lineBuf += text;
      let nl;
      while ((nl = lineBuf.indexOf("\n")) !== -1) {
        const line = lineBuf.slice(0, nl);
        lineBuf = lineBuf.slice(nl + 1);
        processSseLine(line);
      }
    };

    const handleNonStreamJson = (status, hdrs, rawText) => {
      const hdrMeta = extractRouteMetaFromHeaders(hdrs);
      if (hdrMeta) {
        latestMeta = { ...(latestMeta || {}), ...hdrMeta };
        if (onMeta) onMeta(latestMeta);
      }
      const parsed = safeJsonParse(rawText);
      if (status === 402 || (parsed && (parsed.status === 402 || parsed.type === "payment_required"))) {
        sawPayment = true;
        const p402 = normalize402(parsed, rawText);
        if (onPaymentRequired) onPaymentRequired(p402);
        return { paymentRequired: p402 };
      }
      if (status === 202 || (parsed && parsed.status === "approval_required")) {
        sawApproval = true;
        if (onApprovalRequired) onApprovalRequired(parsed || { status: "approval_required", summary: rawText });
        return { approvalRequired: parsed };
      }
      if (status >= 400) {
        const msg = (parsed && (parsed.error?.message || parsed.error || parsed.detail)) || `HTTP ${status}`;
        throw new Error(String(msg));
      }
      if (parsed && parsed.usage && typeof parsed.usage.completion_tokens === "number") {
        completionTokens = parsed.usage.completion_tokens;
      }
      if (parsed && parsed.choices && parsed.choices[0]) {
        const msg = parsed.choices[0].message || {};
        if (typeof msg.content === "string") {
          accumContent = msg.content;
          if (onDelta) onDelta(msg.content, accumContent);
        }
        if (Array.isArray(msg.tool_calls)) {
          accumTools = msg.tool_calls.map((tc, i) => ({
            id: tc.id || `tc_${i}`,
            name: tc.function?.name || "",
            arguments: tc.function?.arguments || "",
          }));
          if (onToolCalls) onToolCalls(accumTools);
        }
      }
      if (parsed && parsed.qwencoin && typeof parsed.qwencoin === "object") {
        const qw = parsed.qwencoin;
        const qwRcpt = qw.receipt && typeof qw.receipt === "object" ? qw.receipt : {};
        latestMeta = {
          ...(latestMeta || {}),
          ...qwRcpt,
          ...(qw.hf_repo ? { hf_repo: qw.hf_repo } : {}),
          ...(qw.huggingface_url ? { huggingface_url: qw.huggingface_url } : {}),
          ...(qw.local_cmd ? { local_cmd: qw.local_cmd } : {}),
        };
      }
      const finalMeta = enrichMeta(latestMeta || { route: useHostReq ? "hosted_https" : "local_gpu", model: effectivePayload.model || HERO_HF_MODELS[0].id, rail: useHostReq ? "hosted_https" : "local_free", cost_sats: 0 });
      if (finalMeta && onMeta) onMeta(finalMeta);
      return { content: accumContent, toolCalls: accumTools, meta: finalMeta };
    };

    try {
      // Mode 2: Sanctioned HTTPS ctx.host.request fallback (https://aichat.fyi)
      if (useHostReq) {
        setPluginState({ lastTransport: "https" });
        const resp = await ctx.host.request({ url: fullUrl, method: "POST", headers, body: bodyStr, timeoutMs: 120000 });
        const lowerHeaders = {};
        if (resp && resp.headers) {
          for (const [k, v] of Object.entries(resp.headers)) lowerHeaders[k.toLowerCase()] = String(v);
        }
        const ct = lowerHeaders["content-type"] || "";
        if (resp.status === 202 || resp.status === 402 || !ct.includes("text/event-stream")) {
          const out = handleNonStreamJson(resp.status, lowerHeaders, resp.body || "");
          if (onDone && !out.approvalRequired && !out.paymentRequired) onDone(out);
          return out;
        }
        const hdrMeta = extractRouteMetaFromHeaders(lowerHeaders);
        if (hdrMeta) {
          latestMeta = hdrMeta;
          if (onMeta) onMeta(latestMeta);
        }
        feedChunk((resp.body || "") + "\n");
        const finalMeta = enrichMeta(latestMeta);
        if (finalMeta && onMeta) onMeta(finalMeta);
        const out = { content: accumContent, toolCalls: accumTools, meta: finalMeta, approvalRequired: sawApproval, paymentRequired: sawPayment };
        if (onDone && !sawApproval && !sawPayment) onDone(out);
        return out;
      }

      // Mode 3: Opt-in local runner or browser harness direct fetch + ReadableStream SSE
      setPluginState({ lastTransport: "local-http" });
      const resp = await fetch(fullUrl, { method: "POST", headers, body: bodyStr, signal });
      const lowerHeaders = {};
      resp.headers.forEach((v, k) => {
        lowerHeaders[k.toLowerCase()] = v;
      });
      const ct = lowerHeaders["content-type"] || "";
      if (resp.status === 202 || resp.status === 402 || !ct.includes("text/event-stream")) {
        const raw = await resp.text();
        const out = handleNonStreamJson(resp.status, lowerHeaders, raw);
        if (onDone && !out.approvalRequired && !out.paymentRequired) onDone(out);
        return out;
      }
      const hdrMeta = extractRouteMetaFromHeaders(lowerHeaders);
      if (hdrMeta) {
        latestMeta = hdrMeta;
        if (onMeta) onMeta(latestMeta);
      }
      if (resp.body && typeof resp.body.getReader === "function") {
        const reader = resp.body.getReader();
        const decoder = new TextDecoder("utf-8");
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          feedChunk(decoder.decode(value, { stream: true }));
        }
        feedChunk(decoder.decode());
      } else {
        feedChunk((await resp.text()) + "\n");
      }
      if (lineBuf.trim()) processSseLine(lineBuf);
      const finalMeta = enrichMeta(latestMeta);
      if (finalMeta && onMeta) onMeta(finalMeta);
      const out = { content: accumContent, toolCalls: accumTools, meta: finalMeta, approvalRequired: sawApproval, paymentRequired: sawPayment };
      if (onDone && !sawApproval && !sawPayment) onDone(out);
      return out;
    } catch (err) {
      if (onError) onError(err instanceof Error ? err : new Error(String(err)));
      throw err;
    }
  }

  // ==========================================================================
  // Quiet Native UI Atoms (Restrained Buzz Hairline Aesthetic)
  // ==========================================================================

  function GhostBtn({ onClick, children, title, ariaLabel, active, disabled, testId, style }) {
    const [hovered, setHovered] = useState(false);
    return h(
      "button",
      {
        "data-testid": testId,
        type: "button",
        title,
        "aria-label": ariaLabel,
        disabled,
        onClick,
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        style: {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          height: 30,
          padding: "0 10px",
          borderRadius: T.rControl,
          border: `1px solid ${active ? T.borderStrong : "transparent"}`,
          background: active ? T.selected : hovered && !disabled ? T.hover : "transparent",
          color: active ? T.text : T.subtle,
          fontSize: 12.5,
          fontWeight: 500,
          fontFamily: T.sans,
          cursor: disabled ? "default" : "pointer",
          opacity: disabled ? 0.5 : 1,
          transition: "background 120ms ease, color 120ms ease",
          whiteSpace: "nowrap",
          ...(style || {}),
        },
      },
      children,
    );
  }

  function SubtleBtn({ onClick, children, primary, danger, disabled, testId, style }) {
    const [hovered, setHovered] = useState(false);
    const bg = primary
      ? T.inverseBg
      : danger
        ? hovered ? "rgba(229,72,77,0.16)" : T.dangerBg
        : hovered && !disabled ? T.hover : T.control;
    const fg = primary ? T.inverseFg : danger ? T.danger : T.text;
    const border = primary ? "transparent" : danger ? T.dangerBorder : T.border;
    return h(
      "button",
      {
        "data-testid": testId,
        type: "button",
        disabled,
        onClick,
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        style: {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          padding: "6px 12px",
          borderRadius: T.rControl,
          border: `1px solid ${border}`,
          background: bg,
          color: fg,
          fontSize: 12.5,
          fontWeight: primary ? 600 : 500,
          fontFamily: T.sans,
          cursor: disabled ? "default" : "pointer",
          opacity: disabled ? 0.5 : 1,
          transition: "background 120ms ease, opacity 120ms ease",
          whiteSpace: "nowrap",
          ...(style || {}),
        },
      },
      children,
    );
  }

  function CopyButton({ text, label = "Copy", compact = false, testId }) {
    const [copied, setCopied] = useState(false);
    const onCopy = async () => {
      const ok = await copyText(text);
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
    };
    return h(
      SubtleBtn,
      {
        testId,
        onClick: onCopy,
        style: {
          padding: compact ? "3px 8px" : "5px 10px",
          fontSize: 11.5,
          color: copied ? T.online : T.subtle,
        },
      },
      copied ? "Copied" : label,
    );
  }

  function Tag({ text, tone = "neutral" }) {
    const map = {
      neutral: { bg: T.control, border: T.border, fg: T.subtle },
      warning: { bg: T.warningBg, border: T.warningBorder, fg: T.warning },
      danger: { bg: T.dangerBg, border: T.dangerBorder, fg: T.danger },
      online: { bg: "var(--success-surface, rgba(48, 164, 108, 0.12))", border: "rgba(48, 164, 108, 0.28)", fg: T.online },
    };
    const c = map[tone] || map.neutral;
    return h(
      "span",
      {
        style: {
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          padding: "2px 8px",
          borderRadius: T.rPill,
          fontSize: 11,
          fontWeight: 500,
          background: c.bg,
          border: `1px solid ${c.border}`,
          color: c.fg,
          whiteSpace: "nowrap",
          ...T.num,
        },
      },
      text,
    );
  }

  function QrCodeSvg({ value, size = 160 }) {
    const qr = useMemo(() => qrBuildMatrix(value), [value]);
    if (!qr) {
      return h(
        "div",
        {
          style: {
            width: size,
            height: size,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: `1px solid ${T.border}`,
            borderRadius: 12,
            fontSize: 11.5,
            color: T.meta,
            padding: 12,
            textAlign: "center",
          },
        },
        "Copy invoice string below",
      );
    }
    const quiet = 4;
    const viewSize = qr.size + quiet * 2;
    const rects = [];
    for (let r = 0; r < qr.size; r += 1) {
      for (let c = 0; c < qr.size; c += 1) {
        if (qr.grid[r][c]) {
          rects.push(h("rect", { key: `${r}_${c}`, x: c + quiet, y: r + quiet, width: 1, height: 1, fill: "#111111" }));
        }
      }
    }
    return h(
      "svg",
      {
        "data-testid": "btc-qr-svg",
        role: "img",
        "aria-label": `QR code for ${value}`,
        width: size,
        height: size,
        viewBox: `0 0 ${viewSize} ${viewSize}`,
        shapeRendering: "crispEdges",
        style: {
          background: "#ffffff",
          borderRadius: 12,
          border: `1px solid ${T.border}`,
          display: "block",
          flexShrink: 0,
        },
      },
      h("rect", { x: 0, y: 0, width: viewSize, height: viewSize, fill: "#ffffff" }),
      ...rects,
    );
  }

  // ==========================================================================
  // Run Locally ($0 on Hugging Face) Modal & Reusable Graduation Strip
  // ==========================================================================

  function LocalHfGraduationModal({ modelHint, onClose, onEnableLocal }) {
    const [selectedTier, setSelectedTier] = useState(() => resolveHfModelInfo(modelHint).id);

    useEffect(() => {
      if (modelHint) setSelectedTier(resolveHfModelInfo(modelHint).id);
    }, [modelHint]);

    if (!modelHint) return null;

    const current = resolveHfModelInfo(selectedTier);

    return h(
      "div",
      {
        "data-testid": "hf-local-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "Run Locally on Hugging Face",
        onClick: (e) => { if (e.target === e.currentTarget) onClose(); },
        style: {
          position: "fixed",
          inset: 0,
          background: T.scrim,
          backdropFilter: "blur(6px)",
          zIndex: 9600,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
        },
      },
      h(
        "div",
        {
          style: {
            width: "min(620px, 94vw)",
            maxHeight: "88vh",
            overflowY: "auto",
            background: T.popover,
            border: `1px solid ${T.borderStrong}`,
            borderRadius: 16,
            padding: 20,
            color: T.text,
            fontFamily: T.sans,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            boxShadow: T.shadowPanel,
          },
        },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } },
          h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 8 } },
            h(IconTerminal, { size: 16 }),
            h("strong", { style: { fontSize: 15, fontWeight: 600 } }, "Run Locally ($0 Forever via Hugging Face)"),
          ),
          h(GhostBtn, { onClick: onClose }, "Close"),
        ),
        h(
          "p",
          { style: { margin: 0, fontSize: 13, color: T.subtle, lineHeight: 1.5 } },
          "Graduate from hosted aichat.fyi inference to unlimited 0-sat local Qwencoin weights pulled directly from huggingface.co/staccs with built-in MTP, agent guards, and 252-tensor weight circuits.",
        ),
        h(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 8 } },
          ...HERO_HF_MODELS.map((m) => {
            const active = m.id === current.id;
            return h(
              "button",
              {
                key: m.id,
                type: "button",
                onClick: () => setSelectedTier(m.id),
                style: {
                  textAlign: "left",
                  background: active ? T.selected : T.inset,
                  border: `1px solid ${active ? T.borderStrong : T.border}`,
                  borderRadius: T.rPanel,
                  padding: "10px 12px",
                  cursor: "pointer",
                  color: T.text,
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                },
              },
              h("span", { style: { fontSize: 12.5, fontWeight: 600 } }, m.label),
              h("span", { style: { fontSize: 11, color: T.meta, fontFamily: T.mono } }, `${m.ram} · ${m.quant}`),
            );
          }),
        ),
        h(
          "div",
          { style: { background: T.inset, border: `1px solid ${T.border}`, borderRadius: T.rPanel, padding: 12, display: "flex", flexDirection: "column", gap: 10 } },
          h(
            "div",
            { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" } },
            h("span", { style: { fontSize: 12, fontWeight: 600 } }, "1-Command Local Runner (Recommended)"),
            h(
              "a",
              {
                href: current.hfUrl,
                target: "_blank",
                rel: "noopener noreferrer",
                style: { fontSize: 11.5, color: T.subtle, textDecoration: "underline", fontFamily: T.mono },
              },
              current.hfUrl.replace("https://", ""),
            ),
          ),
          h(
            "div",
            { style: { display: "flex", gap: 8, alignItems: "center" } },
            h("code", { style: { flex: 1, fontFamily: T.mono, fontSize: 11.5, background: T.canvas, padding: "8px 10px", borderRadius: T.rControl, border: `1px solid ${T.border}`, overflowX: "auto" } }, current.localCmd),
            h(CopyButton, { text: current.localCmd, label: "Copy" }),
          ),
          h("span", { style: { fontSize: 11.5, color: T.meta } }, "Or install + auto-size for your machine:"),
          h(
            "div",
            { style: { display: "flex", gap: 8, alignItems: "center" } },
            h("code", { style: { flex: 1, fontFamily: T.mono, fontSize: 11.5, background: T.canvas, padding: "8px 10px", borderRadius: T.rControl, border: `1px solid ${T.border}`, overflowX: "auto" } }, INSTALL_RUN_SH_CMD),
            h(CopyButton, { text: INSTALL_RUN_SH_CMD, label: "Copy" }),
          ),
        ),
        h(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" } },
          h(
            "a",
            {
              href: HF_ORG_URL,
              target: "_blank",
              rel: "noopener noreferrer",
              style: { fontSize: 12, color: T.subtle, textDecoration: "underline" },
            },
            "Browse all models on huggingface.co/staccs",
          ),
          h(
            SubtleBtn,
            {
              primary: true,
              onClick: () => {
                if (onEnableLocal) onEnableLocal();
                onClose();
              },
            },
            "Connect to Local qwencoin run (:8089)",
          ),
        ),
      ),
    );
  }

  // ==========================================================================
  // Dual-Door HTTP 402 Payment-Required / HF Graduation Modal
  // ==========================================================================

  function PaymentRequiredModal({ payment, onClose, onRetryPaid, onEnableLocal }) {
    const [paymentToken, setPaymentToken] = useState("");
    const norm = useMemo(() => (payment ? normalizePayment402(payment, payment?.model) : null), [payment]);
    useEffect(() => {
      setPaymentToken("");
    }, [payment]);
    if (!norm) return null;

    const hf = resolveHfModelInfo(norm.model, norm);
    const qrPayload = norm.invoice || norm.bip21_uri || (norm.address ? `bitcoin:${norm.address}` : "https://aichat.fyi/infer");

    return h(
      "div",
      {
        "data-testid": "payment-required-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "Payment Required or Run Locally",
        onClick: (e) => { if (e.target === e.currentTarget) onClose(); },
        style: {
          position: "fixed",
          inset: 0,
          background: T.scrim,
          backdropFilter: "blur(6px)",
          zIndex: 9900,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
        },
      },
      h(
        "div",
        {
          style: {
            width: "min(760px, 95vw)",
            maxHeight: "88vh",
            overflowY: "auto",
            background: T.popover,
            border: `1px solid ${T.borderStrong}`,
            borderRadius: 16,
            padding: 20,
            color: T.text,
            fontFamily: T.sans,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            boxShadow: T.shadowPanel,
          },
        },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } },
          h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 8 } },
            h(IconZap, { size: 16 }),
            h("strong", { style: { fontSize: 15, fontWeight: 600 } }, "Continue Hosted or Run Locally for $0"),
            h(Tag, { text: "HTTP 402", tone: "warning" }),
          ),
          h(GhostBtn, { onClick: onClose }, "Close"),
        ),
        h("p", { style: { margin: 0, fontSize: 13, color: T.subtle, lineHeight: 1.5 } }, norm.summary || "Choose either instant sats payment to keep running on hosted GPUs, or run this exact Qwencoin model locally forever at 0 sats."),

        // Dual-Door Grid
        h(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 12 } },
          // Door 1: Instant Lightning / BTC Sats
          h(
            "section",
            {
              "data-testid": "payment-402-door-pay",
              style: {
                background: T.inset,
                border: `1px solid ${T.border}`,
                borderRadius: T.rPanel,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              },
            },
            h(
              "div",
              { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 } },
              h("strong", { style: { fontSize: 13.5 } }, "Door 1: Pay Sats (Hosted GPU)"),
              h(Tag, { text: formatSats(norm.amount_sats ?? 25), tone: "warning" }),
            ),
            h(
              "div",
              { style: { display: "flex", justifyContent: "center", padding: "4px 0" } },
              h(QrCodeSvg, { value: qrPayload, size: 152 }),
            ),
            h(
              "div",
              {
                "data-testid": "payment-402-invoice-text",
                style: {
                  fontFamily: T.mono,
                  fontSize: 11,
                  background: T.canvas,
                  border: `1px solid ${T.border}`,
                  borderRadius: T.rControl,
                  padding: "7px 9px",
                  wordBreak: "break-all",
                  maxHeight: 68,
                  overflowY: "auto",
                },
              },
              norm.invoice || norm.bip21_uri || norm.address || "Fetch live Lightning/BTC invoice from aichat.fyi",
            ),
            h(
              "div",
              { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
              h(CopyButton, { text: norm.invoice || norm.bip21_uri || norm.address || "", label: norm.invoice ? "Copy Invoice" : "Copy BTC URI", compact: true }),
            ),
            h("input", {
              "data-testid": "payment-402-token-input",
              type: "text",
              placeholder: "Optional L402 preimage (64-hex) or L402 macaroon:preimage",
              value: paymentToken,
              onChange: (e) => setPaymentToken(e.target.value),
              style: {
                background: T.canvas,
                color: T.text,
                border: `1px solid ${T.border}`,
                borderRadius: T.rControl,
                padding: "6px 9px",
                fontSize: 11.5,
                fontFamily: T.mono,
              },
            }),
            h(
              SubtleBtn,
              {
                testId: "payment-402-retry-btn",
                onClick: () => {
                  onClose();
                  if (onRetryPaid) onRetryPaid(paymentToken.trim(), norm.macaroon || "");
                },
                style: { width: "100%" },
              },
              "I Paid -> Retry Hosted Turn",
            ),
          ),

          // Door 2: Graduate to $0 Unlimited Local via Hugging Face
          h(
            "section",
            {
              "data-testid": "payment-402-door-hf",
              style: {
                background: T.inset,
                border: `1px solid ${T.borderStrong}`,
                borderRadius: T.rPanel,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              },
            },
            h(
              "div",
              { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 } },
              h("strong", { style: { fontSize: 13.5 } }, "Door 2: Run Locally ($0 on HF)"),
              h(Tag, { text: "0 sats forever", tone: "online" }),
            ),
            h(
              "div",
              { style: { fontSize: 12.5, color: T.subtle, lineHeight: 1.5 } },
              `Pull ${hf.id} directly from Hugging Face and run it locally with MTP acceleration, Buzz agent guards, and 252-tensor weight circuits.`,
            ),
            h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: 6 } },
              h("span", { style: { fontSize: 11, color: T.meta } }, `Recommended (${hf.ram}):`),
              h(
                "code",
                {
                  style: {
                    fontFamily: T.mono,
                    fontSize: 11.5,
                    background: T.canvas,
                    border: `1px solid ${T.border}`,
                    borderRadius: T.rControl,
                    padding: "8px 10px",
                    wordBreak: "break-all",
                  },
                },
                hf.localCmd,
              ),
              h(
                "div",
                { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
                h(CopyButton, { testId: "payment-402-copy-hf-cmd", text: hf.localCmd, label: "Copy uvx Command", compact: true }),
                h(CopyButton, { text: INSTALL_RUN_SH_CMD, label: "Copy run.sh", compact: true }),
              ),
            ),
            h(
              "a",
              {
                "data-testid": "payment-402-hf-link",
                href: hf.hfUrl,
                target: "_blank",
                rel: "noopener noreferrer",
                style: {
                  fontSize: 12,
                  color: T.text,
                  textDecoration: "underline",
                  fontFamily: T.mono,
                  wordBreak: "break-all",
                },
              },
              hf.hfUrl,
            ),
            h(
              SubtleBtn,
              {
                testId: "payment-402-enable-local-btn",
                primary: true,
                onClick: () => {
                  if (onEnableLocal) onEnableLocal();
                  onClose();
                },
                style: { width: "100%", marginTop: "auto" },
              },
              "Switch to Local qwencoin run ($0)",
            ),
          ),
        ),
      ),
    );
  }

  // ==========================================================================
  // Inline Interactive Conversation Cards (Quiet Native Buzz Hairline Design)
  // ==========================================================================

  function BtcQrCard({ code, expanded = false }) {
    const initial = useMemo(() => {
      const parsed = safeJsonParse(code);
      if (parsed && typeof parsed === "object") return parsed;
      const raw = String(code || "").trim();
      if (raw.toLowerCase().startsWith("bitcoin:")) {
        return { bip21_uri: raw, address: raw.slice(8).split("?")[0] };
      }
      return { address: raw, bip21_uri: raw ? `bitcoin:${raw}` : "" };
    }, [code]);

    const [deposit, setDeposit] = useState(initial);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");

    const refreshLive = async () => {
      setLoading(true);
      setErr("");
      try {
        const amountParam = deposit.amount_sats ? `?amount_sats=${encodeURIComponent(deposit.amount_sats)}` : "";
        const res = await apiRequest("GET", `/aichat/wallet/deposit-btc${amountParam}`);
        if (res.data && res.data.address) setDeposit((prev) => ({ ...prev, ...res.data }));
        else setErr("Endpoint did not return a BTC deposit address.");
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    };

    const uri = deposit.bip21_uri || (deposit.address ? `bitcoin:${deposit.address}` : "");

    return h(
      "div",
      {
        "data-testid": "card-aichat-btc-qr",
        className: "ui-card",
        style: {
          background: T.inset,
          border: `1px solid ${T.border}`,
          borderRadius: T.rPanel,
          padding: expanded ? 20 : 16,
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          alignItems: "center",
          color: T.text,
          fontFamily: T.sans,
        },
      },
      uri ? h(QrCodeSvg, { value: uri, size: expanded ? 208 : 136 }) : null,
      h(
        "div",
        { style: { flex: "1 1 220px", minWidth: 0, display: "flex", flexDirection: "column", gap: 10 } },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" } },
          h("span", { style: { fontSize: 13.5, fontWeight: 600 } }, deposit.label || "Bitcoin L1 Deposit"),
          h(Tag, { text: `${deposit.htlc_tier || "P2WSH"} · ${deposit.finality_confs || 2} confs` }),
        ),
        h(
          "div",
          {
            style: {
              fontFamily: T.mono,
              fontSize: 11.5,
              background: T.canvas,
              padding: "8px 10px",
              borderRadius: T.rControl,
              border: `1px solid ${T.border}`,
              wordBreak: "break-all",
              color: T.text,
              lineHeight: 1.45,
            },
          },
          deposit.address || "Click Refresh to fetch a live BTC deposit address",
        ),
        deposit.amount_sats
          ? h("div", { style: { fontSize: 12, color: T.subtle, ...T.num } }, `Requested: ${formatSats(deposit.amount_sats)}`)
          : null,
        err ? h("div", { style: { fontSize: 11.5, color: T.danger } }, err) : null,
        h(
          "div",
          { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
          deposit.address ? h(CopyButton, { text: deposit.address, label: "Copy Address" }) : null,
          uri ? h(CopyButton, { text: uri, label: "Copy BIP-21" }) : null,
          h(SubtleBtn, { onClick: refreshLive, disabled: loading, style: { fontSize: 11.5, padding: "5px 10px" } }, loading ? "Refreshing..." : "Refresh Live"),
        ),
      ),
    );
  }

  function RouteReceiptCard({ code }) {
    const data = useMemo(() => safeJsonParse(code, {}) || {}, [code]);
    const rc = railCaption(data.rail || data.route);
    const hf = resolveHfModelInfo(data.model, data);
    return h(
      "div",
      {
        "data-testid": "card-aichat-route-receipt",
        className: "ui-card",
        style: {
          background: T.inset,
          border: `1px solid ${T.border}`,
          borderRadius: T.rPanel,
          padding: "12px 14px",
          color: T.text,
          fontFamily: T.sans,
          display: "flex",
          flexDirection: "column",
          gap: 7,
        },
      },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 } },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" } },
          h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: rc.dot, display: "inline-block" } }),
          h("span", { style: { fontSize: 13, fontWeight: 600 } }, data.model || data.route || "aichat-auto"),
          h("span", { style: { fontSize: 12, color: T.meta } }, rc.label),
        ),
        h("span", { style: { fontSize: 12.5, fontWeight: 600, color: T.text, ...T.num } }, formatSats(data.cost_sats ?? data.estimated_cost_sats ?? 0)),
      ),
      data.reason ? h("div", { style: { fontSize: 12, color: T.subtle } }, data.reason) : null,
      h(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, fontSize: 11, color: T.meta, flexWrap: "wrap" } },
        h("span", { style: { fontFamily: T.mono } }, `${data.route || "hosted"} · ${data.receipt_id || "pending"}`),
        h(
          "div",
          { style: { display: "flex", gap: 6, alignItems: "center" } },
          h(CopyButton, { text: hf.localCmd, label: "Run Locally ($0)", compact: true }),
          data.receipt_id ? h(CopyButton, { text: data.receipt_id, label: "Copy ID", compact: true }) : null,
        ),
      ),
    );
  }

  function MarketCard({ code }) {
    const initial = useMemo(() => safeJsonParse(code, {}) || {}, [code]);
    const [market, setMarket] = useState(initial);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");

    const refresh = async () => {
      setLoading(true);
      setErr("");
      try {
        const res = await apiRequest("GET", "/aichat/wallet/status");
        if (res.data && res.data.ok) {
          setMarket({
            ...(res.data.infer_market || {}),
            vault_reserves_btc_sats: res.data.vault_reserves_btc_sats,
            x402_quote: res.data.x402_quote,
            custody_model: res.data.custody_model,
          });
        } else {
          const pub = await apiRequest("GET", "/infer/market.json");
          if (pub.data && pub.data.spot_sats !== undefined) setMarket((prev) => ({ ...prev, ...pub.data }));
        }
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    };

    const split = market.split || { worker_pct: 75, verifier_pct: 15, pol_pct: 6, miner_pct: 4 };
    const metrics = [
      ["Spot", formatSats(market.spot_sats ?? 25)],
      ["Vault Reserves", formatSats(market.vault_reserves_btc_sats ?? 0)],
      ["Asks / Idle", `${market.active_asks ?? 0} / ${market.idle_slots ?? 0}`],
      ["Settled / Slashed", `${market.settled_jobs ?? 0} / ${market.slashed_jobs ?? 0}`],
    ];

    return h(
      "div",
      {
        "data-testid": "card-aichat-market",
        className: "ui-card",
        style: {
          background: T.inset,
          border: `1px solid ${T.border}`,
          borderRadius: T.rPanel,
          padding: 14,
          color: T.text,
          fontFamily: T.sans,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        },
      },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" } },
        h("span", { style: { fontSize: 13, fontWeight: 600 } }, "aichat.fyi p4i/v2 Market"),
        h(SubtleBtn, { onClick: refresh, disabled: loading, style: { fontSize: 11.5, padding: "4px 10px" } }, loading ? "Refreshing..." : "Refresh"),
      ),
      h(
        "div",
        { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(115px, 1fr))", gap: 8 } },
        ...metrics.map(([label, val]) =>
          h(
            "div",
            {
              key: label,
              style: { background: T.canvas, border: `1px solid ${T.border}`, borderRadius: T.rControl, padding: "8px 10px" },
            },
            h("div", { style: { fontSize: 10.5, color: T.meta, marginBottom: 2 } }, label),
            h("div", { style: { fontSize: 13.5, fontWeight: 600, ...T.num } }, val),
          ),
        ),
      ),
      h(
        "div",
        { style: { fontSize: 11, color: T.meta, ...T.num } },
        `Split: ${split.worker_pct}% worker · ${split.verifier_pct}% verifier · ${split.pol_pct}% PoL · ${split.miner_pct}% miner`,
      ),
      err ? h("div", { style: { fontSize: 11.5, color: T.danger } }, err) : null,
    );
  }

  function InlineApprovalCard({ code }) {
    const initial = useMemo(() => safeJsonParse(code, {}) || {}, [code]);
    const [sandbox, setSandbox] = useState(initial.action !== "chat_paid_route");
    const [busy, setBusy] = useState(false);
    const [outcome, setOutcome] = useState(null);
    const [err, setErr] = useState("");

    const decide = async (decision) => {
      if (!initial.approval_id) {
        setErr("Missing approval_id.");
        return;
      }
      setBusy(true);
      setErr("");
      try {
        const res = await apiRequest("POST", "/aichat/approve", {
          approval_id: initial.approval_id,
          decision,
          sandbox,
        });
        setOutcome(res.data);
        setPluginState({ approvalsVersion: state.approvalsVersion + 1, walletVersion: state.walletVersion + 1 });
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    };

    return h(
      "div",
      {
        "data-testid": "card-aichat-approval",
        className: "ui-card",
        style: {
          background: T.inset,
          border: `1px solid ${T.warningBorder}`,
          borderRadius: T.rPanel,
          padding: 14,
          color: T.text,
          fontFamily: T.sans,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        },
      },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" } },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 6, color: T.warning } },
          h(IconShield, { size: 14 }),
          h("span", { style: { fontSize: 13, fontWeight: 600 } }, `Approval Required: ${initial.action || "write"}`),
        ),
        h(Tag, { text: formatSats(initial.impact?.sats_estimate ?? 0), tone: "warning" }),
      ),
      h("div", { style: { fontSize: 12.5, color: T.subtle } }, initial.summary || "Explicit user confirmation required before executing."),
      h("div", { style: { fontSize: 11, color: T.meta, fontFamily: T.mono } }, `${initial.approval_id || "-"} · ${initial.impact?.target || initial.domain || "-"}`),
      h(
        "pre",
        {
          style: {
            margin: 0,
            padding: 10,
            background: T.canvas,
            border: `1px solid ${T.border}`,
            borderRadius: T.rControl,
            fontSize: 11.5,
            fontFamily: T.mono,
            overflowX: "auto",
            color: T.text,
          },
        },
        JSON.stringify(initial.args || {}, null, 2),
      ),
      !outcome
        ? h(
            "div",
            { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" } },
            h(
              "label",
              { style: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: T.subtle, cursor: "pointer" } },
              h("input", { type: "checkbox", checked: sandbox, onChange: (e) => setSandbox(e.target.checked) }),
              "Sandbox dry-run",
            ),
            h(
              "div",
              { style: { display: "flex", gap: 8 } },
              h(SubtleBtn, { danger: true, disabled: busy, onClick: () => decide("reject") }, "Reject"),
              h(SubtleBtn, { primary: true, disabled: busy, onClick: () => decide("approve") }, busy ? "Executing..." : sandbox ? "Approve (Sandbox)" : "Approve"),
            ),
          )
        : h(
            "pre",
            {
              style: {
                margin: 0,
                padding: 10,
                background: T.canvas,
                border: `1px solid ${T.border}`,
                borderRadius: T.rControl,
                fontSize: 11.5,
                fontFamily: T.mono,
                overflowX: "auto",
              },
            },
            JSON.stringify(outcome, null, 2),
          ),
      err ? h("div", { style: { fontSize: 11.5, color: T.danger } }, err) : null,
    );
  }

  function InlinePayment402Card({ code }) {
    const norm = useMemo(() => normalizePayment402(safeJsonParse(code, {}) || {}), [code]);
    const hf = resolveHfModelInfo(norm.model, norm);
    const qrVal = norm.invoice || norm.bip21_uri || (norm.address ? `bitcoin:${norm.address}` : "https://aichat.fyi/infer");
    return h(
      "div",
      {
        "data-testid": "card-aichat-payment",
        className: "ui-card",
        style: {
          background: T.inset,
          border: `1px solid ${T.borderStrong}`,
          borderRadius: T.rPanel,
          padding: 14,
          color: T.text,
          fontFamily: T.sans,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        },
      },
      h(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" } },
        h("strong", { style: { fontSize: 13 } }, "Hosted Turn Requires Sats or Run Locally ($0 on HF)"),
        h(Tag, { text: `402 · ${formatSats(norm.amount_sats ?? 25)}`, tone: "warning" }),
      ),
      h(
        "div",
        { style: { display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" } },
        h(QrCodeSvg, { value: qrVal, size: 112 }),
        h(
          "div",
          { style: { flex: "1 1 200px", display: "flex", flexDirection: "column", gap: 6 } },
          h("div", { style: { fontSize: 12, color: T.subtle } }, norm.summary || "Pay hosted invoice or pull this exact model from Hugging Face for $0 forever."),
          h("code", { style: { fontFamily: T.mono, fontSize: 11, background: T.canvas, padding: "6px 8px", borderRadius: 6, border: `1px solid ${T.border}`, wordBreak: "break-all" } }, hf.localCmd),
          h(
            "div",
            { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
            h(CopyButton, { text: hf.localCmd, label: "Copy uvx Command", compact: true }),
            norm.invoice || norm.bip21_uri ? h(CopyButton, { text: norm.invoice || norm.bip21_uri, label: "Copy Invoice", compact: true }) : null,
            h(
              SubtleBtn,
              {
                onClick: () => setPluginState({ activePayment402: norm }),
                style: { fontSize: 11.5, padding: "3px 8px" },
              },
              "Open Dual-Door Checkout",
            ),
          ),
        ),
      ),
    );
  }

  // ==========================================================================
  // Editorial Markdown Renderer (Native ctx.conversation.ui.Markdown + Clean Fallback)
  // ==========================================================================

  function renderInlineTokens(line, keyPrefix) {
    const parts = [];
    const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    let last = 0;
    let m;
    let idx = 0;
    while ((m = re.exec(line)) !== null) {
      if (m.index > last) parts.push(line.slice(last, m.index));
      const tok = m[0];
      if (tok.startsWith("**") && tok.endsWith("**")) {
        parts.push(h("strong", { key: `${keyPrefix}_b_${idx}`, style: { fontWeight: 600, color: T.text } }, tok.slice(2, -2)));
      } else if (tok.startsWith("`") && tok.endsWith("`")) {
        parts.push(
          h(
            "code",
            {
              key: `${keyPrefix}_c_${idx}`,
              style: {
                fontFamily: T.mono,
                fontSize: "0.9em",
                background: T.control,
                padding: "1px 5px",
                borderRadius: 5,
                border: `1px solid ${T.border}`,
              },
            },
            tok.slice(1, -1),
          ),
        );
      }
      last = re.lastIndex;
      idx += 1;
    }
    if (last < line.length) parts.push(line.slice(last));
    return parts;
  }

  function FallbackMarkdown({ content }) {
    const blocks = useMemo(() => parseFallbackMarkdown(content), [content]);
    return h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 8, fontSize: 14, lineHeight: 1.62, color: T.text, wordBreak: "break-word" } },
      ...blocks.map((blk, i) => {
        if (blk.type === "code") {
          return h(
            "div",
            { key: i, style: { background: T.inset, border: `1px solid ${T.border}`, borderRadius: 10, overflow: "hidden" } },
            h(
              "div",
              { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 10px", borderBottom: `1px solid ${T.border}`, fontSize: 11, color: T.meta } },
              h("span", { style: { fontFamily: T.mono } }, blk.lang || "text"),
              h(CopyButton, { text: blk.code, label: "Copy", compact: true }),
            ),
            h("pre", { style: { margin: 0, padding: "10px 12px", overflowX: "auto", fontFamily: T.mono, fontSize: 12.5, lineHeight: 1.5, color: T.text } }, blk.code),
          );
        }
        const lines = blk.content.split("\n");
        return h(
          "div",
          { key: i, style: { display: "flex", flexDirection: "column", gap: 4 } },
          ...lines.map((ln, li) => {
            const trimmed = ln.trim();
            if (!trimmed) return h("div", { key: li, style: { height: 4 } });
            if (trimmed.startsWith("### ")) return h("h3", { key: li, style: { margin: "6px 0 2px 0", fontSize: 14.5, fontWeight: 600 } }, ...renderInlineTokens(trimmed.slice(4), `${i}_${li}`));
            if (trimmed.startsWith("## ")) return h("h2", { key: li, style: { margin: "8px 0 2px 0", fontSize: 15.5, fontWeight: 600 } }, ...renderInlineTokens(trimmed.slice(3), `${i}_${li}`));
            if (trimmed.startsWith("# ")) return h("h1", { key: li, style: { margin: "8px 0 4px 0", fontSize: 17, fontWeight: 600 } }, ...renderInlineTokens(trimmed.slice(2), `${i}_${li}`));
            if (/^[-*] /.test(trimmed)) {
              return h(
                "div",
                { key: li, style: { paddingLeft: 14, position: "relative" } },
                h("span", { style: { position: "absolute", left: 2, color: T.meta } }, "·"),
                ...renderInlineTokens(trimmed.slice(2), `${i}_${li}`),
              );
            }
            return h("div", { key: li }, ...renderInlineTokens(ln, `${i}_${li}`));
          }),
        );
      }),
    );
  }

  function MessageMarkdown({ content }) {
    const segments = useMemo(() => splitSpecialCards(content), [content]);
    return h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 10 } },
      ...segments.map((seg, idx) => {
        if (seg.type === "card") {
          if (seg.lang === "aichat-btc-qr") return h(BtcQrCard, { key: idx, code: seg.code });
          if (seg.lang === "aichat-route-receipt") return h(RouteReceiptCard, { key: idx, code: seg.code });
          if (seg.lang === "aichat-market") return h(MarketCard, { key: idx, code: seg.code });
          if (seg.lang === "aichat-approval") return h(InlineApprovalCard, { key: idx, code: seg.code });
          if (seg.lang === "aichat-payment") return h(InlinePayment402Card, { key: idx, code: seg.code });
        }
        if (!seg.content.trim()) return null;
        if (HostMarkdown) {
          return h("div", { key: idx, style: { fontSize: 14, lineHeight: 1.6 } }, h(HostMarkdown, { content: seg.content, scale: "message" }));
        }
        return h(FallbackMarkdown, { key: idx, content: seg.content });
      }),
    );
  }

  // ==========================================================================
  // Fail-Closed Write Approval Modal
  // ==========================================================================

  function ApprovalModal({ approval, onClose, onResolved, onReplayPaidTurn }) {
    const [sandbox, setSandbox] = useState(true);
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);
    const [err, setErr] = useState("");

    useEffect(() => {
      setResult(null);
      setErr("");
      setSandbox(approval?.action !== "chat_paid_route");
    }, [approval?.approval_id]);

    if (!approval) return null;

    const handleDecision = async (decision) => {
      setBusy(true);
      setErr("");
      try {
        const res = await apiRequest("POST", "/aichat/approve", {
          approval_id: approval.approval_id,
          decision,
          sandbox,
        });
        setResult(res.data);
        setPluginState({ approvalsVersion: state.approvalsVersion + 1, walletVersion: state.walletVersion + 1 });
        if (onResolved) onResolved(res.data);
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    };

    return h(
      "div",
      {
        "data-testid": "approval-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "Write Approval Required",
        onClick: (e) => { if (e.target === e.currentTarget) onClose(); },
        style: {
          position: "fixed",
          inset: 0,
          background: T.scrim,
          backdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
          zIndex: 9999,
        },
      },
      h(
        "div",
        {
          style: {
            width: "100%",
            maxWidth: 520,
            maxHeight: "86vh",
            overflowY: "auto",
            background: T.popover,
            border: `1px solid ${T.warningBorder}`,
            borderRadius: 16,
            padding: 20,
            color: T.text,
            fontFamily: T.sans,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            boxShadow: T.shadowPanel,
          },
        },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } },
          h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 8, color: T.warning } },
            h(IconShield, { size: 16 }),
            h("strong", { style: { fontSize: 15, color: T.text } }, "Approval Required"),
          ),
          h(GhostBtn, { onClick: onClose, ariaLabel: "Close approval dialog" }, "Close"),
        ),
        h("p", { style: { margin: 0, fontSize: 13, color: T.subtle, lineHeight: 1.5 } }, approval.summary || "Fail-closed write gate paused this action pending explicit approval."),
        h(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8 } },
          ...[
            ["Action", approval.action || "-", true],
            ["Target", `${approval.impact?.target || "-"} (${approval.domain || "-"})`, false],
            ["Estimated Impact", formatSats(approval.impact?.sats_estimate ?? 0), false],
          ].map(([k, v, mono]) =>
            h(
              "div",
              { key: k, style: { background: T.inset, border: `1px solid ${T.border}`, borderRadius: T.rControl, padding: "8px 10px" } },
              h("div", { style: { fontSize: 10.5, color: T.meta, marginBottom: 2 } }, k),
              h("div", { style: { fontSize: 12.5, fontWeight: 600, fontFamily: mono ? T.mono : T.sans, ...T.num } }, v),
            ),
          ),
        ),
        h("div", { style: { fontSize: 11, color: T.meta, fontFamily: T.mono } }, `ID ${approval.approval_id} · expires ${formatTime(approval.expires_at)}`),
        h(
          "pre",
          {
            style: {
              margin: 0,
              padding: 12,
              background: T.inset,
              border: `1px solid ${T.border}`,
              borderRadius: T.rControl,
              fontFamily: T.mono,
              fontSize: 11.5,
              overflowX: "auto",
            },
          },
          JSON.stringify(approval.args || {}, null, 2),
        ),
        !result
          ? h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: 12 } },
              h(
                "label",
                { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: T.subtle, cursor: "pointer" } },
                h("input", {
                  "data-testid": "approval-sandbox",
                  type: "checkbox",
                  checked: sandbox,
                  onChange: (e) => setSandbox(e.target.checked),
                }),
                "Run in Sandbox dry-run mode (deterministic receipt, no mainnet broadcast)",
              ),
              h(
                "div",
                { style: { display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" } },
                h(SubtleBtn, { testId: "approval-reject", danger: true, disabled: busy, onClick: () => handleDecision("reject") }, "Reject"),
                h(
                  SubtleBtn,
                  { testId: "approval-approve", primary: true, disabled: busy, onClick: () => handleDecision("approve") },
                  busy ? "Executing..." : sandbox ? "Approve (Sandbox)" : "Approve & Execute",
                ),
              ),
            )
          : h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: 10 } },
              h(
                "div",
                { style: { fontSize: 12.5, fontWeight: 600, color: result.status === "rejected" ? T.danger : T.online } },
                `Outcome: ${result.status}${result.sandbox ? " (sandbox)" : ""}`,
              ),
              h(
                "pre",
                {
                  style: {
                    margin: 0,
                    padding: 10,
                    background: T.inset,
                    border: `1px solid ${T.border}`,
                    borderRadius: T.rControl,
                    fontFamily: T.mono,
                    fontSize: 11.5,
                    overflowX: "auto",
                  },
                },
                JSON.stringify(result, null, 2),
              ),
              h(
                "div",
                { style: { display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" } },
                approval.action === "chat_paid_route" && (result.status === "approved" || result.status === "executed") && onReplayPaidTurn
                  ? h(
                      SubtleBtn,
                      {
                        testId: "approval-replay-turn",
                        primary: true,
                        onClick: () => {
                          const id = approval.approval_id;
                          onClose();
                          onReplayPaidTurn(id);
                        },
                      },
                      "Send Approved Turn",
                    )
                  : null,
                h(SubtleBtn, { onClick: onClose }, "Done"),
              ),
            ),
        err ? h("div", { style: { fontSize: 12, color: T.danger } }, err) : null,
      ),
    );
  }

  // ==========================================================================
  // BTC Wallet Slide-Over Sheet (Includes "Run Locally ($0 on HF)" Graduation Card)
  // ==========================================================================

  function BtcWalletDrawer({ open, currentModel, onClose, onInsertCard, onOpenLocalGuide }) {
    const pluginState = usePluginState();
    const [wallet, setWallet] = useState(null);
    const [deposit, setDeposit] = useState(null);
    const [receipts, setReceipts] = useState([]);
    const [totalSpent, setTotalSpent] = useState(0);
    const [amountSats, setAmountSats] = useState("");
    const [capInput, setCapInput] = useState(String(pluginState.config.capSats));
    const [autoCapInput, setAutoCapInput] = useState(String(pluginState.config.autoCapSats));
    const [loading, setLoading] = useState(false);
    const [statusMsg, setStatusMsg] = useState("");
    const [err, setErr] = useState("");

    const refreshAll = useCallback(async () => {
      setLoading(true);
      setErr("");
      try {
        const [wRes, rRes] = await Promise.all([
          apiRequest("GET", "/aichat/wallet/status").catch(() => ({ status: 404, data: null })),
          apiRequest("GET", "/aichat/wallet/receipts?limit=30").catch(() => ({ status: 404, data: null })),
        ]);
        if (wRes.data && wRes.data.ok) {
          setWallet(wRes.data);
          if (wRes.data.spend_cap) {
            setCapInput(String(wRes.data.spend_cap.cap_sats ?? 10000));
            setAutoCapInput(String(wRes.data.spend_cap.auto_cap_sats ?? 100));
          }
        } else {
          // Graceful fallback to public aichat.fyi endpoints in pure remote mode
          const mRes = await apiRequest("GET", "/infer/market.json").catch(() => ({ data: null }));
          if (mRes.data && mRes.data.spot_sats !== undefined) {
            setWallet({
              ok: true,
              infer_market: mRes.data,
              vault_reserves_btc_sats: 0,
              custody_model: "HYBRID_HTLC_SPOT_AND_MARGIN_VAULT_PERPS",
              account_buckets: {},
              x402_quote: { total_escrow_sats: mRes.data.spot_sats + 4, supply_drift: 0 },
            });
          }
        }
        if (rRes.data && rRes.data.ok) {
          setReceipts(Array.isArray(rRes.data.receipts) ? rRes.data.receipts : []);
          setTotalSpent(Number(rRes.data.total_sats_spent || 0));
        }
        const amtQ = amountSats.trim() ? `?amount_sats=${encodeURIComponent(amountSats.trim())}` : "";
        const dRes = await apiRequest("GET", `/aichat/wallet/deposit-btc${amtQ}`).catch(() => ({ data: null }));
        if (dRes.data && dRes.data.address) setDeposit(dRes.data);
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    }, [amountSats]);

    useEffect(() => {
      if (open) refreshAll();
    }, [open, pluginState.walletVersion, refreshAll]);

    const saveCaps = async () => {
      setStatusMsg("");
      setErr("");
      try {
        const capVal = Math.max(0, parseInt(capInput, 10) || 0);
        const autoVal = Math.max(0, parseInt(autoCapInput, 10) || 0);
        updateConfig({ capSats: capVal, autoCapSats: autoVal });
        const res = await apiRequest("POST", "/aichat/wallet/cap", { cap_sats: capVal, auto_cap_sats: autoVal }).catch(() => ({ data: null }));
        setStatusMsg(res.data && res.data.ok ? "Spend caps synced." : "Spend caps saved locally.");
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      }
    };

    if (!open) return null;

    const buckets = wallet?.account_buckets || {};
    const infer = wallet?.infer_market || {};
    const x402 = wallet?.x402_quote || {};
    const identity = wallet?.identity || {};
    const hf = resolveHfModelInfo(currentModel);

    const inputStyle = {
      background: T.canvas,
      color: T.text,
      border: `1px solid ${T.border}`,
      borderRadius: T.rControl,
      padding: "6px 9px",
      fontSize: 12,
      fontFamily: T.mono,
      width: "100%",
      boxSizing: "border-box",
    };

    return h(
      "div",
      {
        onClick: (e) => { if (e.target === e.currentTarget) onClose(); },
        style: {
          position: "fixed",
          inset: 0,
          background: T.scrim,
          zIndex: 9000,
          display: "flex",
          justifyContent: "flex-end",
        },
      },
      h(
        "aside",
        {
          "data-testid": "btc-wallet-drawer",
          style: {
            width: "min(440px, 94vw)",
            height: "100%",
            background: T.popover,
            borderLeft: `1px solid ${T.border}`,
            display: "flex",
            flexDirection: "column",
            boxShadow: T.shadowPanel,
            color: T.text,
            fontFamily: T.sans,
          },
        },
        h(
          "div",
          {
            style: {
              height: 48,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 16px",
              borderBottom: `1px solid ${T.border}`,
              flexShrink: 0,
            },
          },
          h(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 8 } },
            h(IconWallet, { size: 15 }),
            h("strong", { style: { fontSize: 14, fontWeight: 600 } }, "Bitcoin Wallet"),
          ),
          h(
            "div",
            { style: { display: "flex", gap: 4 } },
            h(GhostBtn, { onClick: refreshAll, disabled: loading }, loading ? "Syncing..." : "Refresh"),
            h(GhostBtn, { onClick: onClose }, "Close"),
          ),
        ),
        h(
          "div",
          { style: { flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 18 } },
          err ? h("div", { style: { fontSize: 12, color: T.danger, padding: "8px 10px", background: T.dangerBg, border: `1px solid ${T.dangerBorder}`, borderRadius: T.rControl } }, err) : null,

          // Graduate to $0 Local HF Card inside Wallet Sheet
          h(
            "section",
            {
              "data-testid": "wallet-hf-cta",
              style: {
                background: T.inset,
                border: `1px solid ${T.borderStrong}`,
                borderRadius: T.rPanel,
                padding: 12,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              },
            },
            h(
              "div",
              { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } },
              h("strong", { style: { fontSize: 12.5 } }, "Run Locally ($0 on Hugging Face)"),
              h(Tag, { text: "0 sats", tone: "online" }),
            ),
            h("div", { style: { fontSize: 11.5, color: T.subtle } }, `Prefer unlimited local inference? Pull ${hf.id} directly from Hugging Face.`),
            h("code", { style: { fontFamily: T.mono, fontSize: 11, background: T.canvas, padding: "6px 8px", borderRadius: 6, border: `1px solid ${T.border}`, wordBreak: "break-all" } }, hf.localCmd),
            h(
              "div",
              { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
              h(CopyButton, { text: hf.localCmd, label: "Copy uvx Command", compact: true }),
              h(
                SubtleBtn,
                {
                  onClick: () => {
                    onClose();
                    if (onOpenLocalGuide) onOpenLocalGuide(hf.id);
                  },
                  style: { fontSize: 11.5, padding: "3px 8px" },
                },
                "Hardware Tiers",
              ),
            ),
          ),

          // Deposit QR Section
          h(
            "section",
            { style: { display: "flex", flexDirection: "column", gap: 12 } },
            h(
              "div",
              { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
              h("span", { style: { fontSize: 12, fontWeight: 600, color: T.subtle, textTransform: "uppercase", letterSpacing: "0.04em" } }, "L1 Bitcoin Deposit"),
              h(Tag, { text: `${deposit?.htlc_tier || "P2WSH"} · ${deposit?.finality_confs || 2} confs` }),
            ),
            h(
              "div",
              { style: { display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", background: T.inset, border: `1px solid ${T.border}`, borderRadius: T.rPanel, padding: 14 } },
              deposit?.bip21_uri ? h(QrCodeSvg, { value: deposit.bip21_uri, size: 136 }) : null,
              h(
                "div",
                { style: { flex: "1 1 170px", minWidth: 0, display: "flex", flexDirection: "column", gap: 8 } },
                h(
                  "div",
                  {
                    style: {
                      fontFamily: T.mono,
                      fontSize: 11,
                      background: T.canvas,
                      padding: "7px 8px",
                      borderRadius: T.rControl,
                      border: `1px solid ${T.border}`,
                      wordBreak: "break-all",
                      lineHeight: 1.45,
                    },
                  },
                  deposit?.address || "Connect aichat.fyi account or local runner for L1 Taproot deposit address",
                ),
                h(
                  "div",
                  { style: { display: "flex", gap: 6 } },
                  h("input", {
                    type: "number",
                    min: 0,
                    placeholder: "Amount sats",
                    value: amountSats,
                    onChange: (e) => setAmountSats(e.target.value),
                    style: { ...inputStyle, flex: 1 },
                  }),
                  h(SubtleBtn, { onClick: refreshAll, style: { fontSize: 11.5, padding: "5px 9px" } }, "Update"),
                ),
                h(
                  "div",
                  { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
                  deposit?.address ? h(CopyButton, { text: deposit.address, label: "Copy", compact: true }) : null,
                  deposit?.bip21_uri ? h(CopyButton, { text: deposit.bip21_uri, label: "URI", compact: true }) : null,
                  deposit?.address && onInsertCard
                    ? h(
                        SubtleBtn,
                        {
                          onClick: () => {
                            onInsertCard("aichat-btc-qr", deposit);
                            onClose();
                          },
                          style: { fontSize: 11.5, padding: "3px 8px" },
                        },
                        "Insert Card",
                      )
                    : null,
                ),
              ),
            ),
          ),

          // Vault & Market Table
          h(
            "section",
            { style: { display: "flex", flexDirection: "column", gap: 8 } },
            h("span", { style: { fontSize: 12, fontWeight: 600, color: T.subtle, textTransform: "uppercase", letterSpacing: "0.04em" } }, "Vault & Market"),
            h(
              "div",
              { style: { border: `1px solid ${T.border}`, borderRadius: T.rPanel, overflow: "hidden", background: T.inset } },
              ...[
                ["Vault Reserves", formatSats(wallet?.vault_reserves_btc_sats ?? 0)],
                ["p4i/v2 Spot Price", formatSats(infer.spot_sats ?? 25)],
                ["x402-qwc Escrow Quote", `${formatSats(x402.total_escrow_sats ?? 29)} (drift ${x402.supply_drift ?? 0})`],
                ["Active Asks / Idle Slots", `${infer.active_asks ?? 0} / ${infer.idle_slots ?? 0}`],
                ["Custody", wallet?.custody_model || "HYBRID_HTLC_SPOT_AND_MARGIN_VAULT_PERPS"],
              ].map(([k, v], idx) =>
                h(
                  "div",
                  {
                    key: k,
                    style: {
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      padding: "8px 12px",
                      borderTop: idx === 0 ? "none" : `1px solid ${T.border}`,
                      fontSize: 12,
                    },
                  },
                  h("span", { style: { color: T.meta } }, k),
                  h("span", { style: { fontWeight: 500, color: T.text, textAlign: "right", ...T.num } }, v),
                ),
              ),
            ),
          ),

          // Account 6-Bucket Ledger
          h(
            "section",
            { style: { display: "flex", flexDirection: "column", gap: 8 } },
            h("span", { style: { fontSize: 12, fontWeight: 600, color: T.subtle, textTransform: "uppercase", letterSpacing: "0.04em" } }, "6-Bucket Ledger"),
            h(
              "div",
              { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 } },
              ...[
                ["Spendable", buckets.spendable],
                ["Reserved Orders", buckets.reserved_orders],
                ["Reserved Margin", buckets.reserved_margin],
                ["Pending Settlement", buckets.pending_settlement],
                ["Pending Withdrawal", buckets.pending_withdrawal],
                ["Credit Total", buckets.credit_total],
              ].map(([label, val]) =>
                h(
                  "div",
                  {
                    key: label,
                    style: { background: T.inset, border: `1px solid ${T.border}`, borderRadius: T.rControl, padding: "7px 10px", display: "flex", flexDirection: "column", gap: 2 },
                  },
                  h("span", { style: { color: T.meta, fontSize: 10.5 } }, label),
                  h("span", { style: { fontFamily: T.mono, fontSize: 12, fontWeight: 600, ...T.num } }, formatSats(val ?? 0)),
                ),
              ),
            ),
          ),

          // Spend Caps
          h(
            "section",
            { style: { display: "flex", flexDirection: "column", gap: 8 } },
            h(
              "div",
              { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
              h("span", { style: { fontSize: 12, fontWeight: 600, color: T.subtle, textTransform: "uppercase", letterSpacing: "0.04em" } }, "Spend Caps"),
              h("span", { style: { fontSize: 11, color: T.meta } }, "OS keyring only · 0 keys in JS"),
            ),
            identity.pubkey_hex
              ? h("div", { style: { fontSize: 10.5, color: T.meta, fontFamily: T.mono, wordBreak: "break-all" } }, `x-only: ${identity.pubkey_hex}`)
              : null,
            h(
              "div",
              { style: { display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, alignItems: "end" } },
              h(
                "label",
                { style: { fontSize: 11, color: T.meta, display: "flex", flexDirection: "column", gap: 4 } },
                "Auto-Cap (sats)",
                h("input", { type: "number", value: autoCapInput, onChange: (e) => setAutoCapInput(e.target.value), style: inputStyle }),
              ),
              h(
                "label",
                { style: { fontSize: 11, color: T.meta, display: "flex", flexDirection: "column", gap: 4 } },
                "Session Cap (sats)",
                h("input", { type: "number", value: capInput, onChange: (e) => setCapInput(e.target.value), style: inputStyle }),
              ),
              h(SubtleBtn, { primary: true, onClick: saveCaps }, "Save"),
            ),
            statusMsg ? h("div", { style: { fontSize: 11.5, color: T.online } }, statusMsg) : null,
          ),

          // Receipts
          h(
            "section",
            { style: { display: "flex", flexDirection: "column", gap: 8 } },
            h(
              "div",
              { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
              h("span", { style: { fontSize: 12, fontWeight: 600, color: T.subtle, textTransform: "uppercase", letterSpacing: "0.04em" } }, `Receipts (${receipts.length})`),
              h("span", { style: { fontSize: 12, fontWeight: 600, ...T.num } }, formatSats(totalSpent)),
            ),
            receipts.length === 0
              ? h("div", { style: { fontSize: 12, color: T.meta } }, "No inference receipts recorded yet.")
              : h(
                  "div",
                  { style: { border: `1px solid ${T.border}`, borderRadius: T.rPanel, overflow: "hidden", background: T.inset } },
                  ...receipts.slice(0, 12).map((r, i) =>
                    h(
                      "div",
                      {
                        key: r.receipt_id || i,
                        style: {
                          padding: "8px 12px",
                          borderTop: i === 0 ? "none" : `1px solid ${T.border}`,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 8,
                          fontSize: 11.5,
                        },
                      },
                      h(
                        "div",
                        { style: { minWidth: 0 } },
                        h("div", { style: { fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, shortModelLabel(r.model || r.route)),
                        h("div", { style: { fontSize: 10.5, color: T.meta, fontFamily: T.mono } }, `${r.rail || r.route} · ${formatTime(r.created_at)}`),
                      ),
                      h("span", { style: { fontFamily: T.mono, fontWeight: 600, whiteSpace: "nowrap", ...T.num } }, formatSats(r.cost_sats ?? 0)),
                    ),
                  ),
                ),
          ),
        ),
      ),
    );
  }

  // ==========================================================================
  // 156 Actions, 21 Circuits & Approvals Command Palette (Cmd+K Spotlight Dialog)
  // ==========================================================================

  function CommandPaletteOverlay({ open, initialMode = "actions", pendingCount = 0, onClose, onRequireApproval, onSendResultToChat }) {
    const pluginState = usePluginState();
    const [paletteTab, setPaletteTab] = useState(initialMode);
    const [domains, setDomains] = useState(DOMAIN_FALLBACK);
    const [actions, setActions] = useState([]);
    const [canonicalCount, setCanonicalCount] = useState(156);
    const [activeDomain, setActiveDomain] = useState("pay4inference");
    const [accessFilter, setAccessFilter] = useState("all");
    const [query, setQuery] = useState("");
    const [selectedAction, setSelectedAction] = useState(null);
    const [formValues, setFormValues] = useState({});
    const [rawJsonMode, setRawJsonMode] = useState(false);
    const [rawJsonText, setRawJsonText] = useState("{}");
    const [execResult, setExecResult] = useState(null);
    const [execErr, setExecErr] = useState("");
    const [running, setRunning] = useState(false);
    const [circuitsInfo, setCircuitsInfo] = useState(null);
    const [powBody, setPowBody] = useState("");
    const [powParent, setPowParent] = useState("");
    const [powStatus, setPowStatus] = useState("");

    const [aprFilter, setAprFilter] = useState("all");
    const [aprItems, setAprItems] = useState([]);
    const [aprErr, setAprErr] = useState("");

    useEffect(() => {
      if (open) setPaletteTab(initialMode);
    }, [open, initialMode]);

    const loadCatalog = useCallback(async () => {
      try {
        const res = await apiRequest("GET", "/aichat/catalog");
        if (res.data && res.data.ok) {
          if (Array.isArray(res.data.domains) && res.data.domains.length) setDomains(res.data.domains);
          if (Array.isArray(res.data.actions)) setActions(res.data.actions);
          if (res.data.canonical_count) setCanonicalCount(res.data.canonical_count);
        }
      } catch (e) {
        setExecErr(e instanceof Error ? e.message : String(e));
      }
    }, []);

    const loadCircuits = useCallback(async () => {
      try {
        const res = await apiRequest("GET", "/aichat/circuits");
        if (res.data && res.data.ok) setCircuitsInfo(res.data);
      } catch {
        // Ignore if endpoint is remote-only without local circuits.
      }
    }, []);

    const loadApprovals = useCallback(async () => {
      setAprErr("");
      try {
        const res = await apiRequest("GET", `/aichat/approvals?status=${encodeURIComponent(aprFilter)}`);
        if (res.data && res.data.ok) setAprItems(Array.isArray(res.data.approvals) ? res.data.approvals : []);
      } catch (e) {
        setAprErr(e instanceof Error ? e.message : String(e));
      }
    }, [aprFilter]);

    useEffect(() => {
      if (!open) return;
      loadCatalog();
      loadCircuits();
      loadApprovals();
    }, [open, loadCatalog, loadCircuits, loadApprovals, pluginState.approvalsVersion]);

    const filteredActions = useMemo(() => {
      const q = query.trim().toLowerCase();
      return actions.filter((a) => {
        if (activeDomain !== "all" && a.domain !== activeDomain) return false;
        if (accessFilter !== "all" && a.access !== accessFilter) return false;
        if (q) {
          const hay = `${a.name} ${a.description || ""} ${a.endpoint || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }, [actions, activeDomain, accessFilter, query]);

    const selectAction = useCallback((act) => {
      setSelectedAction(act);
      setExecResult(null);
      setExecErr("");
      const preset = CIRCUIT_PRESETS[act.name] || {};
      const props = act.parameters?.properties || {};
      const nextForm = {};
      for (const [k, schema] of Object.entries(props)) {
        if (preset[k] !== undefined) nextForm[k] = String(preset[k]);
        else if (schema.default !== undefined) nextForm[k] = String(schema.default);
        else nextForm[k] = "";
      }
      setFormValues(nextForm);
      setRawJsonText(JSON.stringify(preset, null, 2));
    }, []);

    useEffect(() => {
      if (filteredActions.length > 0 && (!selectedAction || !filteredActions.some((a) => a.name === selectedAction.name))) {
        selectAction(filteredActions[0]);
      }
    }, [filteredActions, selectedAction, selectAction]);

    const buildArgsPayload = (act) => {
      if (rawJsonMode) {
        const parsed = safeJsonParse(rawJsonText);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("Raw JSON arguments must be a valid JSON object.");
        }
        return parsed;
      }
      const props = act.parameters?.properties || {};
      const out = {};
      for (const [k, rawVal] of Object.entries(formValues)) {
        if (rawVal === "" || rawVal === undefined) continue;
        const schema = props[k] || {};
        if (schema.type === "integer" || schema.type === "number") {
          const n = Number(rawVal);
          if (!Number.isNaN(n)) out[k] = n;
        } else if (schema.type === "boolean") {
          out[k] = rawVal === "true" || rawVal === true;
        } else if (schema.type === "object" || schema.type === "array") {
          const parsed = safeJsonParse(rawVal);
          out[k] = parsed !== null ? parsed : rawVal;
        } else {
          out[k] = rawVal;
        }
      }
      return out;
    };

    const runSelectedAction = async () => {
      if (!selectedAction) return;
      setRunning(true);
      setExecErr("");
      setExecResult(null);
      try {
        const args = buildArgsPayload(selectedAction);
        const res =
          selectedAction.domain === "weight_circuits" && selectedAction.access === "read_only"
            ? await apiRequest("POST", `/aichat/circuits/${encodeURIComponent(selectedAction.name)}`, args)
            : await apiRequest("POST", "/aichat/exec", {
                action: selectedAction.name,
                args,
                approval_id: null,
                sandbox: false,
              });
        if (res.status === 202 || (res.data && res.data.status === "approval_required")) {
          setExecResult(res.data);
          onRequireApproval(res.data);
          return;
        }
        setExecResult(res.data);
      } catch (e) {
        setExecErr(e instanceof Error ? e.message : String(e));
      } finally {
        setRunning(false);
      }
    };

    const submitFreePowPost = async () => {
      if (!powBody.trim()) return;
      setPowStatus("Requesting fail-closed write approval...");
      try {
        const args = { content: powBody.trim(), ...(powParent.trim() ? { parent_ref: powParent.trim() } : {}) };
        const res = await apiRequest("POST", "/aichat/exec", { action: "aichat_graph_relay_post", args, approval_id: null });
        if (res.status === 202 || res.data?.status === "approval_required") {
          setPowStatus("Awaiting explicit user approval...");
          onRequireApproval(res.data);
        } else {
          setPowStatus(JSON.stringify(res.data));
        }
      } catch (e) {
        setPowStatus(`Error: ${e instanceof Error ? e.message : String(e)}`);
      }
    };

    const quickDecideApproval = async (ap, decision) => {
      try {
        await apiRequest("POST", "/aichat/approve", { approval_id: ap.approval_id, decision, sandbox: true });
        setPluginState({ approvalsVersion: state.approvalsVersion + 1, walletVersion: state.walletVersion + 1 });
        loadApprovals();
      } catch (e) {
        setAprErr(e instanceof Error ? e.message : String(e));
      }
    };

    if (!open) return null;

    const propsEntries = Object.entries(selectedAction?.parameters?.properties || {});
    const requiredSet = new Set(selectedAction?.parameters?.required || []);

    return h(
      "div",
      {
        onClick: (e) => { if (e.target === e.currentTarget) onClose(); },
        style: {
          position: "fixed",
          inset: 0,
          background: T.scrim,
          backdropFilter: "blur(6px)",
          zIndex: 8500,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
        },
      },
      h(
        "div",
        {
          "data-testid": paletteTab === "approvals" ? "approvals-view" : "explorer-view",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "aichat.fyi Command Palette",
          style: {
            width: "min(920px, 94vw)",
            height: "min(680px, 86vh)",
            background: T.popover,
            border: `1px solid ${T.borderStrong}`,
            borderRadius: 16,
            boxShadow: T.shadowPanel,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            color: T.text,
            fontFamily: T.sans,
          },
        },
        h(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 14px",
              borderBottom: `1px solid ${T.border}`,
              flexShrink: 0,
              flexWrap: "wrap",
            },
          },
          h(
            "div",
            { style: { flex: "1 1 260px", display: "flex", alignItems: "center", gap: 8, color: T.meta } },
            h(IconSearch, { size: 15 }),
            h("input", {
              "data-testid": "explorer-search",
              type: "text",
              placeholder: `Search ${canonicalCount} actions, 21 weight circuits, or endpoints...`,
              value: query,
              onChange: (e) => {
                setQuery(e.target.value);
                if (paletteTab !== "actions") setPaletteTab("actions");
              },
              style: {
                flex: 1,
                border: "none",
                outline: "none",
                background: "transparent",
                color: T.text,
                fontSize: 13.5,
                fontFamily: T.sans,
              },
            }),
          ),
          h(
            "div",
            { style: { display: "flex", gap: 4, background: T.inset, padding: 3, borderRadius: T.rControl, border: `1px solid ${T.border}` } },
            h(GhostBtn, { active: paletteTab === "actions", onClick: () => setPaletteTab("actions"), style: { height: 26, fontSize: 12 } }, `Actions (${canonicalCount})`),
            h(
              GhostBtn,
              {
                testId: "palette-tab-approvals",
                active: paletteTab === "approvals",
                onClick: () => {
                  setPaletteTab("approvals");
                  loadApprovals();
                },
                style: { height: 26, fontSize: 12 },
              },
              pendingCount > 0 ? `Approvals (${pendingCount})` : "Approvals",
            ),
          ),
          h(GhostBtn, { onClick: onClose, ariaLabel: "Close command palette" }, "Close"),
        ),

        paletteTab === "approvals"
          ? h(
              "div",
              { style: { flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 } },
              h(
                "div",
                { style: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 } },
                h("strong", { style: { fontSize: 13.5 } }, "Fail-Closed Write & BTC Spend Approvals"),
                h(
                  "div",
                  { style: { display: "flex", gap: 4 } },
                  ...["pending", "approved", "executed", "rejected", "all"].map((st) =>
                    h(GhostBtn, { key: st, active: aprFilter === st, onClick: () => setAprFilter(st), style: { height: 26, fontSize: 11.5 } }, st),
                  ),
                ),
              ),
              aprErr ? h("div", { style: { fontSize: 12, color: T.danger } }, aprErr) : null,
              aprItems.length === 0
                ? h("div", { style: { fontSize: 13, color: T.meta, padding: "24px 0", textAlign: "center" } }, "No approvals in this state.")
                : h(
                    "div",
                    { style: { display: "flex", flexDirection: "column", gap: 8 } },
                    ...aprItems.map((ap) =>
                      h(
                        "div",
                        {
                          key: ap.approval_id,
                          style: {
                            background: T.inset,
                            border: `1px solid ${ap.status === "pending" ? T.warningBorder : T.border}`,
                            borderRadius: T.rPanel,
                            padding: 12,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 12,
                            flexWrap: "wrap",
                          },
                        },
                        h(
                          "div",
                          { style: { display: "flex", flexDirection: "column", gap: 4 } },
                          h(
                            "div",
                            { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" } },
                            h("span", { style: { fontFamily: T.mono, fontSize: 12.5, fontWeight: 600 } }, ap.action),
                            h(Tag, { text: ap.status || "pending", tone: ap.status === "pending" ? "warning" : "neutral" }),
                            h(Tag, { text: formatSats(ap.impact?.sats_estimate ?? 0) }),
                          ),
                          h("div", { style: { fontSize: 12, color: T.subtle } }, ap.summary || ap.domain),
                          h("div", { style: { fontSize: 11, fontFamily: T.mono, color: T.meta } }, `${ap.approval_id} · ${formatTime(ap.created_at)}`),
                        ),
                        ap.status === "pending"
                          ? h(
                              "div",
                              { style: { display: "flex", gap: 6 } },
                              h(SubtleBtn, { danger: true, onClick: () => quickDecideApproval(ap, "reject") }, "Reject"),
                              h(SubtleBtn, { primary: true, onClick: () => onRequireApproval(ap) }, "Review & Approve"),
                            )
                          : null,
                      ),
                    ),
                  ),
            )
          : h(
              "div",
              { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" } },
              h(
                "div",
                {
                  style: {
                    padding: "8px 14px",
                    borderBottom: `1px solid ${T.border}`,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 5,
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexShrink: 0,
                  },
                },
                h(
                  "div",
                  { style: { display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" } },
                  h(GhostBtn, { active: activeDomain === "all", onClick: () => setActiveDomain("all"), style: { height: 26, fontSize: 11.5, padding: "0 8px" } }, `All (${canonicalCount})`),
                  ...domains.map((d) =>
                    h(
                      GhostBtn,
                      {
                        key: d.id,
                        testId: `domain-tab-${d.id}`,
                        active: activeDomain === d.id,
                        onClick: () => setActiveDomain(d.id),
                        style: { height: 26, fontSize: 11.5, padding: "0 8px" },
                      },
                      `${d.short || d.label || d.id}${d.total !== undefined ? ` (${d.total})` : ""}`,
                    ),
                  ),
                ),
                h(
                  "div",
                  { style: { display: "flex", gap: 4 } },
                  ...[["all", "All"], ["read_only", "RO"], ["write", "Write"]].map(([id, lbl]) =>
                    h(GhostBtn, { key: id, active: accessFilter === id, onClick: () => setAccessFilter(id), style: { height: 24, fontSize: 11, padding: "0 7px" } }, lbl),
                  ),
                ),
              ),

              activeDomain === "weight_circuits" && circuitsInfo
                ? h(
                    "div",
                    {
                      "data-testid": "circuits-banner",
                      style: {
                        padding: "7px 14px",
                        borderBottom: `1px solid ${T.border}`,
                        background: T.inset,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 8,
                        fontSize: 11.5,
                        color: T.subtle,
                      },
                    },
                    h("span", null, `Weight-Resident Circuits: ${circuitsInfo.total || 22} entries · ${circuitsInfo.shard_loaded ? `${circuitsInfo.shard_tensors} tensors loaded` : "deterministic fallback"}`),
                    h(Tag, { text: "0 sats · Local weights", tone: "online" }),
                  )
                : null,

              activeDomain === "graph_social"
                ? h(
                    "div",
                    {
                      "data-testid": "pow-post-composer",
                      style: {
                        padding: "8px 14px",
                        borderBottom: `1px solid ${T.border}`,
                        background: T.inset,
                        display: "flex",
                        gap: 8,
                        alignItems: "center",
                        flexWrap: "wrap",
                      },
                    },
                    h("input", {
                      type: "text",
                      placeholder: "Free PoW Graph post (qwg/post-work/1 relay)...",
                      value: powBody,
                      onChange: (e) => setPowBody(e.target.value),
                      style: { flex: "2 1 200px", background: T.canvas, color: T.text, border: `1px solid ${T.border}`, borderRadius: T.rControl, padding: "5px 9px", fontSize: 12 },
                    }),
                    h("input", {
                      type: "text",
                      placeholder: "Optional parent ref",
                      value: powParent,
                      onChange: (e) => setPowParent(e.target.value),
                      style: { flex: "1 1 120px", background: T.canvas, color: T.text, border: `1px solid ${T.border}`, borderRadius: T.rControl, padding: "5px 9px", fontSize: 12 },
                    }),
                    h(SubtleBtn, { primary: true, onClick: submitFreePowPost, style: { fontSize: 11.5, padding: "5px 10px" } }, "Submit PoW Post"),
                    powStatus ? h("span", { style: { fontSize: 11, color: T.meta } }, powStatus) : null,
                  )
                : null,

              h(
                "div",
                { style: { flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "minmax(240px, 310px) 1fr" } },
                h(
                  "div",
                  { style: { borderRight: `1px solid ${T.border}`, overflowY: "auto", display: "flex", flexDirection: "column" } },
                  h("div", { style: { padding: "6px 12px", fontSize: 11, color: T.meta, borderBottom: `1px solid ${T.border}`, ...T.num } }, `${filteredActions.length} matching actions`),
                  ...filteredActions.map((act) => {
                    const isSel = selectedAction && selectedAction.name === act.name;
                    const isWrite = act.access === "write" || act.fail_closed;
                    return h(
                      "button",
                      {
                        key: act.name,
                        "data-testid": `action-item-${act.name}`,
                        type: "button",
                        onClick: () => selectAction(act),
                        style: {
                          textAlign: "left",
                          background: isSel ? T.selected : "transparent",
                          border: "none",
                          borderBottom: `1px solid ${T.border}`,
                          padding: "8px 12px",
                          cursor: "pointer",
                          color: T.text,
                          display: "flex",
                          flexDirection: "column",
                          gap: 3,
                        },
                      },
                      h(
                        "div",
                        { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 } },
                        h("span", { style: { fontFamily: T.mono, fontSize: 12, fontWeight: isSel ? 600 : 500 } }, act.name),
                        h("span", { style: { fontSize: 10, fontFamily: T.mono, color: isWrite ? T.warning : T.meta } }, isWrite ? "WRITE" : "RO"),
                      ),
                      h("div", { style: { fontSize: 11, color: T.meta, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, act.description || act.endpoint || act.domain),
                    );
                  }),
                ),
                h(
                  "div",
                  { "data-testid": "action-runner", style: { overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 } },
                  !selectedAction
                    ? h("div", { style: { color: T.meta, fontSize: 13 } }, "Select an action to inspect parameters and execute.")
                    : h(
                        React.Fragment,
                        null,
                        h(
                          "div",
                          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" } },
                          h("strong", { style: { fontFamily: T.mono, fontSize: 14 } }, selectedAction.name),
                          h(Tag, { text: selectedAction.access === "write" || selectedAction.fail_closed ? "Fail-Closed Write" : "Read-Only", tone: selectedAction.access === "write" ? "warning" : "neutral" }),
                        ),
                        h("div", { style: { fontSize: 12.5, color: T.subtle, lineHeight: 1.5 } }, selectedAction.description || "No description provided."),
                        h("div", { style: { fontSize: 11, color: T.meta, fontFamily: T.mono } }, `${selectedAction.method || "POST"} ${selectedAction.endpoint || selectedAction.surface || "-"} · auth: ${selectedAction.auth || "none"}`),
                        h(
                          "div",
                          { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                          h("span", { style: { fontSize: 11.5, fontWeight: 600, color: T.subtle } }, "Parameters"),
                          h(GhostBtn, { onClick: () => setRawJsonMode(!rawJsonMode), style: { height: 24, fontSize: 11 } }, rawJsonMode ? "Form View" : "Raw JSON"),
                        ),
                        rawJsonMode
                          ? h("textarea", {
                              rows: 5,
                              value: rawJsonText,
                              onChange: (e) => setRawJsonText(e.target.value),
                              style: { width: "100%", boxSizing: "border-box", background: T.inset, color: T.text, border: `1px solid ${T.border}`, borderRadius: T.rControl, padding: 10, fontFamily: T.mono, fontSize: 12 },
                            })
                          : propsEntries.length === 0
                            ? h("div", { style: { fontSize: 12, color: T.meta } }, "No parameters required.")
                            : h(
                                "div",
                                { style: { display: "flex", flexDirection: "column", gap: 8 } },
                                ...propsEntries.map(([k, schema]) =>
                                  h(
                                    "label",
                                    { key: k, style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 11.5 } },
                                    h("span", { style: { color: T.meta, fontFamily: T.mono } }, `${k}${requiredSet.has(k) ? " *" : ""} (${schema.type || "string"})`),
                                    h("input", {
                                      type: "text",
                                      placeholder: schema.description || k,
                                      value: formValues[k] || "",
                                      onChange: (e) => setFormValues((prev) => ({ ...prev, [k]: e.target.value })),
                                      style: { background: T.inset, color: T.text, border: `1px solid ${T.border}`, borderRadius: T.rControl, padding: "6px 9px", fontSize: 12, fontFamily: T.mono },
                                    }),
                                  ),
                                ),
                              ),
                        h(
                          "div",
                          { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
                          h(
                            SubtleBtn,
                            { testId: "run-action-btn", primary: true, disabled: running, onClick: runSelectedAction },
                            running ? "Running..." : selectedAction.access === "write" ? "Request Write Approval" : "Run Action",
                          ),
                          execResult && onSendResultToChat
                            ? h(
                                SubtleBtn,
                                {
                                  onClick: () => {
                                    onSendResultToChat(selectedAction.name, execResult);
                                    onClose();
                                  },
                                },
                                "Send to Chat",
                              )
                            : null,
                        ),
                        execErr ? h("div", { style: { fontSize: 12, color: T.danger } }, execErr) : null,
                        execResult
                          ? h(
                              "div",
                              { "data-testid": "action-result", style: { display: "flex", flexDirection: "column", gap: 6 } },
                              h(
                                "div",
                                { style: { display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: T.meta, ...T.num } },
                                h(
                                  "span",
                                  null,
                                  `${execResult.source || execResult.tier || execResult.status || "ok"}${execResult.elapsed_ms !== undefined ? ` · ${execResult.elapsed_ms} ms` : ""}${execResult.in_weights ? " · IN WEIGHTS" : ""}`,
                                ),
                                h(CopyButton, { text: JSON.stringify(execResult, null, 2), label: "Copy JSON", compact: true }),
                              ),
                              h(
                                "pre",
                                { style: { margin: 0, padding: 10, background: T.inset, border: `1px solid ${T.border}`, borderRadius: T.rControl, fontFamily: T.mono, fontSize: 11.5, overflowX: "auto", maxHeight: 240 } },
                                JSON.stringify(execResult, null, 2),
                              ),
                            )
                          : null,
                      ),
                ),
              ),
            ),
      ),
    );
  }

  // ==========================================================================
  // Primary Page: Remote-First Native Buzz Single-Chat + WSS + HF Graduation
  // ==========================================================================

  function PrimaryStudioPage() {
    const pluginState = usePluginState();
    const [walletOpen, setWalletOpen] = useState(false);
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [paletteMode, setPaletteMode] = useState("actions");
    const [routePopoverOpen, setRoutePopoverOpen] = useState(false);
    const [composerMenuOpen, setComposerMenuOpen] = useState(false);

    const [healthState, setHealthState] = useState("connecting");
    const [health, setHealth] = useState(null);
    const [routerStatus, setRouterStatus] = useState(null);
    const [walletSummary, setWalletSummary] = useState(null);
    const [pendingCount, setPendingCount] = useState(0);
    const [models, setModels] = useState([]);
    const [selectedModel, setSelectedModel] = useState("aichat-auto");
    const [turnMaxSats, setTurnMaxSats] = useState("");

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [streaming, setStreaming] = useState(false);
    const [explainPreview, setExplainPreview] = useState(null);
    const [expandedWhy, setExpandedWhy] = useState({});
    const [chatError, setChatError] = useState("");
    const [hoveredPrompt, setHoveredPrompt] = useState(-1);

    const abortRef = useRef(null);
    const scrollRef = useRef(null);
    const pendingPaidTurnRef = useRef(null);
    const pending402TurnRef = useRef(null);
    const textareaRef = useRef(null);

    const enableLocalRunnerNow = useCallback(() => {
      updateConfig({ localRunnerEnabled: true, routingMode: "local_free" });
      setSelectedModel("aichat-local-free");
    }, []);

    const refreshTelemetry = useCallback(async () => {
      // Probe /health independently so the top bar transitions to online immediately without waiting on remote vault calls.
      apiRequest("GET", "/health")
        .then(async (hRes) => {
          if (hRes.data && hRes.data.ok) {
            setHealth(hRes.data);
            setHealthState("online");
            return;
          }
          const pubMarket = await apiRequest("GET", "/infer/market.json").catch(() => ({ status: 0, data: null }));
          if (pubMarket.data && pubMarket.data.spot_sats !== undefined) {
            setHealth({
              ok: true,
              service: "aichat.fyi",
              catalog_total: 156,
              weight_circuits_count: 21,
              aichat_live: { spot_sats: pubMarket.data.spot_sats },
              local_upstream: { healthy: false, model: HERO_HF_MODELS[0].id },
            });
            setHealthState("online");
          } else {
            setHealth(null);
            setHealthState("offline");
          }
        })
        .catch(() => {
          setHealth(null);
          setHealthState("offline");
        });

      try {
        const [rRes, wRes, aRes, mRes] = await Promise.all([
          apiRequest("GET", "/aichat/router/status").catch(() => ({ status: 0, data: null })),
          apiRequest("GET", "/aichat/wallet/status").catch(() => ({ status: 0, data: null })),
          apiRequest("GET", "/aichat/approvals?status=pending").catch(() => ({ status: 0, data: null })),
          apiRequest("GET", "/v1/models").catch(() => ({ status: 0, data: null })),
        ]);
        if (rRes.data && rRes.data.ok) setRouterStatus(rRes.data);
        if (wRes.data && wRes.data.ok) setWalletSummary(wRes.data);
        if (aRes.data && aRes.data.ok) setPendingCount((aRes.data.approvals || []).length);
        if (mRes.data && Array.isArray(mRes.data.data)) setModels(mRes.data.data);
      } catch {
        // Secondary telemetry failures do not override primary health state.
      }
    }, []);

    useEffect(() => {
      refreshTelemetry();
      const timer = setInterval(refreshTelemetry, 15000);
      return () => clearInterval(timer);
    }, [
      refreshTelemetry,
      pluginState.config.routerUrl,
      pluginState.config.localRunnerEnabled,
      pluginState.config.localRunnerUrl,
      pluginState.approvalsVersion,
      pluginState.walletVersion,
    ]);

    useEffect(() => {
      if (typeof window === "undefined") return undefined;
      const onKey = (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          setRoutePopoverOpen(false);
          setComposerMenuOpen(false);
          setPaletteMode("actions");
          setPaletteOpen((prev) => !prev);
        } else if (e.key === "Escape") {
          setRoutePopoverOpen(false);
          setComposerMenuOpen(false);
          setPaletteOpen(false);
          setWalletOpen(false);
          setPluginState({ activeApproval: null, activePayment402: null, localGuideModel: null });
        }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, []);

    useEffect(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    useEffect(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(180, Math.max(24, el.scrollHeight))}px`;
    }, [input]);

    const switchRoutingMode = async (modeId) => {
      const modeObj = ROUTING_MODES.find((m) => m.id === modeId) || ROUTING_MODES[0];
      updateConfig({ routingMode: modeObj.id });
      setSelectedModel(modeObj.model);
      setRoutePopoverOpen(false);
      try {
        await apiRequest("POST", "/aichat/router/config", { mode: modeObj.id });
        refreshTelemetry();
      } catch {
        // Keep local toggle responsive.
      }
    };

    const runExplainRoute = async () => {
      const text = input.trim() || "Hello";
      setChatError("");
      setRoutePopoverOpen(false);
      setComposerMenuOpen(false);
      try {
        const res = await apiRequest("POST", "/aichat/router/explain", {
          model: selectedModel,
          routing_mode: pluginState.config.routingMode,
          ...(turnMaxSats.trim() ? { max_sats: parseInt(turnMaxSats, 10) } : {}),
          messages: [
            ...messages.map((m) => ({ role: m.role, content: m.content })),
            { role: "user", content: text },
          ],
          stream: true,
        });
        if (res.data && res.data.ok) setExplainPreview(res.data.decision);
      } catch (e) {
        setChatError(e instanceof Error ? e.message : String(e));
      }
    };

    const insertSpecialCard = (lang, payloadObj) => {
      const fence = "```" + lang + "\n" + JSON.stringify(payloadObj, null, 2) + "\n```";
      setMessages((prev) => [
        ...prev,
        {
          id: `card_${Date.now()}`,
          role: "assistant",
          content: fence,
          meta: { route: "local_ui", model: HERO_HF_MODELS[0].id, rail: "local_free", cost_sats: 0, reason: `Rendered ${lang} card` },
        },
      ]);
      setComposerMenuOpen(false);
    };

    const sendMessage = async (overrideText, replayOpts = null) => {
      const isReplay = Boolean(replayOpts && replayOpts.payload);
      const promptText = isReplay ? "" : String(overrideText !== undefined ? overrideText : input).trim();
      if ((!isReplay && !promptText) || streaming) return;
      setChatError("");
      setExplainPreview(null);
      setComposerMenuOpen(false);
      setRoutePopoverOpen(false);
      if (!isReplay && overrideText === undefined) setInput("");

      const assistantId = `a_${Date.now() + 1}`;
      const assistantMsg = { id: assistantId, role: "assistant", content: "", meta: null, toolCalls: [], streaming: true };

      let reqPayload;
      if (isReplay) {
        const paidFields = replayOpts.paymentToken
          ? buildPaidAuthFields(replayOpts.paymentToken, replayOpts.macaroon || "")
          : null;
        const basePayload = { ...replayOpts.payload };
        if (paidFields && paidFields.hasPaidAuth) {
          delete basePayload.pow;
        }
        reqPayload = {
          ...basePayload,
          ...(replayOpts.approvalId ? { approval_id: replayOpts.approvalId } : {}),
          ...(paidFields && paidFields.preimage ? { preimage: paidFields.preimage } : {}),
          ...(paidFields && paidFields.authorization ? { authorization: paidFields.authorization } : {}),
          ...(paidFields && paidFields.payment_token ? { payment_token: paidFields.payment_token } : {}),
          ...(replayOpts.macaroon ? { macaroon: replayOpts.macaroon } : {}),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        const userMsg = { id: `u_${Date.now()}`, role: "user", content: promptText };
        const history = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }));
        reqPayload = {
          model: selectedModel,
          routing_mode: pluginState.config.routingMode,
          ...(turnMaxSats.trim() ? { max_sats: parseInt(turnMaxSats, 10) } : {}),
          messages: history,
        };
        setMessages((prev) => [...prev, userMsg, assistantMsg]);
      }
      setStreaming(true);

      const ctrl = new AbortController();
      abortRef.current = ctrl;

      try {
        const streamRes = await streamChatCompletion(reqPayload, {
          signal: ctrl.signal,
          onMeta: (meta) => {
            setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, meta } : m)));
          },
          onDelta: (_delta, full) => {
            setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: full } : m)));
          },
          onToolCalls: (tcs) => {
            setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, toolCalls: tcs } : m)));
          },
          onPaymentRequired: (p402) => {
            pending402TurnRef.current = { payload: reqPayload, macaroon: p402.macaroon || "" };
            const cardText = "```aichat-payment\n" + JSON.stringify(p402, null, 2) + "\n```";
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      streaming: false,
                      content: cardText,
                      meta: {
                        route: "payment_402",
                        model: p402.model || selectedModel,
                        rail: "p4i/v2",
                        cost_sats: p402.amount_sats ?? 25,
                        reason: p402.summary,
                        hf_repo: p402.hf_repo,
                        local_cmd: p402.local_cmd,
                      },
                    }
                  : m,
              ),
            );
            setPluginState({ activePayment402: p402 });
          },
          onApprovalRequired: (ap) => {
            pendingPaidTurnRef.current = { approvalId: ap.approval_id, payload: reqPayload };
            const cardText = "```aichat-approval\n" + JSON.stringify(ap, null, 2) + "\n```";
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      streaming: false,
                      content: cardText,
                      meta: { route: "approval_gate", model: selectedModel, rail: "p4i/v2", cost_sats: ap.impact?.sats_estimate ?? 0, reason: ap.summary || "Requires user approval" },
                    }
                  : m,
              ),
            );
            setPluginState({ activeApproval: ap, approvalsVersion: state.approvalsVersion + 1 });
          },
          onDone: () => {
            setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m)));
            setPluginState({ walletVersion: state.walletVersion + 1 });
          },
        });
        if (streamRes && streamRes.cancelled) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    streaming: false,
                    content: m.content || "Generation stopped.",
                    meta: { ...(m.meta || {}), reason: "Stopped by user" },
                  }
                : m,
            ),
          );
        }
      } catch (e) {
        const errMsg = e instanceof Error ? e.message : String(e);
        if (ctrl.signal.aborted || errMsg === "Request aborted") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    streaming: false,
                    content: m.content || "Generation stopped.",
                    meta: { ...(m.meta || {}), reason: "Stopped by user" },
                  }
                : m,
            ),
          );
        } else {
          setChatError(errMsg);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, streaming: false, content: m.content || `Router error: ${errMsg}` }
                : m,
            ),
          );
        }
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    };

    const stopStream = () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      setStreaming(false);
    };

    const activeModeObj = ROUTING_MODES.find((m) => m.id === pluginState.config.routingMode) || ROUTING_MODES[0];
    const activeModelId = health?.local_upstream?.model || HERO_HF_MODELS[0].id;
    const activeModelShort = shortModelLabel(activeModelId);
    const activeHf = resolveHfModelInfo(activeModelId);
    const spotSats = health?.aichat_live?.spot_sats ?? health?.spot_sats ?? walletSummary?.infer_market?.spot_sats ?? 25;
    const totalActions = health?.catalog_total || 156;
    const isLocalMode = Boolean(pluginState.config.localRunnerEnabled);

    const statusDotColor = healthState === "online" ? T.online : healthState === "connecting" ? T.meta : T.danger;
    const statusTargetLabel =
      healthState === "connecting"
        ? "Connecting..."
        : healthState === "offline"
          ? "Offline"
          : isLocalMode
            ? `Local · ${activeModelShort}`
            : `aichat.fyi · ${activeModelShort}`;

    return h(
      "div",
      {
        "data-testid": "aichat-primary-page",
        style: {
          height: "100%",
          minHeight: "620px",
          display: "flex",
          flexDirection: "column",
          background: T.canvas,
          color: T.text,
          fontFamily: T.sans,
          position: "relative",
          WebkitFontSmoothing: "antialiased",
        },
      },
      // Minimal Native 48px Top Bar
      h(
        "header",
        {
          style: {
            height: 48,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            borderBottom: `1px solid ${T.border}`,
            background: "transparent",
            position: "relative",
            zIndex: 20,
          },
        },
        // Left: Brand + Route Popover Trigger
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 6, position: "relative" } },
          h("span", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.015em", color: T.text, paddingRight: 2 } }, "aichat.fyi"),
          h("span", { style: { color: T.borderStrong, fontSize: 13 } }, "/"),
          h(
            GhostBtn,
            {
              testId: "route-popover-btn",
              active: routePopoverOpen,
              onClick: () => {
                setComposerMenuOpen(false);
                setRoutePopoverOpen((v) => !v);
              },
              style: { color: T.subtle, fontSize: 12.5, gap: 6 },
            },
            h("span", { style: { width: 6, height: 6, borderRadius: "50%", background: statusDotColor, display: "inline-block" } }),
            h("span", null, `${activeModeObj.label} · ${statusTargetLabel}`),
            h(IconChevronDown, { size: 12 }),
          ),

          // Route / Peer / HF Graduation Popover
          routePopoverOpen
            ? h(
                "div",
                {
                  "data-testid": "routing-mode-toggle",
                  style: {
                    position: "absolute",
                    top: 40,
                    left: 0,
                    width: 312,
                    background: T.popover,
                    border: `1px solid ${T.borderStrong}`,
                    borderRadius: 12,
                    boxShadow: T.shadowPanel,
                    padding: 6,
                    zIndex: 60,
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                  },
                },
                h("div", { style: { padding: "5px 8px 4px 8px", fontSize: 10.5, fontWeight: 600, color: T.meta, textTransform: "uppercase", letterSpacing: "0.04em" } }, "Routing Mode"),
                ...ROUTING_MODES.map((m) => {
                  const isSel = pluginState.config.routingMode === m.id;
                  return h(
                    "button",
                    {
                      key: m.id,
                      "data-testid": `mode-${m.id}`,
                      type: "button",
                      onClick: () => switchRoutingMode(m.id),
                      style: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        width: "100%",
                        textAlign: "left",
                        padding: "7px 9px",
                        border: "none",
                        borderRadius: T.rControl,
                        background: isSel ? T.selected : "transparent",
                        color: T.text,
                        cursor: "pointer",
                      },
                    },
                    h(
                      "div",
                      null,
                      h("div", { style: { fontSize: 12.5, fontWeight: isSel ? 600 : 500 } }, m.label),
                      h("div", { style: { fontSize: 11, color: T.meta } }, m.hint),
                    ),
                    isSel ? h("span", { style: { color: T.text } }, h(IconCheck, { size: 13 })) : null,
                  );
                }),
                Array.isArray(routerStatus?.backends) && routerStatus.backends.length > 0
                  ? h(
                      "div",
                      { "data-testid": "backends-strip", style: { marginTop: 4, paddingTop: 6, borderTop: `1px solid ${T.border}`, display: "flex", flexDirection: "column", gap: 3 } },
                      h("div", { style: { padding: "2px 8px", fontSize: 10.5, fontWeight: 600, color: T.meta, textTransform: "uppercase", letterSpacing: "0.04em" } }, "Backends"),
                      ...routerStatus.backends.map((b) =>
                        h(
                          "div",
                          {
                            key: b.id,
                            style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 8px", fontSize: 11.5, color: b.healthy ? T.subtle : T.meta },
                          },
                          h(
                            "span",
                            { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
                            h("span", { style: { width: 6, height: 6, borderRadius: "50%", background: b.healthy ? T.online : T.borderStrong } }),
                            b.label || b.id,
                          ),
                          h("span", { style: { fontFamily: T.mono, fontSize: 11, ...T.num } }, `${b.cost_sats ?? b.spot_sats ?? 0} sats`),
                        ),
                      ),
                    )
                  : null,
                h(
                  "div",
                  { style: { marginTop: 4, paddingTop: 6, borderTop: `1px solid ${T.border}`, display: "flex", flexDirection: "column", gap: 3 } },
                  h(GhostBtn, { testId: "explain-route-btn", onClick: runExplainRoute, style: { justifyContent: "flex-start", width: "100%" } }, "Explain Route (0 tokens)"),
                  h(
                    GhostBtn,
                    {
                      testId: "popover-run-local-cta",
                      onClick: () => {
                        setRoutePopoverOpen(false);
                        setPluginState({ localGuideModel: activeHf.id });
                      },
                      style: { justifyContent: "space-between", width: "100%", color: T.text },
                    },
                    h("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 } }, h(IconTerminal, { size: 13 }), "Run Locally ($0 on HF)"),
                    h("span", { style: { fontSize: 10.5, color: T.online } }, "0 sats"),
                  ),
                ),
              )
            : null,
        ),

        // Right: Quiet Monochrome Icon Controls (Wallet, Actions Cmd+K, Approvals only when pending > 0)
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 4 } },
          pendingCount > 0
            ? h(
                GhostBtn,
                {
                  testId: "nav-tab-approvals",
                  onClick: () => {
                    setPaletteMode("approvals");
                    setPaletteOpen(true);
                  },
                  style: { color: T.warning, background: T.warningBg, border: `1px solid ${T.warningBorder}` },
                },
                h(IconShield, { size: 13 }),
                h("span", { style: T.num }, `Approvals (${pendingCount})`),
              )
            : null,
          h(
            GhostBtn,
            {
              testId: "open-wallet-drawer",
              onClick: () => {
                setRoutePopoverOpen(false);
                setComposerMenuOpen(false);
                setWalletOpen(true);
              },
            },
            h(IconWallet, { size: 14 }),
            h("span", null, "Wallet"),
          ),
          h(
            GhostBtn,
            {
              testId: "nav-tab-explorer",
              onClick: () => {
                setRoutePopoverOpen(false);
                setComposerMenuOpen(false);
                setPaletteMode("actions");
                setPaletteOpen(true);
              },
            },
            h(IconCommand, { size: 14 }),
            h("span", null, "Actions"),
            h(
              "kbd",
              {
                style: {
                  fontSize: 10,
                  fontFamily: T.sans,
                  color: T.meta,
                  background: T.control,
                  border: `1px solid ${T.border}`,
                  borderRadius: 4,
                  padding: "1px 4px",
                  lineHeight: 1.2,
                },
              },
              "⌘K",
            ),
          ),
        ),
      ),

      // Main Centered Editorial Chat Canvas
      h(
        "main",
        {
          ref: scrollRef,
          onClick: () => {
            if (routePopoverOpen) setRoutePopoverOpen(false);
            if (composerMenuOpen) setComposerMenuOpen(false);
          },
          style: {
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            padding: "24px 18px 16px 18px",
            display: "flex",
            flexDirection: "column",
          },
        },
        h(
          "div",
          {
            style: {
              width: "100%",
              maxWidth: 720,
              margin: messages.length === 0 ? "auto" : "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            },
          },
          // Calm Empty State + Prominent Quiet HF Local Graduation Chip
          messages.length === 0
            ? h(
                "div",
                {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    gap: 16,
                    padding: "20px 0 12px 0",
                  },
                },
                h(
                  "div",
                  {
                    style: {
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      border: `1px solid ${T.border}`,
                      background: T.inset,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: T.text,
                    },
                  },
                  h(
                    "svg",
                    { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7 },
                    h("circle", { cx: 12, cy: 12, r: 8.5 }),
                    h("path", { d: "M9.5 8.5h3.5a2 2 0 0 1 0 4H9.5m0-4v7m0-3.5h4a2 2 0 0 1 0 4H9.5M11 6.5v2m0 7v2" }),
                  ),
                ),
                h(
                  "div",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  h("h1", { style: { margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: "-0.025em", color: T.text } }, "aichat.fyi"),
                  h(
                    "p",
                    { style: { margin: 0, fontSize: 12.5, color: T.meta, ...T.num } },
                    `${activeModelShort} · ${isLocalMode ? "Local 0 sats" : "Free PoW · 0 sats"} · p4i ${spotSats} sats · ${totalActions} actions`,
                  ),
                ),
                // Empty-State Quick Chips (Including Run Locally $0 on HF!)
                h(
                  "div",
                  { style: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6 } },
                  h(
                    SubtleBtn,
                    {
                      testId: "empty-run-local-cta",
                      onClick: () => setPluginState({ localGuideModel: activeHf.id }),
                      style: { borderRadius: T.rPill, fontSize: 12, padding: "5px 12px" },
                    },
                    h(IconTerminal, { size: 13 }),
                    "Run Locally ($0 on HF)",
                  ),
                  h(
                    "a",
                    {
                      "data-testid": "empty-hf-link",
                      href: activeHf.hfUrl,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      style: {
                        display: "inline-flex",
                        alignItems: "center",
                        padding: "5px 12px",
                        borderRadius: T.rPill,
                        border: `1px solid ${T.border}`,
                        background: "transparent",
                        color: T.subtle,
                        fontSize: 12,
                        textDecoration: "none",
                      },
                    },
                    "huggingface.co/staccs",
                  ),
                  h(
                    SubtleBtn,
                    {
                      onClick: () => {
                        setPaletteMode("actions");
                        setPaletteOpen(true);
                      },
                      style: { borderRadius: T.rPill, fontSize: 12, padding: "5px 12px", background: "transparent", color: T.subtle },
                    },
                    "Explore 156 Actions",
                  ),
                ),
                h(
                  "div",
                  {
                    style: {
                      width: "100%",
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                      gap: 8,
                      marginTop: 4,
                    },
                  },
                  ...STARTER_PROMPTS.map((item, idx) =>
                    h(
                      "button",
                      {
                        key: item.title,
                        type: "button",
                        onMouseEnter: () => setHoveredPrompt(idx),
                        onMouseLeave: () => setHoveredPrompt(-1),
                        onClick: () => sendMessage(item.prompt),
                        style: {
                          textAlign: "left",
                          background: hoveredPrompt === idx ? T.control : "transparent",
                          color: T.text,
                          border: `1px solid ${hoveredPrompt === idx ? T.borderStrong : T.border}`,
                          borderRadius: 12,
                          padding: "11px 14px",
                          cursor: "pointer",
                          transition: "background 120ms ease, border-color 120ms ease",
                          display: "flex",
                          flexDirection: "column",
                          gap: 3,
                        },
                      },
                      h("span", { style: { fontSize: 12.5, fontWeight: 500, color: T.text } }, item.title),
                      h("span", { style: { fontSize: 12, color: T.meta, lineHeight: 1.4 } }, item.prompt),
                    ),
                  ),
                ),
              )
            : null,

          // Conversation Messages (Right-aligned Buzz user bubbles; clean full-width editorial assistant prose)
          ...messages.map((msg) => {
            const isUser = msg.role === "user";
            if (isUser) {
              return h(
                "div",
                { key: msg.id, "data-testid": "msg-user", style: { display: "flex", justifyContent: "flex-end" } },
                h(
                  "div",
                  {
                    style: {
                      maxWidth: "78%",
                      background: T.userBubble,
                      color: T.text,
                      borderRadius: "18px 18px 4px 18px",
                      padding: "10px 15px",
                      fontSize: 14,
                      lineHeight: 1.52,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    },
                  },
                  msg.content,
                ),
              );
            }

            const rc = msg.meta ? railCaption(msg.meta.rail || msg.meta.route) : null;
            const msgHf = msg.meta ? resolveHfModelInfo(msg.meta.model, msg.meta) : null;
            const whyOpen = Boolean(expandedWhy[msg.id]);
            const captionParts = msg.meta
              ? [
                  shortModelLabel(msg.meta.model || msg.meta.route),
                  rc.label,
                  formatSats(msg.meta.cost_sats ?? 0),
                  ...(msg.meta.tok_per_sec ? [`${msg.meta.tok_per_sec} t/s`] : msg.meta.elapsed_ms ? [`${msg.meta.elapsed_ms} ms`] : []),
                ]
              : [];

            return h(
              "article",
              { key: msg.id, "data-testid": "msg-assistant", style: { display: "flex", flexDirection: "column", gap: 8, padding: "2px 0" } },
              msg.content
                ? h(MessageMarkdown, { content: msg.content })
                : msg.streaming
                  ? h("div", { style: { fontSize: 13.5, color: T.meta } }, "Thinking...")
                  : null,
              Array.isArray(msg.toolCalls) && msg.toolCalls.length > 0
                ? h(
                    "div",
                    { style: { display: "flex", flexDirection: "column", gap: 4 } },
                    ...msg.toolCalls.map((tc) =>
                      h(
                        "div",
                        {
                          key: tc.id,
                          style: { background: T.inset, border: `1px solid ${T.border}`, borderRadius: T.rControl, padding: "6px 10px", fontFamily: T.mono, fontSize: 11.5, color: T.subtle },
                        },
                        `tool ${tc.name}(${tc.arguments || "{}"})`,
                      ),
                    ),
                  )
                : null,
              msg.meta
                ? h(
                    "div",
                    { style: { display: "flex", flexDirection: "column", gap: 6, marginTop: 2 } },
                    h(
                      "div",
                      { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" } },
                      h(
                        "button",
                        {
                          "data-testid": "route-badge",
                          type: "button",
                          onClick: () => setExpandedWhy((p) => ({ ...p, [msg.id]: !p[msg.id] })),
                          style: {
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            background: "transparent",
                            border: "none",
                            padding: "2px 0",
                            fontSize: 11.5,
                            color: T.meta,
                            cursor: "pointer",
                            fontFamily: T.sans,
                            ...T.num,
                          },
                        },
                        h("span", { style: { width: 6, height: 6, borderRadius: "50%", background: rc.dot, display: "inline-block" } }),
                        h("span", null, captionParts.join(" · ")),
                      ),
                      h(
                        "button",
                        {
                          "data-testid": "msg-run-local-btn",
                          type: "button",
                          onClick: () => setPluginState({ localGuideModel: msgHf.id }),
                          style: {
                            background: "transparent",
                            border: "none",
                            padding: "2px 0",
                            fontSize: 11.5,
                            color: T.subtle,
                            cursor: "pointer",
                            textDecoration: "underline",
                            fontFamily: T.sans,
                          },
                        },
                        "Run locally ($0 on HF)",
                      ),
                    ),
                    whyOpen
                      ? h(
                          "div",
                          {
                            "data-testid": "route-receipt-drawer",
                            style: {
                              fontSize: 11,
                              color: T.meta,
                              background: T.inset,
                              border: `1px solid ${T.border}`,
                              borderRadius: T.rControl,
                              padding: "9px 11px",
                              display: "flex",
                              flexDirection: "column",
                              gap: 6,
                            },
                          },
                          h(
                            "div",
                            { style: { fontFamily: T.mono, lineHeight: 1.45 } },
                            `route=${msg.meta.route} · model=${msg.meta.model || "-"} · rail=${msg.meta.rail} · cost=${msg.meta.cost_sats ?? 0} sats · receipt=${msg.meta.receipt_id || "-"}`,
                          ),
                          h(
                            "div",
                            { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", borderTop: `1px solid ${T.border}`, paddingTop: 6 } },
                            h(
                              "a",
                              {
                                href: msgHf.hfUrl,
                                target: "_blank",
                                rel: "noopener noreferrer",
                                style: { color: T.text, fontFamily: T.mono, textDecoration: "underline" },
                              },
                              msgHf.hfUrl.replace("https://", ""),
                            ),
                            h(CopyButton, { text: msgHf.localCmd, label: `Copy: ${msgHf.localCmd.slice(0, 28)}...`, compact: true }),
                          ),
                        )
                      : null,
                  )
                : null,
            );
          }),
        ),
      ),

      // Native Buzz Floating Composer Pill (Centered max-width: 720px)
      h(
        "footer",
        {
          style: {
            flexShrink: 0,
            padding: "6px 18px 18px 18px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          },
        },
        explainPreview
          ? h(
              "div",
              {
                "data-testid": "route-explain-preview",
                style: {
                  width: "100%",
                  maxWidth: 720,
                  padding: "8px 12px",
                  background: T.inset,
                  border: `1px solid ${T.border}`,
                  borderRadius: 10,
                  fontSize: 12,
                  color: T.subtle,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  ...T.num,
                },
              },
              h("span", null, `Preview: ${explainPreview.route} -> ${shortModelLabel(explainPreview.model)} · ${formatSats(explainPreview.estimated_cost_sats ?? 0)} · ${explainPreview.reason}`),
              h(GhostBtn, { onClick: () => setExplainPreview(null), style: { height: 24, padding: "0 6px" } }, h(IconClose, { size: 12 })),
            )
          : null,
        chatError ? h("div", { style: { width: "100%", maxWidth: 720, fontSize: 12, color: T.danger, padding: "0 6px" } }, chatError) : null,

        h(
          "div",
          {
            style: {
              width: "100%",
              maxWidth: 720,
              background: T.composer,
              border: `1px solid ${T.borderStrong}`,
              borderRadius: 20,
              boxShadow: T.shadowSm,
              padding: "11px 12px 9px 15px",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              position: "relative",
            },
          },
          h("textarea", {
            ref: textareaRef,
            "data-testid": "chat-input",
            rows: 1,
            placeholder: "Message aichat.fyi...",
            value: input,
            onChange: (e) => setInput(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            },
            style: {
              width: "100%",
              boxSizing: "border-box",
              border: "none",
              outline: "none",
              resize: "none",
              background: "transparent",
              color: T.text,
              fontSize: 14,
              lineHeight: 1.5,
              minHeight: 24,
              maxHeight: 180,
              fontFamily: T.sans,
            },
          }),
          h(
            "div",
            { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } },
            h(
              "div",
              { style: { display: "flex", alignItems: "center", gap: 4, position: "relative" } },
              h(
                GhostBtn,
                {
                  ariaLabel: "Attach card or turn options",
                  active: composerMenuOpen,
                  onClick: () => {
                    setRoutePopoverOpen(false);
                    setComposerMenuOpen((v) => !v);
                  },
                  style: { width: 28, height: 28, padding: 0, borderRadius: T.rPill },
                },
                h(IconPlus, { size: 15 }),
              ),
              h(
                GhostBtn,
                {
                  onClick: () => {
                    setComposerMenuOpen(false);
                    setRoutePopoverOpen((v) => !v);
                  },
                  style: { height: 26, fontSize: 11.5, padding: "0 8px", color: T.meta, borderRadius: T.rPill },
                },
                turnMaxSats.trim() ? `${activeModeObj.label} · max ${turnMaxSats} sats` : activeModeObj.label,
              ),

              composerMenuOpen
                ? h(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        bottom: 38,
                        left: 0,
                        width: 268,
                        background: T.popover,
                        border: `1px solid ${T.borderStrong}`,
                        borderRadius: 12,
                        boxShadow: T.shadowPanel,
                        padding: 8,
                        zIndex: 60,
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                      },
                    },
                    h(
                      GhostBtn,
                      {
                        onClick: async () => {
                          try {
                            const d = await apiRequest("GET", "/aichat/wallet/deposit-btc");
                            insertSpecialCard("aichat-btc-qr", d.data || {});
                          } catch (e) {
                            setChatError(e instanceof Error ? e.message : String(e));
                          }
                        },
                        style: { justifyContent: "flex-start", width: "100%" },
                      },
                      "Insert BTC QR Card",
                    ),
                    h(
                      GhostBtn,
                      {
                        onClick: () =>
                          insertSpecialCard("aichat-market", {
                            ...(walletSummary?.infer_market || { spot_sats: 25, active_asks: 0, idle_slots: 4 }),
                            vault_reserves_btc_sats: walletSummary?.vault_reserves_btc_sats ?? 0,
                          }),
                        style: { justifyContent: "flex-start", width: "100%" },
                      },
                      "Insert Market Card",
                    ),
                    h(GhostBtn, { onClick: runExplainRoute, style: { justifyContent: "flex-start", width: "100%" } }, "Explain Route (0 tokens)"),
                    h(
                      GhostBtn,
                      {
                        onClick: () => {
                          setComposerMenuOpen(false);
                          setPluginState({ localGuideModel: activeHf.id });
                        },
                        style: { justifyContent: "flex-start", width: "100%" },
                      },
                      "Run Locally ($0 on HF)",
                    ),
                    h(
                      "div",
                      { style: { borderTop: `1px solid ${T.border}`, paddingTop: 6, display: "flex", flexDirection: "column", gap: 6 } },
                      h(
                        "label",
                        { style: { fontSize: 11, color: T.meta, display: "flex", flexDirection: "column", gap: 3, padding: "0 4px" } },
                        "Model",
                        h(
                          "select",
                          {
                            "aria-label": "Model selector",
                            value: selectedModel,
                            onChange: (e) => setSelectedModel(e.target.value),
                            style: { background: T.inset, color: T.text, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 6px", fontSize: 11.5 },
                          },
                          h("option", { value: "aichat-auto" }, "aichat-auto"),
                          h("option", { value: "aichat-free-pow" }, "aichat-free-pow"),
                          h("option", { value: "aichat-btc-best" }, "aichat-btc-best"),
                          h("option", { value: "aichat-local-free" }, "aichat-local-free"),
                          ...HERO_HF_MODELS.map((m) => h("option", { key: m.id, value: m.id }, m.id)),
                          ...models
                            .filter((m) => !["aichat-auto", "aichat-local-free", "aichat-free-pow", "aichat-btc-best"].includes(m.id) && !HERO_HF_MODELS.some((x) => x.id === m.id))
                            .map((m) => h("option", { key: m.id, value: m.id }, m.id)),
                        ),
                      ),
                      h(
                        "label",
                        { style: { fontSize: 11, color: T.meta, display: "flex", flexDirection: "column", gap: 3, padding: "0 4px" } },
                        "Turn Max Sats",
                        h("input", {
                          type: "number",
                          min: 0,
                          placeholder: "Default cap",
                          value: turnMaxSats,
                          onChange: (e) => setTurnMaxSats(e.target.value),
                          style: { background: T.inset, color: T.text, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 6px", fontSize: 11.5, fontFamily: T.mono },
                        }),
                      ),
                    ),
                  )
                : null,
            ),

            streaming
              ? h(
                  "button",
                  {
                    "data-testid": "chat-stop-btn",
                    type: "button",
                    "aria-label": "Stop",
                    onClick: stopStream,
                    style: {
                      height: 30,
                      padding: "0 12px",
                      borderRadius: T.rPill,
                      border: `1px solid ${T.borderStrong}`,
                      background: T.control,
                      color: T.text,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: "pointer",
                    },
                  },
                  h(IconStop, { size: 11 }),
                  "Stop",
                )
              : h(
                  "button",
                  {
                    "data-testid": "chat-send-btn",
                    type: "button",
                    "aria-label": "Send message",
                    disabled: !input.trim(),
                    onClick: () => sendMessage(),
                    style: {
                      width: 30,
                      height: 30,
                      borderRadius: T.rPill,
                      border: "none",
                      background: input.trim() ? T.inverseBg : T.control,
                      color: input.trim() ? T.inverseFg : T.meta,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: input.trim() ? "pointer" : "default",
                      transition: "background 120ms ease, color 120ms ease",
                    },
                  },
                  h(IconArrowUp, { size: 15 }),
                ),
          ),
        ),
      ),

      // Overlays: Wallet Sheet, Cmd+K Command Palette, HF Local Guide, 402 Dual-Door Modal, Approval Modal
      h(BtcWalletDrawer, {
        open: walletOpen,
        currentModel: activeModelId,
        onClose: () => setWalletOpen(false),
        onInsertCard: insertSpecialCard,
        onOpenLocalGuide: (m) => setPluginState({ localGuideModel: m }),
      }),
      h(CommandPaletteOverlay, {
        open: paletteOpen,
        initialMode: paletteMode,
        pendingCount,
        onClose: () => setPaletteOpen(false),
        onRequireApproval: (ap) => setPluginState({ activeApproval: ap, approvalsVersion: state.approvalsVersion + 1 }),
        onSendResultToChat: (actionName, resObj) => {
          const fence = `Action \`${actionName}\`:\n\`\`\`json\n${JSON.stringify(resObj, null, 2)}\n\`\`\``;
          setMessages((prev) => [
            ...prev,
            {
              id: `act_${Date.now()}`,
              role: "assistant",
              content: fence,
              meta: { route: "aichat_exec", model: actionName, rail: "local_free", cost_sats: 0, reason: `Executed ${actionName}` },
            },
          ]);
        },
      }),
      h(LocalHfGraduationModal, {
        modelHint: pluginState.localGuideModel,
        onClose: () => setPluginState({ localGuideModel: null }),
        onEnableLocal: enableLocalRunnerNow,
      }),
      h(PaymentRequiredModal, {
        payment: pluginState.activePayment402,
        onClose: () => setPluginState({ activePayment402: null }),
        onRetryPaid: (tok, mac) => {
          const saved = pending402TurnRef.current;
          if (saved && saved.payload) {
            pending402TurnRef.current = null;
            sendMessage("", { payload: saved.payload, paymentToken: tok, macaroon: mac || saved.macaroon || "" });
          }
        },
        onEnableLocal: enableLocalRunnerNow,
      }),
      h(ApprovalModal, {
        approval: pluginState.activeApproval,
        onClose: () => setPluginState({ activeApproval: null }),
        onResolved: () => refreshTelemetry(),
        onReplayPaidTurn: (approvalId) => {
          const saved = pendingPaidTurnRef.current;
          if (saved && saved.approvalId === approvalId) {
            pendingPaidTurnRef.current = null;
            sendMessage("", saved);
          }
        },
      }),
    );
  }

  // ==========================================================================
  // Settings Card (Remote-First + Opt-In Local qwencoin run Toggle, Zero Hardcodes)
  // ==========================================================================

  function SettingsCard() {
    const pluginState = usePluginState();
    const cfg = pluginState.config;
    const [routerUrl, setRouterUrl] = useState(cfg.routerUrl);
    const [localEnabled, setLocalEnabled] = useState(Boolean(cfg.localRunnerEnabled));
    const [localUrl, setLocalUrl] = useState(cfg.localRunnerUrl);
    const [mode, setMode] = useState(cfg.routingMode);
    const [autoCap, setAutoCap] = useState(String(cfg.autoCapSats));
    const [capSats, setCapSats] = useState(String(cfg.capSats));
    const [defaultMax, setDefaultMax] = useState(String(cfg.defaultMaxSats));
    const [peersJson, setPeersJson] = useState(JSON.stringify(cfg.lanPeers || [], null, 2));
    const [remoteUrl, setRemoteUrl] = useState(cfg.remoteOpenaiUrl || "");
    const [remoteModel, setRemoteModel] = useState(cfg.remoteOpenaiModel || "");
    const [remoteCost, setRemoteCost] = useState(String(cfg.remoteOpenaiCostSats ?? 25));
    const [status, setStatus] = useState("");
    const [err, setErr] = useState("");

    const saveSettings = async () => {
      setStatus("");
      setErr("");
      const parsedPeers = safeJsonParse(peersJson);
      if (!Array.isArray(parsedPeers)) {
        setErr("LAN peers must be a JSON array of { id, url } objects.");
        return;
      }
      const next = updateConfig({
        routerUrl,
        localRunnerEnabled: localEnabled,
        localRunnerUrl: localUrl,
        routingMode: mode,
        autoCapSats: Math.max(0, parseInt(autoCap, 10) || 0),
        capSats: Math.max(0, parseInt(capSats, 10) || 0),
        defaultMaxSats: Math.max(0, parseInt(defaultMax, 10) || 0),
        lanPeers: parsedPeers,
        remoteOpenaiUrl: remoteUrl.trim(),
        remoteOpenaiModel: remoteModel.trim(),
        remoteOpenaiCostSats: Math.max(0, parseInt(remoteCost, 10) || 0),
      });
      const targetBase = next.localRunnerEnabled ? next.localRunnerUrl : next.routerUrl;
      try {
        await apiRequest(
          "POST",
          "/aichat/router/config",
          {
            mode: next.routingMode,
            auto_cap_sats: next.autoCapSats,
            default_max_sats: next.defaultMaxSats,
            lan_peers: next.lanPeers,
            remote_openai: next.remoteOpenaiUrl
              ? { url: next.remoteOpenaiUrl, model: next.remoteOpenaiModel, cost_sats: next.remoteOpenaiCostSats }
              : { url: "", model: "", cost_sats: next.remoteOpenaiCostSats },
          },
          null,
          { baseUrl: targetBase },
        );
        await apiRequest(
          "POST",
          "/aichat/wallet/cap",
          { cap_sats: next.capSats, auto_cap_sats: next.autoCapSats },
          null,
          { baseUrl: targetBase },
        );
        setStatus(`Saved and synced with ${targetBase}.`);
      } catch {
        setStatus(`Saved locally (active target: ${targetBase}).`);
      }
    };

    const testHealth = async () => {
      setStatus("");
      setErr("");
      const targetBase = localEnabled ? localUrl : routerUrl;
      try {
        const res = await apiRequest("GET", "/health", null, null, { baseUrl: targetBase });
        if (res.data && res.data.ok) {
          setStatus(`Connected: ${res.data.service || targetBase} · ${res.data.catalog_total || 156} actions`);
        } else {
          const pub = await apiRequest("GET", "/infer/market.json", null, null, { baseUrl: targetBase });
          if (pub.data && pub.data.spot_sats !== undefined) {
            setStatus(`Connected to ${targetBase} (p4i/v2 spot ${pub.data.spot_sats} sats)`);
          } else {
            setErr(`Unexpected response from ${targetBase}: HTTP ${res.status}`);
          }
        }
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      }
    };

    const fieldStyle = {
      background: T.inset,
      color: T.text,
      border: `1px solid ${T.border}`,
      borderRadius: T.rControl,
      padding: "7px 10px",
      fontSize: 12.5,
      width: "100%",
      boxSizing: "border-box",
      fontFamily: T.mono,
    };

    return h(
      "div",
      {
        "data-testid": "aichat-settings-card",
        className: "ui-card",
        style: {
          padding: "var(--space-panel-inset, 18px)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          color: T.text,
          fontFamily: T.sans,
          background: T.canvas,
        },
      },
      h(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 } },
        h("strong", { style: { fontSize: 15, fontWeight: 600 } }, "aichat.fyi Smart Router"),
        h(Tag, { text: "Remote-First WSS · 0 keys in JS", tone: "online" }),
      ),
      h(
        "label",
        { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
        "Hosted Gateway URL (default https://aichat.fyi with native wss:// streaming)",
        h("input", { type: "text", value: routerUrl, onChange: (e) => setRouterUrl(e.target.value), style: fieldStyle }),
      ),
      h(
        "div",
        {
          style: {
            background: T.inset,
            border: `1px solid ${T.border}`,
            borderRadius: T.rPanel,
            padding: 12,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          },
        },
        h(
          "label",
          { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 600, cursor: "pointer" } },
          h("input", {
            "data-testid": "settings-local-toggle",
            type: "checkbox",
            checked: localEnabled,
            onChange: (e) => setLocalEnabled(e.target.checked),
          }),
          "Opt-in: Connect to local qwencoin run ($0 local Hugging Face models)",
        ),
        h(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
          "Local qwencoin run URL",
          h("input", { type: "text", placeholder: "http://127.0.0.1:8089", value: localUrl, onChange: (e) => setLocalUrl(e.target.value), style: fieldStyle }),
        ),
        h(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", fontSize: 11.5, color: T.meta } },
          h("span", null, "Start locally in 1 command (auto-pulls verified Qwencoin GGUF from huggingface.co/staccs):"),
          h(CopyButton, { text: HERO_HF_MODELS[0].localCmd, label: "Copy uvx qwencoin run", compact: true }),
        ),
      ),
      h(
        "div",
        { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 } },
        h(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
          "Routing Mode",
          h(
            "select",
            { value: mode, onChange: (e) => setMode(e.target.value), style: fieldStyle },
            ...ROUTING_MODES.map((m) => h("option", { key: m.id, value: m.id }, `${m.label} (${m.id})`)),
          ),
        ),
        h(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
          "Auto-Cap (sats)",
          h("input", { type: "number", value: autoCap, onChange: (e) => setAutoCap(e.target.value), style: fieldStyle }),
        ),
        h(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
          "Session Cap (sats)",
          h("input", { type: "number", value: capSats, onChange: (e) => setCapSats(e.target.value), style: fieldStyle }),
        ),
        h(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
          "Default Turn Max (sats)",
          h("input", { type: "number", value: defaultMax, onChange: (e) => setDefaultMax(e.target.value), style: fieldStyle }),
        ),
      ),
      h(
        "label",
        { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
        "Optional LAN Peers (JSON array of { id, url })",
        h("textarea", { rows: 2, placeholder: '[{"id": "lan_gpu", "url": "http://10.0.0.10:8089"}]', value: peersJson, onChange: (e) => setPeersJson(e.target.value), style: fieldStyle }),
      ),
      h(
        "div",
        { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 } },
        h(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
          "Optional Remote OpenAI/BTC URL",
          h("input", { type: "text", placeholder: "https://...", value: remoteUrl, onChange: (e) => setRemoteUrl(e.target.value), style: fieldStyle }),
        ),
        h(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
          "Remote Model ID",
          h("input", { type: "text", placeholder: "model id", value: remoteModel, onChange: (e) => setRemoteModel(e.target.value), style: fieldStyle }),
        ),
        h(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: T.subtle } },
          "Remote Cost (sats)",
          h("input", { type: "number", value: remoteCost, onChange: (e) => setRemoteCost(e.target.value), style: fieldStyle }),
        ),
      ),
      h(
        "div",
        { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
        h(SubtleBtn, { testId: "settings-save-btn", primary: true, onClick: saveSettings }, "Save Configuration"),
        h(SubtleBtn, { testId: "settings-test-btn", onClick: testHealth }, "Test Connection"),
      ),
      status ? h("div", { style: { fontSize: 12, color: T.online } }, status) : null,
      err ? h("div", { style: { fontSize: 12, color: T.danger } }, err) : null,
    );
  }

  // ==========================================================================
  // Side Panel for aichat.fyi Links
  // ==========================================================================

  function AichatLinkPanel({ target }) {
    if (ctx.panels && typeof ctx.panels.useTabTitle === "function") {
      ctx.panels.useTabTitle("aichat.fyi");
    }
    return h(
      "div",
      { style: { padding: "var(--space-panel-inset, 14px)", display: "flex", flexDirection: "column", gap: 12, color: T.text, fontFamily: T.sans } },
      h("strong", { style: { fontSize: 14, fontWeight: 600 } }, "aichat.fyi"),
      h("code", { style: { fontFamily: T.mono, fontSize: 11.5, color: T.subtle, wordBreak: "break-all" } }, String(target || "https://aichat.fyi")),
      h(MarketCard, { code: "{}" }),
    );
  }

  // ==========================================================================
  // 1. Register Primary Page & Side Panel
  // ==========================================================================

  ctx.pages.register({
    id: "aichat-studio",
    title: "aichat.fyi",
    primary: true,
    layout: "workspace",
    component: PrimaryStudioPage,
  });

  if (ctx.panels && typeof ctx.panels.register === "function") {
    ctx.panels.register({
      id: "aichat-link-panel",
      title: "aichat.fyi",
      matches: (target) => typeof target === "string" && target.toLowerCase().includes("aichat.fyi"),
      component: AichatLinkPanel,
    });
  }

  // ==========================================================================
  // 2. Register Native Solo Agent Harness ("StaccBuzz AI")
  // ==========================================================================

  ctx.agents.register({
    id: "stacc-aichat",
    title: "StaccBuzz AI",
    description: "Remote-first BTC and free-PoW AI agent powered by aichat.fyi and optional local qwencoin run models from huggingface.co/staccs.",
    defaults: () => ({
      config: {
        routerUrl: getActiveBaseUrl(),
        routingMode: state.config.routingMode,
        maxSats: state.config.defaultMaxSats,
      },
    }),
    timeoutMs: 120000,
    models: async () => {
      const fallback = [
        { id: "aichat-auto", label: "Auto Smart Router (Free PoW / Local -> BTC)" },
        { id: "aichat-free-pow", label: "Free x402-qwork PoW (0 sats)" },
        { id: "aichat-btc-best", label: "BTC Best Capable" },
        { id: "aichat-local-free", label: "Local qwencoin run (0 sats)" },
        ...HERO_HF_MODELS.map((m) => ({ id: m.id, label: m.label })),
      ];
      try {
        const res = await apiRequest("GET", "/v1/models");
        if (res.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
          return {
            current: "aichat-auto",
            models: res.data.data.map((m) => ({ id: m.id, label: m.id })),
          };
        }
      } catch {
        // Offline fallback list.
      }
      return { current: "aichat-auto", models: fallback };
    },
    run: async (delivery) => {
      const prompt = extractTriggerText(delivery);
      if (!prompt) return;
      const cfg = delivery.config || {};
      const baseUrl = getActiveBaseUrl(cfg.routerUrl);
      const routingMode = cfg.routingMode || state.config.routingMode || "auto";
      const maxSats = cfg.maxSats ?? state.config.defaultMaxSats;
      const powStamp =
        !state.config.localRunnerEnabled && routingMode !== "btc_best"
          ? await fetchHostedPowStamp(baseUrl, delivery.signal)
          : null;

      const res = await apiRequest(
        "POST",
        "/v1/chat/completions",
        {
          model: "aichat-auto",
          routing_mode: routingMode,
          max_sats: maxSats,
          ...(powStamp ? { pow: powStamp } : {}),
          stream: false,
          messages: [{ role: "user", content: prompt }],
        },
        {
          "X-Aichat-Mode": routingMode,
          "X-Aichat-Max-Sats": String(maxSats),
          ...(powStamp ? { "X-Qwencoin-Work": `${powStamp.challenge}:${powStamp.nonce}` } : {}),
        },
        { baseUrl, signal: delivery.signal },
      );

      let replyText = "";
      if (res.status === 402 || res.data?.type === "payment_required") {
        const p402 = normalizePayment402(res.data, "aichat-auto", res.raw);
        setPluginState({ activePayment402: p402 });
        replyText =
          "Hosted turn requires sats or you can run this exact model locally for $0 via Hugging Face:\n\n```aichat-payment\n" +
          JSON.stringify(p402, null, 2) +
          "\n```";
      } else if (res.status === 202 || res.data?.status === "approval_required") {
        setPluginState({ activeApproval: res.data, approvalsVersion: state.approvalsVersion + 1 });
        replyText =
          "Explicit approval required before executing this paid BTC or write turn:\n\n```aichat-approval\n" +
          JSON.stringify(res.data, null, 2) +
          "\n```";
      } else {
        const content = res.data?.choices?.[0]?.message?.content || res.raw || "(empty response)";
        const hdrMeta = extractRouteMetaFromHeaders(res.headers);
        const qwMeta = res.data?.qwencoin?.receipt
          ? {
              ...(hdrMeta || {}),
              ...res.data.qwencoin.receipt,
              hf_repo: res.data.qwencoin.hf_repo || hdrMeta?.hf_repo,
              local_cmd: res.data.qwencoin.local_cmd || hdrMeta?.local_cmd,
            }
          : hdrMeta;
        replyText = qwMeta
          ? `${content}\n\n\`\`\`aichat-route-receipt\n${JSON.stringify(qwMeta, null, 2)}\n\`\`\``
          : content;
      }

      const channelId = delivery.channelId || delivery.conversation?.channelId || "";
      const tags = [];
      if (channelId) tags.push(["h", channelId]);
      if (delivery.trigger?.event?.id) tags.push(["e", delivery.trigger.event.id, "", "reply"]);
      if (delivery.agent?.owner) tags.push(["p", delivery.agent.owner]);

      if (delivery.agent && typeof delivery.agent.publish === "function") {
        await delivery.agent.publish({ kind: 9, content: replyText, tags });
      }
    },
  });

  // ==========================================================================
  // 3. Cross-Agent Tools (Goose, Claude, Codex, Pi) + Concise Instructions
  // ==========================================================================

  ctx.agents.addTool({
    name: "aichat_catalog",
    description: "List or search all 156 aichat.fyi actions across 9 domains (Pay4Inference, x402/zkapi, 21 Weight Circuits, Graph Social, Ord Explorer, Hashfun, Exchange CLOB/Perps, 11x11 DEX AMM/HTLC, E2EE/Tor).",
    inputSchema: {
      type: "object",
      properties: {
        domain: { type: "string", description: "Optional domain id (e.g. pay4inference, weight_circuits, graph_social, dex_amm_otc_swaps)." },
        access: { type: "string", enum: ["read_only", "write"], description: "Filter by read_only or write." },
        q: { type: "string", description: "Substring search query." },
      },
      additionalProperties: false,
    },
    call: async (a, b, c) => {
      const args = resolveToolArgs(a, b, c);
      const qs = new URLSearchParams();
      if (args.domain) qs.set("domain", String(args.domain));
      if (args.access) qs.set("access", String(args.access));
      if (args.q) qs.set("q", String(args.q));
      const suffix = qs.toString() ? `?${qs.toString()}` : "";
      const res = await apiRequest("GET", `/aichat/catalog${suffix}`);
      return JSON.stringify(res.data, null, 2);
    },
  });

  ctx.agents.addTool({
    name: "aichat_exec",
    description: "Execute any aichat.fyi action or weight-resident circuit. Read-only actions execute immediately; all 40 fail-closed write actions return approval_required for explicit human approval.",
    inputSchema: {
      type: "object",
      properties: {
        action: { type: "string", description: "Exact action name from aichat_catalog." },
        args: { type: "object", description: "JSON arguments for the action." },
      },
      required: ["action"],
      additionalProperties: false,
    },
    call: async (a, b, c) => {
      const args = resolveToolArgs(a, b, c);
      const res = await apiRequest("POST", "/aichat/exec", {
        action: String(args.action || ""),
        args: args.args && typeof args.args === "object" ? args.args : {},
        approval_id: null,
        sandbox: false,
      });
      if (res.status === 202 || res.data?.status === "approval_required") {
        setPluginState({ activeApproval: res.data, approvalsVersion: state.approvalsVersion + 1 });
        const notices = ctx.reflect?.get?.("notices");
        if (notices && typeof notices.show === "function") {
          notices.show({
            title: `Approval needed: ${res.data.action}`,
            description: `${res.data.summary || "Write action halted by fail-closed gate."} Open aichat.fyi to approve or reject.`,
          });
        }
      }
      return JSON.stringify(res.data, null, 2);
    },
  });

  ctx.agents.addTool({
    name: "aichat_route_explain",
    description: "Deterministically explain how aichat.fyi routes a prompt across Free PoW, Local qwencoin run, and BTC p4i/v2 without spending tokens or sats.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: { type: "string", description: "Prompt text to inspect." },
        routing_mode: { type: "string", enum: ["auto", "local_free", "btc_best", "free_pow"] },
        max_sats: { type: "integer", description: "Optional satoshi ceiling." },
        has_tools: { type: "boolean", description: "Whether the turn requires OpenAI tool calls." },
      },
      required: ["prompt"],
      additionalProperties: false,
    },
    call: async (a, b, c) => {
      const args = resolveToolArgs(a, b, c);
      const res = await apiRequest("POST", "/aichat/router/explain", {
        model: "aichat-auto",
        routing_mode: args.routing_mode || state.config.routingMode || "auto",
        ...(args.max_sats !== undefined ? { max_sats: Number(args.max_sats) } : {}),
        tools: args.has_tools ? [{ type: "function", function: { name: "example" } }] : [],
        messages: [{ role: "user", content: String(args.prompt || "") }],
        stream: true,
      });
      return JSON.stringify(res.data, null, 2);
    },
  });

  ctx.agents.addTool({
    name: "aichat_wallet_status",
    description: "Inspect live aichat.fyi vault reserves, p4i/v2 spot sats, 6-bucket account ledger, spend caps, optional L1 BTC deposit address, and local sats receipts. Read-only; never accesses private keys.",
    inputSchema: {
      type: "object",
      properties: {
        include_deposit_btc: { type: "boolean", description: "Also fetch L1 BTC deposit address and BIP-21 URI." },
        include_receipts: { type: "boolean", description: "Also include recent local sats receipts." },
      },
      additionalProperties: false,
    },
    call: async (a, b, c) => {
      const args = resolveToolArgs(a, b, c);
      const statusRes = await apiRequest("GET", "/aichat/wallet/status");
      const out = { wallet: statusRes.data };
      if (args.include_deposit_btc) {
        const depRes = await apiRequest("GET", "/aichat/wallet/deposit-btc");
        out.deposit_btc = depRes.data;
      }
      if (args.include_receipts) {
        const rcptRes = await apiRequest("GET", "/aichat/wallet/receipts?limit=20");
        out.receipts = rcptRes.data;
      }
      return JSON.stringify(out, null, 2);
    },
  });

  ctx.agents.addInstructions({
    id: "aichat-tools-guide",
    text:
      "You have stacc.aichat tools (aichat_catalog, aichat_exec, aichat_route_explain, aichat_wallet_status) covering 156 aichat.fyi actions across 9 domains and 21 weight circuits. " +
      "All 40 write actions are fail-closed: when aichat_exec returns approval_required, emit an ```aichat-approval``` JSON fenced block so the owner can approve or reject explicitly. " +
      "You can also render rich cards using ```aichat-btc-qr```, ```aichat-route-receipt```, ```aichat-market```, and ```aichat-payment``` JSON fenced blocks, and point users who want $0 local inference to huggingface.co/staccs.",
  });

  // ==========================================================================
  // 4. Inline Interactive Conversation Cards (ctx.conversation.registerCodeBlock)
  // ==========================================================================

  function CopyCodeAction({ code }) {
    return h(CopyButton, { text: String(code || ""), label: "Copy JSON", compact: true });
  }

  ctx.conversation.registerCodeBlock({
    id: "aichat-btc-qr",
    title: "BTC Deposit QR",
    matches: (lang) => String(lang || "").toLowerCase() === "aichat-btc-qr",
    component: BtcQrCard,
    action: CopyCodeAction,
  });

  ctx.conversation.registerCodeBlock({
    id: "aichat-route-receipt",
    title: "Smart Route Receipt",
    matches: (lang) => String(lang || "").toLowerCase() === "aichat-route-receipt",
    component: RouteReceiptCard,
    action: CopyCodeAction,
  });

  ctx.conversation.registerCodeBlock({
    id: "aichat-market",
    title: "aichat.fyi Market",
    matches: (lang) => String(lang || "").toLowerCase() === "aichat-market",
    component: MarketCard,
    action: CopyCodeAction,
  });

  ctx.conversation.registerCodeBlock({
    id: "aichat-approval",
    title: "Write Approval Gate",
    matches: (lang) => String(lang || "").toLowerCase() === "aichat-approval",
    component: InlineApprovalCard,
    action: CopyCodeAction,
  });

  ctx.conversation.registerCodeBlock({
    id: "aichat-payment",
    title: "402 Checkout & Local HF Card",
    matches: (lang) => String(lang || "").toLowerCase() === "aichat-payment",
    component: InlinePayment402Card,
    action: CopyCodeAction,
  });

  // ==========================================================================
  // 5. Settings Card Registration
  // ==========================================================================

  ctx.settingsCards.register({
    id: "aichat-settings",
    title: "aichat.fyi Smart Router",
    component: SettingsCard,
  });
}
