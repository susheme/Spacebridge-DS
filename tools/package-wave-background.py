#!/usr/bin/env python3
"""Build the portable Wave Background ZIP from the DS source (Python stdlib only)."""

import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import sys
import zipfile


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "effects" / "wave-background"
TOKEN_NAMES = ("--primary", "--text-secondary", "--gold-light", "--gold-deep", "--surface-1")
FILES = ("wave-background.js", "wave-background.css", "example.html", "example.css", "README.md", "AGENTS.md")


def version():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    badge = re.search(r'<span\b(?=[^>]*\bid="dsVersionBadge")(?=[^>]*\bdata-version="v?([0-9]+\.[0-9]+\.[0-9]+)")[^>]*>', html)
    if not badge:
        raise ValueError("Missing DS version badge in index.html")
    return badge.group(1)


def token_css():
    source = (ROOT / "js" / "tokens.js").read_text(encoding="utf-8")
    # Match the source's literal color records only. Changed record syntax or
    # non-solid values fail explicitly instead of silently inventing defaults.
    records = re.findall(r"\{\s*name:\s*'(--[\w-]+)'\s*,\s*light:\s*'([^']+)'\s*,\s*dark:\s*'([^']+)'\s*\}", source)
    palette = {}
    for name in TOKEN_NAMES:
        matches = [(light, dark) for key, light, dark in records if key == name]
        if len(matches) != 1 or any(not re.fullmatch(r"#[0-9A-Fa-f]{6}", color) for color in matches[0]):
            raise ValueError(f"Expected exactly one literal light/dark solid color record for {name}")
        palette[name] = matches[0]
    lines = ["/* Generated from js/tokens.js by tools/package-wave-background.py. Do not edit. */",
             "/* Optional standalone colors. Existing DS consumers use their DS tokens instead. */"]
    for selector, mode in ((":root, [data-theme=\"light\"]", 0), ("[data-theme=\"dark\"]", 1)):
        lines.append(selector + " {")
        lines.extend(f"  {name}: {palette[name][mode]};" for name in TOKEN_NAMES)
        lines.append("}")
    return ("\n".join(lines) + "\n").encode("utf-8")


def archive(ds_version, colors):
    files = {name: (SOURCE / name).read_bytes() for name in FILES}
    files["tokens.css"] = colors
    files.update({name: (ROOT / name).read_bytes() for name in ("LICENSE", "NOTICE")})
    manifest = {
        "component": "Wave Background",
        "dsVersion": ds_version,
        "source": "https://github.com/susheme/Spacebridge-DS/tree/main/effects/wave-background",
        "files": {name: {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()} for name, data in sorted(files.items())},
    }
    files["manifest.json"] = (json.dumps(manifest, indent=2, sort_keys=True) + "\n").encode("utf-8")
    buffer = io.BytesIO()
    prefix = f"spacebridge-wave-background-{ds_version}/"
    with zipfile.ZipFile(buffer, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as output:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo(prefix + name, date_time=(1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            output.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    return buffer.getvalue(), files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check generated tokens and ZIP without writing")
    parser.add_argument("--output-dir", type=Path, default=ROOT / "downloads", help="Archive destination")
    args = parser.parse_args()
    ds_version = version()
    colors = token_css()
    data, files = archive(ds_version, colors)
    destination = args.output_dir / f"spacebridge-wave-background-{ds_version}.zip"
    checksum = destination.with_suffix(".zip.sha256")
    digest = hashlib.sha256(data).hexdigest()
    checksum_data = f"{digest}  {destination.name}\n".encode("utf-8")
    generated = {SOURCE / "tokens.css": colors, destination: data, checksum: checksum_data}
    if args.check:
        stale = [str(file.relative_to(ROOT) if file.is_relative_to(ROOT) else file) for file, expected in generated.items() if not file.exists() or file.read_bytes() != expected]
        if stale:
            raise ValueError("Out-of-date generated files: " + ", ".join(stale))
    else:
        for file, content in generated.items():
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(content)
    print(f"{'Verified' if args.check else 'Built'} {destination.name}: {len(data):,} bytes, {len(files)} files")
    print(f"SHA-256 {digest}")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        print(f"Wave Background package: {error}", file=sys.stderr)
        sys.exit(1)
