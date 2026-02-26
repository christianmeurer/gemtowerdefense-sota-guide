const fs = require("fs");
const path = require("path");
const http = require("http");
const { chromium } = require("playwright");

const HOST = "127.0.0.1";
const PORT = 4173;
const ROOT = process.cwd();

const ARTIFACTS_DIR = path.join(ROOT, "artifacts");
const SHOTS_DIR = path.join(ARTIFACTS_DIR, "screenshots");
const SUMMARY_PATH = path.join(ARTIFACTS_DIR, "run_summary.json");
const LOG_PATH = path.join(ARTIFACTS_DIR, "run_log.json");
const TRACE_PATH = path.join(ARTIFACTS_DIR, "trace.zip");

const STEP_WAIT_MS = 250;
const WAVE_TIMEOUT_MS = 120_000;
const TARGET_WAVES = 3;

const API_ENDPOINTS = new Set(["/seed", "/tower", "/action", "/highscore"]);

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

async function capture(page, log, label) {
  const state = await getState(page);
  const idx = String(log.length + 1).padStart(3, "0");
  const shotName = `${idx}_${label}.png`;
  const shotPath = path.join(SHOTS_DIR, shotName);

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

async function setDifficultyNormal(page) {
  return page.evaluate(() => {
    const scene = window.__gemGame.scene.keys.GemTD;
    const diff = window.GemTD.DiffLevel.Normal;
    scene.diffButton(diff);
    return {
      phase: scene.gamePhase,
      phaseName: window.GemTD.Phases[scene.gamePhase],
    };
  });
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

async function chooseAndKeep(page) {
  return page.evaluate(() => {
    const scene = window.__gemGame.scene.keys.GemTD;
    const phases = window.GemTD.Phases;

    const preferred = ["Topaz", "Sapphire", "Diamond", "Aquamarine", "Emerald", "Ruby"];
    const roundTowers = Array.isArray(scene.roundTowers) ? scene.roundTowers : [];
    if (roundTowers.length === 0) {
      return {
        ok: false,
        reason: "no_round_towers",
        phase: scene.gamePhase,
        phaseName: phases[scene.gamePhase],
      };
    }

    let pick = null;
    for (const p of preferred) {
      pick = roundTowers.find((t) => (t.towerName || "").includes(p));
      if (pick) break;
    }
    if (!pick) pick = roundTowers[0];

    scene.towerClicked(pick);

    let upgradedChance = false;
    if (typeof scene.getUpgradeChanceCost === "function") {
      const cost = scene.getUpgradeChanceCost();
      if (typeof cost === "number" && scene.gold >= cost) {
        scene.upgradeChancesClicked();
        upgradedChance = true;
      }
    }

    scene.keepClicked();

    return {
      ok: true,
      pickedName: pick.towerName || null,
      pickedId: pick.id,
      upgradedChance,
      phase: scene.gamePhase,
      phaseName: phases[scene.gamePhase],
    };
  });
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
  ensureDir(ARTIFACTS_DIR);
  ensureDir(SHOTS_DIR);

  const apiCalls = [];
  const log = [];

  const summary = {
    startedAt: new Date().toISOString(),
    plan: {
      difficulty: "Normal",
      wavesTarget: TARGET_WAVES,
      selectionPreference: ["Topaz", "Sapphire", "Diamond", "Aquamarine", "Emerald", "Ruby"],
      strategy: "Place 5 towers, keep best preferred gem, run wave, repeat.",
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
    await capture(page, log, "loaded");

    await setDifficultyNormal(page);
    await wait(STEP_WAIT_MS);
    await capture(page, log, "difficulty_normal");

    for (let wave = 1; wave <= TARGET_WAVES; wave += 1) {
      const phaseInfo = await ensurePlacePhase(page);
      await capture(page, log, `wave_${wave}_place_phase_${phaseInfo.phaseName || "unknown"}`);

      const placed = await placeFiveTowers(page, candidateTiles);
      await capture(page, log, `wave_${wave}_placed_${placed.roundTowerCount}`);

      if (placed.roundTowerCount < 5) {
        summary.waves.push({
          wave,
          status: "error",
          reason: "could_not_place_five_towers",
          placement: placed,
        });
        break;
      }

      const pick = await chooseAndKeep(page);
      await capture(page, log, `wave_${wave}_keep_${pick.ok ? "ok" : "fail"}`);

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
      const post = await capture(page, log, `wave_${wave}_resolved_${result.ok ? "ok" : "timeout"}`);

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

    await context.tracing.stop({ path: TRACE_PATH });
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

  fs.writeFileSync(LOG_PATH, JSON.stringify(log, null, 2), "utf8");
  fs.writeFileSync(SUMMARY_PATH, JSON.stringify(summary, null, 2), "utf8");

  const out = {
    status: summary.status,
    summaryPath: path.relative(ROOT, SUMMARY_PATH).replace(/\\/g, "/"),
    logPath: path.relative(ROOT, LOG_PATH).replace(/\\/g, "/"),
    tracePath: path.relative(ROOT, TRACE_PATH).replace(/\\/g, "/"),
    screenshotsDir: path.relative(ROOT, SHOTS_DIR).replace(/\\/g, "/"),
    wavesResolved: summary.waves.length,
    finalWaveState: summary.waves.length ? summary.waves[summary.waves.length - 1].endState : null,
  };

  process.stdout.write(JSON.stringify(out, null, 2));
}

run();

