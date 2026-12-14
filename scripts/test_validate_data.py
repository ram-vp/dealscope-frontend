"""Tests for scripts/validate_data.py and scripts/canary_check.py.

Run: python3 scripts/test_validate_data.py
"""

import copy
import json
import os
import subprocess
import sys
import tempfile
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from canary_check import expected_strings, page_matches  # noqa: E402
from validate_data import validate  # noqa: E402

failures = 0
checks = 0


def check(name, cond, detail=""):
    global failures, checks
    checks += 1
    if not cond:
        failures += 1
        print(f"  FAIL  {name}{('  -- ' + detail) if detail else ''}")
    else:
        print(f"  ok    {name}")


def company(i, **kw):
    base = {"ticker": f"T{i:04d}", "name": f"Co {i}", "revenue": 1e9, "ebitda_margin_pct": 12.0,
            "market_cap": 5e9, "promoter_holding_pct": 50.0, "promoter_pledge_pct": 0.0,
            "beta": 0.9, "current_ratio": 1.5}
    base.update(kw)
    return base


def bundle(n=300, prices="2026-10-05", funda="2026-07-11"):
    comps = [company(i) for i in range(n)]
    return {
        "companies": comps,
        "deals": [{"target": "x"}] * 10,
        "narratives": {"T0001": {"about": "a"}},
        "meta": {"prices_as_of": prices, "fundamentals_as_of": funda, "universe_size": n, "deal_count": 10},
        "filter_bands": {"fields": {"market_cap": {"p25": 1}}},
        "sector_bands": {"sectors": {"__all__": {"roce": {"p25": 5}}}},
    }


def codes(problems):
    return {p.split(":")[0] for p in problems}


base = bundle()

print("=== Healthy ===")
check("identical bundle passes", validate(copy.deepcopy(base), base) == [])
cand = bundle(prices="2026-10-06", funda="2026-10-01")
check("newer dates pass", validate(cand, base) == [])
check("first ever release (no base) passes", validate(bundle(), None) == [])

print("=== Structure ===")
big = bundle(n=1000)
cand = bundle(n=951)
check("lost 4.9% of companies (planned removals) passes", validate(cand, big) == [])
cand = bundle(n=949)
check("lost 5.1% of companies blocks", "universe_shrink" in codes(validate(cand, big)))
cand = bundle(n=20)
check("broken export (20 companies) blocks", "universe_shrink" in codes(validate(cand, big)))
cand = bundle(); cand["companies"] = cand["companies"][:100]; cand["meta"]["universe_size"] = 100
check("lost two-thirds of companies blocks", "universe_shrink" in codes(validate(cand, base)))
cand = bundle(); cand["companies"][5]["ticker"] = cand["companies"][6]["ticker"]
check("duplicate ticker blocks", "duplicate_ticker" in codes(validate(cand, base)))
cand = bundle(); cand["meta"]["universe_size"] = 7
check("meta disagreeing with payload blocks", "meta_mismatch" in codes(validate(cand, base)))
cand = bundle(); cand["companies"] = {"not": "a list"}
check("wrong shape blocks, no crash", "shape" in codes(validate(cand, base)))
cand = bundle(); del cand["meta"]
check("missing file blocks, no crash", "shape" in codes(validate(cand, base)))

print("=== Never roll back ===")
check("older prices block", "prices_regress" in codes(validate(bundle(prices="2026-10-02"), base)))
check("older fundamentals block", "fundamentals_regress" in codes(validate(bundle(funda="2026-04-01"), base)))

print("=== Impossible values ===")
for field, bad in [("promoter_holding_pct", 133.3), ("promoter_pledge_pct", 104), ("beta", -20000),
                   ("revenue", -5), ("ebitda_margin_pct", -92980), ("current_ratio", 2990), ("market_cap", -1)]:
    cand = bundle(); cand["companies"][3][field] = bad
    check(f"{field}={bad} blocks", "impossible_value" in codes(validate(cand, base)))
