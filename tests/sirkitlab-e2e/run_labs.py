"""End-to-end test of every SirkitLab guided lab in a real browser.

For each lab: open the editor, load the model solution (tests/sirkitlab-e2e/
solutions.py), click Run, perform the lab's actions (press a button, move a
sensor, publish an MQTT command) and wait until every check of every step
passes, or the lab's timeout runs out. Writes report.md, report.json and one
screenshot per lab to the output folder.

Usage:
    pip install playwright && python -m playwright install --with-deps chromium
    python tests/sirkitlab-e2e/run_labs.py --base http://localhost:3080 --out e2e-report
    python tests/sirkitlab-e2e/run_labs.py --only M1,M8      # some labs only
"""

from __future__ import annotations

import argparse
import asyncio
import json
import re
import sys
import time
from pathlib import Path

from playwright.async_api import async_playwright

sys.path.insert(0, str(Path(__file__).parent))
from solutions import SOLUTIONS  # noqa: E402

RUN_TITLE = "Run (auto-compiles if needed)"


async def open_editor(page, base: str) -> None:
    await page.goto(f"{base}/editor?sirkitlab-e2e=1", wait_until="domcontentloaded")
    await page.wait_for_function("() => !!window.__sirkitlab", timeout=60_000)
    await page.wait_for_timeout(1500)
    if await page.locator(".new-project-overlay").count():
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(300)


async def evaluate(page, lab_id: str, since: int):
    return await page.evaluate("([id, s]) => window.__sirkitlab.evaluate(id, s)", [lab_id, since])


def summarise(steps) -> tuple[int, int, list[str]]:
    total = passed = 0
    failing = []
    for s in steps:
        for r in s["results"]:
            total += 1
            if r["passed"]:
                passed += 1
            else:
                failing.append(f'{s["step"]}: {r["label"]}')
    return passed, total, failing


async def run_action(page, action: dict, log: list[str]) -> None:
    kind = action["do"]
    if kind == "press":
        ok = await page.evaluate("(id) => window.__sirkitlab.pressButton(id)", action["id"])
        log.append(f"press {action['id']}: {'ok' if ok else 'element not found'}")
    elif kind == "sensor":
        await page.evaluate("([id, v]) => window.__sirkitlab.setSensor(id, v)", [action["id"], action["values"]])
        log.append(f"sensor {action['id']} {action['values']} ({action.get('label', '')})")
    elif kind == "publish":
        try:
            await page.evaluate("([t, p]) => window.__sirkitlab.publish(t, p)", [action["topic"], action["payload"]])
            log.append(f"publish {action['topic']} = {action['payload']}")
        except Exception as exc:  # noqa: BLE001
            log.append(f"publish {action['topic']} FAILED: {exc}")


async def run_lab(browser, base: str, sol: dict, out: Path, code: str) -> dict:
    ctx = await browser.new_context(viewport={"width": 1440, "height": 900}, locale="en-GB")
    await ctx.add_cookies([{"name": "velxio_locale", "value": "en", "url": base}])
    page = await ctx.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)[:300]))
    log: list[str] = []
    started = time.monotonic()
    result = {"code": code, "lab": sol["lab"], "status": "fail", "log": log, "errors": errors}
    try:
        await open_editor(page, base)
        info = await page.evaluate(
            "([p, id]) => window.__sirkitlab.loadProject(p, id)", [sol["project"], sol["lab"]]
        )
        since = info["since"]
        log.append(f"loaded; state {await page.evaluate('() => window.__sirkitlab.state()')}")
        await page.wait_for_timeout(1500)

        run = page.locator(f'button[title="{RUN_TITLE}"]').first
        await run.wait_for(state="visible", timeout=30_000)
        await run.click()
        log.append(f"clicked Run at {time.monotonic() - started:.0f}s")

        pending = list(sol["actions"])
        last_action_at = None
        deadline = started + sol["timeout"]
        steps = []
        while time.monotonic() < deadline:
            await page.wait_for_timeout(2000)
            serial = await page.evaluate("() => window.__sirkitlab.serial()")
            while pending:
                a = pending[0]
                if "after_serial" in a and not re.search(a["after_serial"], serial):
                    break
                if "after_seconds" in a and (last_action_at is None or time.monotonic() - last_action_at < a["after_seconds"]):
                    break
                pending.pop(0)
                await run_action(page, a, log)
                last_action_at = time.monotonic()
            steps = await evaluate(page, sol["lab"], since)
            passed, total, failing = summarise(steps)
            if passed == total and not pending:
                result["status"] = "pass"
                break
        passed, total, failing = summarise(steps)
        result.update(passed=passed, total=total, failing=failing, seconds=round(time.monotonic() - started))
        serial = await page.evaluate("() => window.__sirkitlab.serial()")
        result["serial_tail"] = serial[-2500:]
        if result["status"] != "pass":
            body = await page.evaluate("() => document.body.innerText")
            result["page_text_tail"] = body[-3000:]
    except Exception as exc:  # noqa: BLE001
        result["exception"] = repr(exc)[:1000]
    finally:
        try:
            await page.screenshot(path=str(out / f"{code}.png"))
        except Exception:  # noqa: BLE001
            pass
        await ctx.close()
    return result


