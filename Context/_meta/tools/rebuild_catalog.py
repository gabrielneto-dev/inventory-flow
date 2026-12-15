"""Reconstrói Context/_meta/catalog.jsonl a partir dos registros Markdown e valida a memória.

Uso (na raiz do projeto ou em qualquer lugar):
    python Context/_meta/tools/rebuild_catalog.py

Valida: campos obrigatórios, IDs duplicados, relações para IDs inexistentes,
IDs citados no corpo que não existem, e padrões óbvios de segredo.
Sai com código 1 se houver erro. Sem dependências externas.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

CONTEXT = Path(__file__).resolve().parents[2]
CATALOG = CONTEXT / "_meta" / "catalog.jsonl"
REQUIRED = ["id", "type", "title", "branch", "tags", "status", "created_at", "updated_at"]
RELATION_FIELDS = ["related", "depends_on", "source_ids", "supersedes", "superseded_by", "resolved_by"]
SKIP_DIRS = {CONTEXT / "_meta" / "templates"}
ID_RE = re.compile(r"\bCTX-[A-Z]{2,3}-\d{8}(?:-\d{4})?-[a-z0-9-]+[a-z0-9]")
SECRET_PATTERNS = [
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    re.compile(r"\bsk-[A-Za-z0-9_-]{20,}"),
    re.compile(r"\bAIza[0-9A-Za-z_-]{30,}"),
    re.compile(r"\bBearer\s+[A-Za-z0-9._-]{20,}"),
    re.compile(r"(?i)\b(api[_-]?key|apikey|token|password|secret)\b\s*[\"']?\s*[:=]\s*[\"']?[A-Za-z0-9._-]{16,}"),
]


def parse_scalar(v: str):
    v = v.strip()
    if v in ("", "null", "~"):
        return None
    if v.startswith("[") and v.endswith("]"):
        inner = v[1:-1].strip()
        return [x.strip().strip("'\"") for x in inner.split(",") if x.strip()] if inner else []
    return v.strip("'\"")


def parse_frontmatter(text: str):
    if not text.startswith("---"):
        return None, text
    end = text.find("\n---", 3)
    if end == -1:
        return None, text
    block, body = text[3:end].strip("\n"), text[end + 4:]
    data: dict = {}
    key = None
    for line in block.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        m = re.match(r"^\s+-\s+(.*)$", line)
        if m and key:
            if not isinstance(data.get(key), list):
                data[key] = []
            data[key].append(parse_scalar(m.group(1)))
            continue
        m = re.match(r"^([A-Za-z_][\w-]*):\s*(.*)$", line)
        if m:
            key = m.group(1)
            data[key] = parse_scalar(m.group(2)) if m.group(2).strip() else []
    for k, v in data.items():
        if v == [] and k not in ("tags",) + tuple(RELATION_FIELDS):
            data[k] = None
    return data, body


def as_list(v):
    if v is None:
        return []
    return v if isinstance(v, list) else [v]


def main() -> int:
    records, errors, warnings = [], [], []
    seen: dict[str, str] = {}
    body_refs: list[tuple[str, str]] = []

    for path in sorted(CONTEXT.rglob("*.md")):
        if any(d in path.parents for d in SKIP_DIRS) or path.name == "README.md":
            continue
        rel = path.relative_to(CONTEXT).as_posix()
        text = path.read_text(encoding="utf-8")
        for pat in SECRET_PATTERNS:
            if pat.search(text):
                errors.append(f"{rel}: possível segredo ({pat.pattern[:30]}...)")
        fm, body = parse_frontmatter(text)
        if fm is None:
            if rel not in ("MAP.md", "STATE.md", "_meta/changelog.md"):
                warnings.append(f"{rel}: sem frontmatter")
            body_refs += [(rel, i) for i in ID_RE.findall(text)]
            continue
        missing = [k for k in REQUIRED if fm.get(k) in (None, "")]
        if missing:
            errors.append(f"{rel}: campos obrigatórios ausentes: {missing}")
        rid = fm.get("id")
        if rid:
            if rid in seen:
                errors.append(f"ID duplicado {rid}: {seen[rid]} e {rel}")
            seen[rid] = rel
        body_refs += [(rel, i) for i in ID_RE.findall(body)]
        records.append((rel, fm))

    for rel, fm in records:
        for field in RELATION_FIELDS:
            for ref in as_list(fm.get(field)):
                if ref and ref.startswith("CTX-") and ref not in seen:
                    errors.append(f"{rel}: {field} aponta para id inexistente {ref}")
        if fm.get("status") == "superseded" and not fm.get("superseded_by"):
            warnings.append(f"{rel}: superseded sem superseded_by")
    for rel, ref in body_refs:
        if ref not in seen:
            errors.append(f"{rel}: corpo cita id inexistente {ref}")

    lines = []
    for rel, fm in sorted(records, key=lambda r: str(r[1].get("id"))):
        lines.append(json.dumps({
            "id": fm.get("id"),
            "type": fm.get("type"),
            "title": fm.get("title"),
            "branch": fm.get("branch"),
            "tags": as_list(fm.get("tags")),
            "status": fm.get("status"),
            "updated_at": fm.get("updated_at"),
            "path": rel,
        }, ensure_ascii=False))
    CATALOG.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")

    print(f"catalog: {len(lines)} registros -> {CATALOG.relative_to(CONTEXT.parent).as_posix()}")
    for w in warnings:
        print("AVISO:", w)
    for e in sorted(set(errors)):
        print("ERRO:", e)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