cand = bundle(); cand["companies"][3]["beta"] = None
check("null is fine", validate(cand, base) == [])
legacy = bundle(); legacy["companies"][1]["beta"] = -20000
cand = copy.deepcopy(legacy)
check("pre-existing violations are tolerated (no deadlock during rollout)", validate(cand, legacy) == [])
cand = copy.deepcopy(legacy); cand["companies"][2]["beta"] = 999
check("but getting worse is blocked", "impossible_value" in codes(validate(cand, legacy)))

print("=== Coverage ===")
cand = bundle()
for c in cand["companies"][:90]:
    c["revenue"] = None
check("30% of revenue wiped blocks", "coverage" in codes(validate(cand, base)))

print("=== Placeholder zero margins ===")
old_feed = bundle()
for c in old_feed["companies"][:30]:
    c.update(ebitda=None, ebitda_margin_pct=0.0)
fixed = copy.deepcopy(old_feed)
for c in fixed["companies"][:30]:
    c["ebitda_margin_pct"] = None
check("nulling placeholders is not a coverage collapse", validate(fixed, old_feed) == [], str(validate(fixed, old_feed)))
check("placeholders already live don't deadlock", validate(copy.deepcopy(old_feed), old_feed) == [])
check("placeholders coming back are blocked", "impossible_value" in codes(validate(old_feed, fixed)))
cand = bundle(); cand["companies"][0]["factor_roce"] = 101
check("percentile over 100 blocks", "impossible_value" in codes(validate(cand, base)))
cand = bundle(); cand["companies"][0].update(ev_ebitda_low=5, ev_ebitda_high=2)
check("inverted valuation range blocks", "impossible_value" in codes(validate(cand, base)))

print("=== News ===")
ITEM = {"headline": "h", "link": "https://example.com/a", "date": "2026-11-20"}
with_news = bundle(); with_news["news"] = {f"T{i:04d}": {"news": [dict(ITEM)]} for i in range(100)}
check("good news passes", validate(copy.deepcopy(with_news), with_news) == [])
cand = copy.deepcopy(with_news); cand["news"]["T0001"]["news"][0]["link"] = "javascript:alert(1)"
check("non-https link blocks", "news_link" in codes(validate(cand, with_news)))
cand = copy.deepcopy(with_news); cand["news"] = dict(list(cand["news"].items())[:50])
check("half the news missing blocks", "news_shrink" in codes(validate(cand, with_news)))
cand = copy.deepcopy(with_news); del cand["news"]
check("news file deleted blocks", "shape" in codes(validate(cand, with_news)))

print("=== Fail safe: empty and missing ===")
cand = bundle(n=0)
check("empty companies list against a live universe blocks", "universe_shrink" in codes(validate(cand, base)))
for name in ("companies", "deals", "narratives"):
    cand = bundle(); cand[name] = None
    check(f"{name}.json missing blocks, no crash", "shape" in codes(validate(cand, base)))
cand = bundle(); cand["companies"].append("not an object")
check("a non-object company row blocks", "shape" in codes(validate(cand, base)))
cand = bundle(); del cand["companies"][4]["ticker"]
check("company without a ticker key blocks", "duplicate_ticker" in codes(validate(cand, base)))
cand = bundle(); cand["deals"] = []
check("deals emptied while meta still counts them blocks", "meta_mismatch" in codes(validate(cand, base)))
cand = bundle(); cand["deals"] = {"not": "a list"}
check("deals of the wrong shape block", "shape" in codes(validate(cand, base)))
check("no news file when live has none passes", validate(bundle(), base) == [])

print("=== Fail safe: values ===")
for field, bad in [("market_cap", float("-inf")), ("revenue", "1000"), ("beta", True), ("total_debt", -1)]:
    cand = bundle(); cand["companies"][3][field] = bad
    check(f"{field}={bad!r} blocks", "impossible_value" in codes(validate(cand, base)))
