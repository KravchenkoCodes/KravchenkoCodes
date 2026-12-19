#!/usr/bin/env python3
"""Total up GitHub traffic views across my public repos and write a shields.io badge.

GitHub only keeps 14 days of traffic per repo, so each run merges the latest
daily numbers into stats/repo-views-history.json (per repo, per day). The badge
file stats/repo-views.json is the sum of everything stored.
"""
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

API = "https://api.github.com"
TOKEN = os.environ.get("VIEWS_TOKEN")
STATS = Path("stats")
HISTORY = STATS / "repo-views-history.json"
BADGE = STATS / "repo-views.json"


def get(url):
    req = urllib.request.Request(url, headers={
        "Authorization": f"Bearer {TOKEN}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "profile-repo-views",
    })
    with urllib.request.urlopen(req) as r:
        return json.load(r), r.headers.get("Link", "")


def public_repos():
    url = f"{API}/user/repos?affiliation=owner&visibility=public&per_page=100"
    names = []
    while url:
        page, link = get(url)
        names += [r["full_name"] for r in page if not r["fork"]]
        url = next((p[p.index("<") + 1:p.index(">")] for p in link.split(",") if 'rel="next"' in p), None)
    return names


def main():
    if not TOKEN:
        sys.exit("VIEWS_TOKEN is not set. Add it as a repository secret.")
    STATS.mkdir(exist_ok=True)
    history = json.loads(HISTORY.read_text()) if HISTORY.exists() else {}

    for repo in public_repos():
        try:
            data, _ = get(f"{API}/repos/{repo}/traffic/views?per=day")
        except urllib.error.HTTPError as e:
            print(f"skip {repo}: HTTP {e.code}")
            continue
        days = history.setdefault(repo, {})
        for v in data.get("views", []):
            days[v["timestamp"][:10]] = v["count"]  # overwrite: the latest figure for a day wins

    total = sum(sum(days.values()) for days in history.values())
    HISTORY.write_text(json.dumps(history, indent=2, sort_keys=True) + "\n")
    BADGE.write_text(json.dumps({
        "schemaVersion": 1, "label": "repo views", "message": f"{total:,}", "color": "1f6feb",
    }) + "\n")
    print(f"total views: {total}")


if __name__ == "__main__":
    main()
