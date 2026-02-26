const fs = require("fs");
const path = require("path");
const http = require("http");
const { chromium } = require("playwright");

const HOST = "127.0.0.1";
const PORT = 4173;
const ROOT = process.cwd();

const ARTIFACTS_DIR = path.join(ROOT, "artifacts");
const STEP_WAIT_MS = 250;
const WAVE_TIMEOUT_MS = 120_000;

const DEFAULT_POLICY = {
  typeWeights: {
    Topaz: 1.25,
    Sapphire: 1.2,
    Diamond: 1.1,
    Aquamarine: 1.0,
    Emerald: 0.95,
    Ruby: 0.9,
    Opal: 0.75,
    Amethyst: 0.7,
  },
  qualityWeights: {
    Chipped: 0.0,
    Flawed: 0.45,
    Normal: 0.95,
    Flawless: 1.45,
    Perfect: 2.1,
    Great: 2.8,
  },
  upgrade: {
    bias: -0.2,
    gold_factor: 1.35,
    wave_factor: 0.85,
  },
  source: "heuristic-default",
};

const API_ENDPOINTS = new Set(["/seed", "/tower", "/action", "/highscore"]);

function parseArgs(argv) {
  const options = {
    policyPath: null,
    difficulty: "normal",
    waves: 3,
    outPrefix: "run",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--policy" && i + 1 < argv.length) {
      options.policyPath = argv[i + 1];
      i += 1;
      continue;
    }
    if (arg === "--difficulty" && i + 1 < argv.length) {
      options.difficulty = String(argv[i + 1]).toLowerCase();
      i += 1;
      continue;
    }
    if (arg === "--waves" && i + 1 < argv.length) {
      const parsed = Number.parseInt(argv[i + 1], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        options.waves = parsed;
      }
      i += 1;
      continue;
    }
    if (arg === "--out-prefix" && i + 1 < argv.length) {
      options.outPrefix = String(argv[i + 1]).trim() || options.outPrefix;
      i += 1;
      continue;
    }
  }

  if (!["easy", "normal", "hard", "extreme", "survival"].includes(options.difficulty)) {
    options.difficulty = "normal";
  }

  return options;
}

function loadPolicy(policyPath) {
  if (!policyPath) {
    return DEFAULT_POLICY;
  }

  const full = path.isAbsolute(policyPath) ? policyPath : path.join(ROOT, policyPath);
  if (!fs.existsSync(full)) {
    return {
      ...DEFAULT_POLICY,
      source: `heuristic-default (policy file not found: ${policyPath})`,
    };
  }

  const raw = JSON.parse(fs.readFileSync(full, "utf8"));

  return {
    typeWeights: {
      ...DEFAULT_POLICY.typeWeights,
      ...(raw.type_weights || raw.typeWeights || {}),
    },
    qualityWeights: {
      ...DEFAULT_POLICY.qualityWeights,
      ...(raw.quality_weights || raw.qualityWeights || {}),
    },
    upgrade: {
      ...DEFAULT_POLICY.upgrade,
      ...(raw.upgrade || {}),
    },
    source: raw.source || raw.version || `loaded:${policyPath}`,
  };
}

function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

function contentTypeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".html":
      return "text/html; charset=utf-8";
    case ".js":
      return "application/javascript; charset=utf-8";
    case ".css":
      return "text/css; charset=utf-8";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".gif":
      return "image/gif";
    case ".svg":
      return "image/svg+xml";
    case ".ico":
      return "image/x-icon";
    case ".json":
      return "application/json; charset=utf-8";
    case ".txt":
      return "text/plain; charset=utf-8";
    default:
      return "application/octet-stream";
  }
}

function safeJoin(root, requestPath) {
  const normalized = decodeURIComponent((requestPath || "/").split("?")[0]);
  const cleaned = normalized === "/" ? "/index.html" : normalized;
  const full = path.normalize(path.join(root, cleaned));
  if (!full.startsWith(path.normalize(root + path.sep))) {
    return null;
  }
  return full;
}

function patchGameScript(source) {
  const needle = "new Phaser.Game(bA);";
  const replacement = "window.__gemGame = new Phaser.Game(bA);";

  if (source.includes(replacement)) return source;
  if (!source.includes(needle)) return source;

  return source.replace(needle, replacement);
}