cand = bundle(); cand["companies"][0].update(pe_implied_low=30, pe_implied_high=10)
check("inverted P/E range blocks", "impossible_value" in codes(validate(cand, base)))

print("=== Fail safe: dates ===")
NEW_YEAR = date(2027, 1, 2)
check("year rollover 2026-12-31 -> 2027-01-02 passes",
      validate(bundle(prices="2027-01-02"), bundle(prices="2026-12-31"), today=NEW_YEAR) == [])
check("and back again blocks",
      "prices_regress" in codes(validate(bundle(prices="2026-12-31"), bundle(prices="2027-01-02"), today=NEW_YEAR)))
cand = bundle(); del cand["meta"]["prices_as_of"]
check("missing prices date blocks", "prices_regress" in codes(validate(cand, base)))
cand = bundle(); cand["meta"]["fundamentals_as_of"] = ""
check("blank fundamentals date blocks", "fundamentals_regress" in codes(validate(cand, base)))


print("=== Gaps closed: non-finite numbers ===")
for field, bad in [("market_cap", float("nan")), ("revenue", float("inf")), ("beta", float("nan"))]:
    cand = bundle(); cand["companies"][3][field] = bad
    check(f"{field}={bad!r} blocks", "impossible_value" in codes(validate(cand, base)))

print("=== Gaps closed: dates must be real, past ISO dates ===")
TODAY = date(2026, 12, 14)
check("today's date passes", validate(bundle(prices="2026-12-14"), base, today=TODAY) == [])
check("tomorrow passes (IST runs ahead of the UTC runner)",
      validate(bundle(prices="2026-12-15"), base, today=TODAY) == [])
check("two days ahead blocks", "bad_date" in codes(validate(bundle(prices="2026-12-16"), base, today=TODAY)))
check("a far-future date blocks", "bad_date" in codes(validate(bundle(funda="2099-01-01"), base, today=TODAY)))
for bad in ("14 Dec 2026", "2026/12/14", "2026-12-14T00:00:00", "2026-13-01", "9999"):
    check(f"non-ISO prices date {bad!r} blocks", "bad_date" in codes(validate(bundle(prices=bad), base, today=TODAY)))
# "9" > "2" as strings: this used to pass as "newer" than 2026-10-05.
check("non-ISO date in the first release blocks", "bad_date" in codes(validate(bundle(prices="Oct 5"), None)))
check("a non-ISO live date is not compared (no false regress)",
      validate(bundle(), bundle(prices="5 Oct 2026"), today=TODAY) == [])

print("=== Gaps closed: case-insensitive duplicate tickers ===")
cand = bundle(); cand["companies"][5]["ticker"] = "abc"; cand["companies"][6]["ticker"] = "ABC"
check("ABC and abc block as duplicates", "duplicate_ticker" in codes(validate(cand, base)))

print("=== Gaps closed: band files ===")
for key, name in (("filter_bands", "filter-bands"), ("sector_bands", "sector-bands")):
    for label, bad in (("empty object", {}), ("a list", [1]), ("a string", "x")):
        cand = bundle(); cand[key] = bad
        check(f"{name}.json as {label} blocks", "shape" in codes(validate(cand, base)))
    cand = bundle(); cand[key] = None
    check(f"{name}.json deleted while live has it blocks", "shape" in codes(validate(cand, base)))
    first = bundle(); first[key] = None
    check(f"{name}.json absent on both sides passes", validate(first, first) == [])

print("=== Fail safe: shrink and coverage boundaries ===")
check("lost exactly 5.0% passes (limit is inclusive)", validate(bundle(n=950), big) == [])
cand = bundle()
for c in cand["companies"][:12]:
    c["market_cap"] = None
check("4% of market caps missing passes", validate(cand, base) == [])
cand = bundle()
for c in cand["companies"][:18]:
    c["market_cap"] = None
