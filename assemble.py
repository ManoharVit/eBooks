"""Rebuild the offline collection using only Python's standard library."""
import argparse
import hashlib
import json
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "offline"


def copy_verified(entry):
    name = entry["name"]
    if Path(name).name != name:
        raise ValueError("Invalid filename")
    target = OUT / name
    if target.exists():
        with target.open("rb") as existing:
            digest = hashlib.sha256()
            for chunk in iter(lambda: existing.read(1024 * 1024), b""):
                digest.update(chunk)
        if digest.hexdigest() == entry["sha256"]:
            return "Already verified"
        raise ValueError(f"Move {target} aside first. It differs from the original.")
    with tempfile.TemporaryDirectory(dir=OUT) as folder:
        tmp = Path(folder) / name
        digest = hashlib.sha256()
        with tmp.open("wb") as output:
            for part in entry["files"]:
                source = (ROOT / part).resolve()
                if ROOT not in source.parents:
                    raise ValueError("File outside repository")
                with source.open("rb") as src:
                    for chunk in iter(lambda: src.read(1024 * 1024), b""):
                        digest.update(chunk)
                        output.write(chunk)
        if digest.hexdigest() != entry["sha256"]:
            raise ValueError(f"Checksum mismatch for {name}. Download a clean copy.")
        tmp.replace(target)
    return "Verified"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("filter", nargs="?", default="", help="Part of a filename, e.g. pro-git")
    args = parser.parse_args()
    items = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    selected = [e for e in items if args.filter.lower() in e["name"].lower()]
    if not selected:
        parser.error("No matching book. See manifest.json for available filenames.")
    OUT.mkdir(exist_ok=True)
    failures = 0
    for entry in selected:
        try:
            print(copy_verified(entry), entry["name"])
        except (ValueError, OSError) as error:
            failures += 1
            print("Error in", entry["name"], error)
    if failures:
        raise SystemExit(f"{failures} file(s) could not be assembled.")


if __name__ == "__main__":
    main()