function startServer(root, host, port, apiCalls) {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];

    if (API_ENDPOINTS.has(urlPath) && req.method === "POST") {
      const chunks = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        const body = Buffer.concat(chunks).toString("utf8");
        apiCalls.push({
          ts: new Date().toISOString(),
          endpoint: urlPath,
          method: req.method,
          body,
        });
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end('{"ok":true}');
      });
      return;
    }

    const filePath = safeJoin(root, req.url || "/");
    if (!filePath) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    fs.stat(filePath, (statErr, stat) => {
      if (statErr || !stat.isFile()) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
      }

      if (urlPath === "/js/game.js") {
        fs.readFile(filePath, "utf8", (readErr, source) => {
          if (readErr) {
            res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("Server Error");
            return;
          }
          const patched = patchGameScript(source);
          res.writeHead(200, {
            "Content-Type": "application/javascript; charset=utf-8",
            "Cache-Control": "no-cache, no-store, must-revalidate",
          });
          res.end(patched);
        });
        return;
      }

      res.writeHead(200, {
        "Content-Type": contentTypeFor(filePath),
        "Cache-Control": "no-cache, no-store, must-revalidate",
      });
      fs.createReadStream(filePath).pipe(res);
    });
  });

  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(port, host, () => resolve(server));
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildCandidateTiles() {
  const out = [];
  const rows = [18, 22, 26, 30, 14, 10, 34, 16, 20, 24, 28, 32];
  const cols = [13, 16, 19, 22, 25, 28, 10, 31, 7, 34, 4, 37];
  for (const y of rows) {
    for (const x of cols) {
      out.push([x, y]);
    }
  }
  return out;
}

async function waitForScene(page) {
  await page.waitForFunction(() => {
    return !!(
      window.__gemGame &&
      window.__gemGame.scene &&
      window.__gemGame.scene.keys &&
      window.__gemGame.scene.keys.GemTD
    );
  });
}

async function getState(page) {
  return page.evaluate(() => {
    const scene = window.__gemGame?.scene?.keys?.GemTD;
    const phases = window.GemTD?.Phases;

    if (!scene || !phases) {
      return {
        ready: false,
        phase: null,
        phaseName: null,
      };
    }

    const readText = (obj) => (obj && typeof obj.text === "string" ? obj.text : null);
    const parseNum = (text) => {
      if (!text) return null;
      const m = text.match(/\d+/);
      return m ? Number(m[0]) : null;
    };

    const levelText = readText(scene.levelText);
    const goldText = readText(scene.goldText);
    const livesText = readText(scene.livesText);
    const timeText = readText(scene.timeText);
    const scoreText = readText(scene.scoreText);

    const roundTowers = Array.isArray(scene.roundTowers) ? scene.roundTowers : [];
    const towers = Array.isArray(scene.towers) ? scene.towers : [];
    const enemies = Array.isArray(scene.enemies) ? scene.enemies : [];

    return {
      ready: true,
      phase: scene.gamePhase,
      phaseName: phases[scene.gamePhase] ?? null,
      level: parseNum(levelText),
      gold: parseNum(goldText),
      lives: parseNum(livesText),
      time: parseNum(timeText),
      score: parseNum(scoreText),
      levelText,
      goldText,
      livesText,
      timeText,
      scoreText,
      roundTowerCount: roundTowers.length,
      roundTowerNames: roundTowers.map((t) => t.towerName || ""),
      towerCount: towers.length,
      activeEnemies: enemies.filter((e) => e && e.isActive).length,
    };
  });
}

async function capture(page, log, label, shotsDir) {
  const state = await getState(page);
  const idx = String(log.length + 1).padStart(3, "0");
  const shotName = `${idx}_${label}.png`;
  const shotPath = path.join(shotsDir, shotName);

  await page.screenshot({ path: shotPath, fullPage: true });

  const entry = {
    step: log.length + 1,
    label,
    timestamp: new Date().toISOString(),
    screenshot: path.relative(ROOT, shotPath).replace(/\\/g, "/"),
    state,
  };
  log.push(entry);
  return entry;
}

async function setDifficulty(page, difficulty) {
  return page.evaluate((difficultyName) => {
    const scene = window.__gemGame.scene.keys.GemTD;
    const map = {
      easy: window.GemTD.DiffLevel.Easy,
      normal: window.GemTD.DiffLevel.Normal,
      hard: window.GemTD.DiffLevel.Hard,
      extreme: window.GemTD.DiffLevel.Extreme,
      survival: window.GemTD.DiffLevel.Survival,
    };

    const diff = map[difficultyName] ?? map.normal;
    scene.diffButton(diff);

    return {
      phase: scene.gamePhase,
      phaseName: window.GemTD.Phases[scene.gamePhase],
      difficulty: difficultyName,
    };
  }, difficulty);
}