check("6% of market caps missing blocks", "coverage" in codes(validate(cand, base)))

print("=== Canary page check ===")
meta = {"prices_as_of": "2026-10-05", "fundamentals_as_of": "2026-07-11"}
exp = expected_strings(meta)
check("expected strings", exp == ("Prices as of 5 Oct 2026", "Fundamentals as of 11 Jul 2026"), str(exp))
html = "<span>Prices as of 5 Oct 2026. Fundamentals as of 11 Jul 2026.</span>"
check("matching page passes", page_matches(html, meta))
check("stale page fails", not page_matches(html.replace("5 Oct", "2 Oct"), meta))
check("empty page fails", not page_matches("", meta))
check("missing meta date fails, no crash", not page_matches(html, {}))

print("=== CLI ===")
with tempfile.TemporaryDirectory() as d:
    def dump(sub, b):
        p = Path(d, sub); p.mkdir()
        (p / "companies.json").write_text(json.dumps(b["companies"]))
        (p / "deals.json").write_text(json.dumps(b["deals"]))
        (p / "narratives.json").write_text(json.dumps(b["narratives"]))
        (p / "dataset-meta.json").write_text(json.dumps(b["meta"]))
        (p / "filter-bands.json").write_text(json.dumps(b["filter_bands"]))
        (p / "sector-bands.json").write_text(json.dumps(b["sector_bands"]))
        return str(p)
    good, old = dump("good", bundle(prices="2026-10-06")), dump("old", base)
    r = subprocess.run([sys.executable, str(HERE / "validate_data.py"), "--candidate", good, "--base", old],
                       capture_output=True, text=True)
    check("CLI exit 0 on valid data", r.returncode == 0, r.stdout + r.stderr)
    bad = bundle(); bad["companies"][0]["beta"] = 5000
    r = subprocess.run([sys.executable, str(HERE / "validate_data.py"), "--candidate", dump("bad", bad), "--base", old],
                       capture_output=True, text=True)
    check("CLI exit 1 on bad data", r.returncode == 1 and "impossible_value" in r.stdout + r.stderr, r.stdout + r.stderr)
    for label, content in [("zero-byte", ""), ("truncated", '[{"ticker": "T0000"')]:
        broken = dump(label, bundle(prices="2026-10-06"))
        Path(broken, "companies.json").write_text(content)
        r = subprocess.run([sys.executable, str(HERE / "validate_data.py"), "--candidate", broken, "--base", old],
                           capture_output=True, text=True)
        check(f"CLI fails closed on {label} companies.json", r.returncode == 1 and "internal" in r.stdout, r.stdout + r.stderr)
    missing = dump("missing", bundle(prices="2026-10-06"))
    Path(missing, "narratives.json").unlink()
    r = subprocess.run([sys.executable, str(HERE / "validate_data.py"), "--candidate", missing, "--base", old],
                       capture_output=True, text=True)
    check("CLI exit 1 when a candidate file is missing", r.returncode == 1 and "shape" in r.stdout, r.stdout + r.stderr)
    for label, content in [("NaN market cap", '[{"ticker": "T0000", "market_cap": NaN}]'),
                           ("Infinity revenue", '[{"ticker": "T0000", "revenue": Infinity}]')]:
        nan_dir = dump(label.replace(" ", "-"), bundle(prices="2026-10-06", n=1))
        Path(nan_dir, "companies.json").write_text(content)
        r = subprocess.run([sys.executable, str(HERE / "validate_data.py"), "--candidate", nan_dir],
                           capture_output=True, text=True)
        check(f"CLI blocks {label} written as a bare JSON literal", r.returncode == 1 and "impossible_value" in r.stdout,
              r.stdout + r.stderr)
    for label, content in [("truncated", '{"fields": '), ("empty", "{}")]:
        band_dir = dump("bands-" + label, bundle(prices="2026-10-06"))
        Path(band_dir, "sector-bands.json").write_text(content)
        r = subprocess.run([sys.executable, str(HERE / "validate_data.py"), "--candidate", band_dir, "--base", old],
                           capture_output=True, text=True)
        check(f"CLI exit 1 on {label} sector-bands.json", r.returncode == 1, r.stdout + r.stderr)