def write_report(results: list[dict], out: Path, meta: dict) -> None:
    (out / "report.json").write_text(json.dumps({"meta": meta, "results": results}, indent=2, ensure_ascii=False))
    ok = sum(r["status"] == "pass" for r in results)
    lines = [
        "# SirkitLab lab test report",
        "",
        f"- When: {meta['when']}",
        f"- Commit: {meta.get('commit', '-')}",
        f"- Result: **{ok}/{len(results)} labs passed**",
        "",
        "| Lab | Result | Checks | Time |",
        "| --- | --- | --- | --- |",
    ]
    for r in results:
        lines.append(
            f"| {r['code']} {r['lab']} | {'PASS' if r['status'] == 'pass' else 'FAIL'} | "
            f"{r.get('passed', 0)}/{r.get('total', '?')} | {r.get('seconds', '?')} s |"
        )
    for r in results:
        lines += ["", f"## {r['code']} {r['lab']}: {r['status'].upper()}", ""]
        if r.get("failing"):
            lines += ["Failing checks:", ""] + [f"- {f}" for f in r["failing"]] + [""]
        if r.get("exception"):
            lines += [f"Exception: `{r['exception']}`", ""]
        lines += ["Log:", ""] + [f"- {x}" for x in r["log"]] + [""]
        if r["errors"]:
            lines += ["Page errors:", ""] + [f"- `{e}`" for e in r["errors"][:5]] + [""]
        lines += ["Serial (tail):", "", "```", r.get("serial_tail", "")[-1500:], "```"]
        if r.get("page_text_tail"):
            lines += ["", "Page text (tail):", "", "```", r["page_text_tail"][-1500:], "```"]
        lines += ["", f"![{r['code']}]({r['code']}.png)"]
    (out / "report.md").write_text("\n".join(lines) + "\n")


async def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://localhost:3080")
    ap.add_argument("--out", default="e2e-report")
    ap.add_argument("--only", default="")
    ap.add_argument("--commit", default="")
    args = ap.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    only = {c.strip().upper() for c in args.only.split(",") if c.strip()}

    results = []
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for i, sol in enumerate(SOLUTIONS, start=1):
            code = f"M{i}"
            if only and code not in only:
                continue
            print(f"== {code} {sol['lab']}", flush=True)
            r = await run_lab(browser, args.base, sol, out, code)
            print(f"   {r['status'].upper()} {r.get('passed')}/{r.get('total')} in {r.get('seconds')} s; failing={r.get('failing')}", flush=True)
            results.append(r)
            write_report(results, out, {"when": time.strftime("%Y-%m-%d %H:%M:%S %Z"), "commit": args.commit})
        await browser.close()
    return 0 if all(r["status"] == "pass" for r in results) else 1


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