async function ensurePlacePhase(page) {
  return page.evaluate(() => {
    const scene = window.__gemGame.scene.keys.GemTD;
    const phases = window.GemTD.Phases;

    if (scene.gamePhase === window.GemTD.Phases.RoundOver) {
      scene.placeTowerClicked();
    }

    return {
      phase: scene.gamePhase,
      phaseName: phases[scene.gamePhase],
    };
  });
}

async function placeFiveTowers(page, candidateTiles) {
  return page.evaluate(async (tiles) => {
    const scene = window.__gemGame.scene.keys.GemTD;
    const phases = window.GemTD.Phases;

    const attempted = [];
    const placed = [];

    for (const pair of tiles) {
      if (!Array.isArray(scene.roundTowers)) break;
      if (scene.roundTowers.length >= 5) break;

      const tx = pair[0];
      const ty = pair[1];
      const before = scene.roundTowers.length;

      const px = tx * 13 + 13;
      const py = ty * 13 + 20;

      attempted.push([tx, ty]);
      await scene.mapClicked({ x: px, y: py });

      const after = scene.roundTowers.length;
      if (after > before) {
        placed.push([tx, ty]);
      }
    }

    return {
      attempted,
      placed,
      roundTowerCount: Array.isArray(scene.roundTowers) ? scene.roundTowers.length : 0,
      phase: scene.gamePhase,
      phaseName: phases[scene.gamePhase],
    };
  }, candidateTiles);
}

async function chooseAndKeep(page, policy) {
  return page.evaluate((policyIn) => {
    const scene = window.__gemGame.scene.keys.GemTD;
    const phases = window.GemTD.Phases;

    const roundTowers = Array.isArray(scene.roundTowers) ? scene.roundTowers : [];
    if (roundTowers.length === 0) {
      return {
        ok: false,
        reason: "no_round_towers",
        phase: scene.gamePhase,
        phaseName: phases[scene.gamePhase],
      };
    }

    const parseTowerName = (name) => {
      const parts = String(name || "").trim().split(/\s+/);
      if (parts.length >= 2) {
        return {
          quality: parts[0],
          towerType: parts.slice(1).join(" "),
        };
      }
      return {
        quality: "Chipped",
        towerType: parts[0] || "Topaz",
      };
    };

    const scored = roundTowers.map((tower) => {
      const parsed = parseTowerName(tower.towerName || "");
      const typeScore = Number(policyIn.typeWeights?.[parsed.towerType] ?? 0);
      const qualityScore = Number(policyIn.qualityWeights?.[parsed.quality] ?? 0);
      const score = typeScore + qualityScore;
      return {
        id: tower.id,
        name: tower.towerName || "",
        score,
      };
    });

    scored.sort((a, b) => b.score - a.score);
    const pick = roundTowers.find((t) => t.id === scored[0].id) || roundTowers[0];

    scene.towerClicked(pick);

    const parseLevel = () => {
      const text = scene.levelText && typeof scene.levelText.text === "string" ? scene.levelText.text : "";
      const m = text.match(/\d+/);
      return m ? Number(m[0]) : 1;
    };

    let upgradedChance = false;
    if (typeof scene.getUpgradeChanceCost === "function") {
      const cost = scene.getUpgradeChanceCost();
      if (typeof cost === "number" && scene.gold >= cost) {
        const currentWave = parseLevel();
        const signal =
          Number(policyIn.upgrade?.bias ?? -0.2) +
          Number(policyIn.upgrade?.gold_factor ?? 1.0) * ((scene.gold - cost) / Math.max(cost, 1)) +
          Number(policyIn.upgrade?.wave_factor ?? 0.0) * (currentWave / 50.0);

        if (signal > 0) {
          scene.upgradeChancesClicked();
          upgradedChance = true;
        }
      }
    }

    scene.keepClicked();

    return {
      ok: true,
      pickedName: pick.towerName || null,
      pickedId: pick.id,
      rankedCandidates: scored,
      upgradedChance,
      phase: scene.gamePhase,
      phaseName: phases[scene.gamePhase],
    };
  }, policy);
}

async function waitWaveEnd(page) {
  const start = Date.now();
  while (Date.now() - start < WAVE_TIMEOUT_MS) {
    const s = await getState(page);
    if (!s.ready) {
      await wait(200);
      continue;
    }

    if (s.phaseName === "RoundOver" || s.phaseName === "GameLost" || s.phaseName === "GameWon") {
      return { ok: true, state: s };
    }
    await wait(500);
  }

  return { ok: false, state: await getState(page), reason: "wave_timeout" };
}