print("=== apply-data-bot.yml: rollback and token failures are reported plainly ===")
WORKFLOW = (HERE.parent / ".github" / "workflows" / "apply-data-bot.yml").read_text()


def step_block(name):
    return WORKFLOW.split(f"      - name: {name}", 1)[1].split("\n      - name: ", 1)[0]


def run_body(name):
    block = step_block(name)
    if "        run: |\n" not in block:
        return block.split("        run: ", 1)[1].split("\n", 1)[0]
    lines = block.split("        run: |\n", 1)[1].split("\n")
    return "\n".join(line[10:] for line in lines if not line.strip() or line.startswith(" " * 10))


def run_rollback(merge_ok):
    with tempfile.TemporaryDirectory() as box:
        bin_dir, log = Path(box, "bin"), Path(box, "gh.log")
        bin_dir.mkdir()
        stubs = {
            "git": "exit 0\n",
            "sleep": "exit 0\n",
            "gh": f'printf "%s\\n" "$*" >> "{log}"\n'
                  f'case "$1 $2" in "pr merge") exit {0 if merge_ok else 1};; esac\nexit 0\n',
        }
        for name, text in stubs.items():
            Path(bin_dir, name).write_text("#!/bin/sh\n" + text)
            Path(bin_dir, name).chmod(0o755)
        env = {**os.environ, "PATH": f"{bin_dir}{os.pathsep}{os.environ['PATH']}", "SHA": "a" * 40,
               "RUN_URL": "https://example.invalid/run", "GH_TOKEN": "x", "MERGE_GH_TOKEN": "x"}
        r = subprocess.run(["bash", "-c", run_body("Roll back the merge if the deploy or canary failed")],
                           env=env, capture_output=True, text=True)
        return r, (log.read_text() if log.exists() else "")


r, gh_log = run_rollback(merge_ok=False)
issue = [line for line in gh_log.splitlines() if line.startswith("issue create")]
check("unmerged rollback: issue says 'rollback NOT merged; bad data still live'",
      len(issue) == 1 and "rollback not merged; bad data still live" in issue[0].lower(), gh_log)
check("unmerged rollback: issue does not claim it was reverted automatically",
      "reverted automatically" not in gh_log, gh_log)
check("unmerged rollback: the merge was tried 8 times, the run still fails",
      gh_log.count("pr merge") == 8 and r.returncode == 1, gh_log + r.stdout + r.stderr)
r, gh_log = run_rollback(merge_ok=True)
check("merged rollback: issue says reverted automatically",
      "reverted automatically" in gh_log and "NOT merged" not in gh_log and gh_log.count("pr merge") == 1, gh_log)
check("merged rollback: run still fails (a rollback is never green)", r.returncode == 1)

mint = step_block("Mint merge-bot token")
report = step_block("Report a failed merge-bot token mint")
check("token mint keeps its fallback (continue-on-error)", "continue-on-error: true" in mint)
check("a failed mint emits ::error:: naming the token",
      "steps.merge-token.outcome == 'failure'" in report and "::error::" in report
      and "DEALSCOPE_MERGE_APP_PRIVATE_KEY" in report and "exit 1" not in report)
r = subprocess.run(["bash", "-c", run_body("Report a failed merge-bot token mint")], capture_output=True, text=True)
check("the mint error step itself exits 0 so the fallback still runs",
      r.returncode == 0 and r.stdout.startswith("::error::"), r.stdout + r.stderr)
check("band files from main are the validator's baseline",
      "filter-bands sector-bands" in step_block("Verify only allowed data files changed vs main"))

print(f"\n{checks - failures}/{checks} checks passed")
sys.exit(1 if failures else 0)
