"""
Builds cache-busted, universal single-file production bundles (app.js & portal.js)
from the clean modular source trees (js/ and portal/js/) so both HTTP hosts
(Render, localhost) and offline file:// links run identically with 1 request.
"""

import os
import re

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def strip_esm(txt):
    txt = re.sub(r"(?ms)^import\s+[\s\S]*?from\s+['\"][^'\"]+['\"];\s*", "", txt)
    txt = re.sub(r"(?ms)^export\s*\{[\s\S]*?\};\s*", "", txt)
    txt = re.sub(r"(?m)^export\s+(?=(?:const|let|var|async\s+function|function)\b)", "", txt)
    return txt


def build_website_bundle():
    files = [
        os.path.join("js", "core", "config.js"),
        os.path.join("js", "core", "api-client.js"),
        os.path.join("js", "core", "viewport.js"),
        os.path.join("js", "modules", "intro-preloader.js"),
        os.path.join("js", "modules", "hero-canvases.js"),
        os.path.join("js", "modules", "tuttu-hero-rig.js"),
        os.path.join("js", "modules", "ai-math-lab.js"),
        os.path.join("js", "modules", "topics-booking.js"),
        os.path.join("js", "main.js"),
    ]
    out_chunks = [
        "// SIMMATHS Universal Website Bundle (compiled from modular js/ sources)\n",
        "(function () {\n",
    ]
    for rel in files:
        src = open(os.path.join(BASE_DIR, rel), "r", encoding="utf-8").read()
        out_chunks.append(f"\n// --- {rel} ---\n" + strip_esm(src))
    out_chunks.append("\n})();\n")
    out_path = os.path.join(BASE_DIR, "app.js")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("".join(out_chunks))
    print(f"Built app.js ({os.path.getsize(out_path) // 1024} KB)")


def build_portal_bundle():
    files = [
        os.path.join("portal", "js", "state.js"),
        os.path.join("portal", "js", "api-client.js"),
        os.path.join("portal", "js", "modules", "shared.js"),
        os.path.join("portal", "js", "modules", "auth.js"),
        os.path.join("portal", "js", "modules", "student.js"),
        os.path.join("portal", "js", "modules", "staff.js"),
        os.path.join("portal", "js", "modules", "admin.js"),
    ]
    fn_names = []
    out_chunks = [
        "// SIMMATHS Universal Portal & Admin Bundle (compiled from modular portal/js/ sources)\n",
        "(function () {\n",
    ]
    for rel in files:
        src = open(os.path.join(BASE_DIR, rel), "r", encoding="utf-8").read()
        fn_names.extend(re.findall(r"^(?:async\s+)?function\s+([A-Za-z0-9_]+)\s*\(", src, re.M))
        out_chunks.append(f"\n// --- {rel} ---\n" + strip_esm(src))

    main_src = open(os.path.join(BASE_DIR, "portal", "js", "main.js"), "r", encoding="utf-8").read()
    main_clean = strip_esm(main_src)
    # Replace namespace prefix references (`auth.X`, `shared.X`, etc.) & Object.assign(window, ...)
    unique_fns = sorted(set(fn_names))
    assign_list = ", ".join(f"{name}: typeof {name} !== 'undefined' ? {name} : undefined" for name in unique_fns)
    main_clean = re.sub(
        r"Object\.assign\(\s*window[\s\S]*?\);",
        f"Object.assign(window, {{ {assign_list} }});",
        main_clean,
    )
    main_clean = re.sub(r"\b(?:auth|student|staff|admin|shared)\.", "", main_clean)
    # Guard DOMContentLoaded in case document is already interactive
    main_clean = main_clean.replace(
        "document.addEventListener('DOMContentLoaded', async () => {",
        "async function bootSimmathsPortal() {",
    )
    main_clean = main_clean.rstrip()
    if main_clean.endswith("});"):
        main_clean = main_clean[:-3] + "}\nif (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', bootSimmathsPortal); } else { bootSimmathsPortal(); }\n"

    out_chunks.append("\n// --- portal/js/main.js ---\n" + main_clean)
    out_chunks.append("\n})();\n")
    out_path = os.path.join(BASE_DIR, "portal.js")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("".join(out_chunks))
    print(f"Built portal.js ({os.path.getsize(out_path) // 1024} KB, {len(unique_fns)} window exports)")


if __name__ == "__main__":
    build_website_bundle()
    build_portal_bundle()