async function run() {
  const options = parseArgs(process.argv.slice(2));
  const policy = loadPolicy(options.policyPath);

  const summaryPath = path.join(ARTIFACTS_DIR, `${options.outPrefix}_summary.json`);
  const logPath = path.join(ARTIFACTS_DIR, `${options.outPrefix}_log.json`);
  const tracePath = path.join(ARTIFACTS_DIR, `${options.outPrefix}_trace.zip`);
  const shotsDir = path.join(ARTIFACTS_DIR, `${options.outPrefix}_screenshots`);

  ensureDir(ARTIFACTS_DIR);
  ensureDir(shotsDir);

  const apiCalls = [];
  const log = [];

  const summary = {
    startedAt: new Date().toISOString(),
    plan: {
      difficulty: options.difficulty,
      wavesTarget: options.waves,
      selectionPreference: Object.keys(policy.typeWeights),
      qualityPreference: Object.keys(policy.qualityWeights),
      strategy: "Place 5 towers, select by policy scores, optional upgrade chance, run wave, repeat.",
      policySource: policy.source,
      policyPath: options.policyPath,
    },
    server: { host: HOST, port: PORT },
    waves: [],
    apiCalls: [],
    status: "running",
    error: null,
    finishedAt: null,
  };

  const candidateTiles = buildCandidateTiles();
  let server;
  let browser;

  try {
    server = await startServer(ROOT, HOST, PORT, apiCalls);

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await context.tracing.start({ screenshots: true, snapshots: true });

    const page = await context.newPage();
    await page.goto(`http://${HOST}:${PORT}/index.html`, { waitUntil: "domcontentloaded" });

    await waitForScene(page);
    await wait(STEP_WAIT_MS);
    await capture(page, log, "loaded", shotsDir);

    await setDifficulty(page, options.difficulty);
    await wait(STEP_WAIT_MS);
    await capture(page, log, `difficulty_${options.difficulty}`, shotsDir);

    for (let wave = 1; wave <= options.waves; wave += 1) {
      const phaseInfo = await ensurePlacePhase(page);
      await capture(page, log, `wave_${wave}_place_phase_${phaseInfo.phaseName || "unknown"}`, shotsDir);

      const placed = await placeFiveTowers(page, candidateTiles);
      await capture(page, log, `wave_${wave}_placed_${placed.roundTowerCount}`, shotsDir);

      if (placed.roundTowerCount < 5) {
        summary.waves.push({
          wave,
          status: "error",
          reason: "could_not_place_five_towers",
          placement: placed,
        });
        break;
      }

      const pick = await chooseAndKeep(page, policy);
      await capture(page, log, `wave_${wave}_keep_${pick.ok ? "ok" : "fail"}`, shotsDir);

      if (!pick.ok) {
        summary.waves.push({
          wave,
          status: "error",
          reason: pick.reason || "pick_failed",
          pick,
        });
        break;
      }

      const result = await waitWaveEnd(page);
      const post = await capture(
        page,
        log,
        `wave_${wave}_resolved_${result.ok ? "ok" : "timeout"}`,
        shotsDir,
      );

      summary.waves.push({
        wave,
        status: result.ok ? "ok" : "timeout",
        placement: placed,
        selection: pick,
        endState: result.state,
        capturedState: post.state,
      });

      if (!result.ok) break;
      if (result.state.phaseName === "GameLost" || result.state.phaseName === "GameWon") break;
    }

    summary.apiCalls = apiCalls;
    summary.status = "ok";
    summary.finishedAt = new Date().toISOString();

    await context.tracing.stop({ path: tracePath });
    await context.close();
    await browser.close();
    browser = null;
  } catch (err) {
    summary.apiCalls = apiCalls;
    summary.status = "error";
    summary.error = String(err && err.stack ? err.stack : err);
    summary.finishedAt = new Date().toISOString();

    if (browser) {
      try {
        await browser.close();
      } catch {}
    }
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  }

  fs.writeFileSync(logPath, JSON.stringify(log, null, 2), "utf8");
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2), "utf8");

  const out = {
    status: summary.status,
    summaryPath: path.relative(ROOT, summaryPath).replace(/\\/g, "/"),
    logPath: path.relative(ROOT, logPath).replace(/\\/g, "/"),
    tracePath: path.relative(ROOT, tracePath).replace(/\\/g, "/"),
    screenshotsDir: path.relative(ROOT, shotsDir).replace(/\\/g, "/"),
    wavesResolved: summary.waves.length,
    finalWaveState: summary.waves.length ? summary.waves[summary.waves.length - 1].endState : null,
  };

  process.stdout.write(JSON.stringify(out, null, 2));
}

run();

