from __future__ import annotations

import argparse
import json
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path
from typing import Any


@dataclass(frozen=True)
class RunSummary:
    path: Path
    tag: str
    gold: float
    lives: int
    score: float
    level: int
    time: int
    waves_resolved: int


def load_summary(path: Path, tag: str) -> RunSummary:
    payload = json.loads(path.read_text(encoding="utf-8"))
    waves: list[dict[str, Any]] = payload.get("waves", [])
    if not waves:
        return RunSummary(
            path=path,
            tag=tag,
            gold=0.0,
            lives=0,
            score=0.0,
            level=0,
            time=0,
            waves_resolved=0,
        )

    end_state = waves[-1].get("endState", {})
    return RunSummary(
        path=path,
        tag=tag,
        gold=float(end_state.get("gold", 0.0) or 0.0),
        lives=int(end_state.get("lives", 0) or 0),
        score=float(end_state.get("score", 0.0) or 0.0),
        level=int(end_state.get("level", 0) or 0),
        time=int(end_state.get("time", 0) or 0),
        waves_resolved=len(waves),
    )


def compute_objective(x: RunSummary) -> float:
    # Same score style used in ml_train_strategy objective shape.
    return x.level * 120.0 + x.score + x.lives * 80.0 + x.gold * 0.5


def main() -> None:
    parser = argparse.ArgumentParser(description="Compare default vs learned headless run summaries")
    parser.add_argument("--default", dest="default_path", required=True)
    parser.add_argument("--learned", dest="learned_path", required=True)
    parser.add_argument("--out", default="artifacts/ml_headless_comparison.json")
    args = parser.parse_args()

    default_summary = load_summary(Path(args.default_path), "default")
    learned_summary = load_summary(Path(args.learned_path), "learned")

    default_obj = compute_objective(default_summary)
    learned_obj = compute_objective(learned_summary)

    result = {
        "generated_at": datetime.now(UTC).isoformat(),
        "default": {
            "path": str(default_summary.path).replace("\\", "/"),
            "waves_resolved": default_summary.waves_resolved,
            "level": default_summary.level,
            "score": default_summary.score,
            "gold": default_summary.gold,
            "lives": default_summary.lives,
            "time": default_summary.time,
            "objective": default_obj,
        },
        "learned": {
            "path": str(learned_summary.path).replace("\\", "/"),
            "waves_resolved": learned_summary.waves_resolved,
            "level": learned_summary.level,
            "score": learned_summary.score,
            "gold": learned_summary.gold,
            "lives": learned_summary.lives,
            "time": learned_summary.time,
            "objective": learned_obj,
        },
        "delta": {
            "waves_resolved": learned_summary.waves_resolved - default_summary.waves_resolved,
            "level": learned_summary.level - default_summary.level,
            "score": learned_summary.score - default_summary.score,
            "gold": learned_summary.gold - default_summary.gold,
            "lives": learned_summary.lives - default_summary.lives,
            "time": learned_summary.time - default_summary.time,
            "objective": learned_obj - default_obj,
        },
    }

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(result, indent=2), encoding="utf-8")

    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()

