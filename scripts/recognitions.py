#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ranking semanal y celebraciones del tablero en #reconocimientos.

Dos modos:
  --mode weekly      Publica el ranking semanal por pareja (tarjetas en Hecho).
  --mode milestones  Detecta tarjetas nuevas en Hecho e hitos y los celebra.

En milestones guarda una foto (recognition-state.json) para no repetir avisos;
la primera ejecución solo toma línea base. Usa el mismo token de lectura de
Projects que el feed y el webhook de #reconocimientos.

Variables de entorno:
    PROJECT_TOKEN          PAT de solo lectura de Projects
    PROJECT_OWNER          dueño del proyecto (LatteMiguelangel)
    PROJECT_NUMBER         número del proyecto (3)
    DISCORD_RECONOCIMIENTOS_WEBHOOK_URL  webhook de #reconocimientos
    GITHUB_GRAPHQL_URL     opcional

Solo biblioteca estándar de Python 3.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import feed_projects as fp  # noqa: E402

STATE_SCHEMA = 1
PAIR_THRESHOLDS = (3, 5, 7, 10)
TOTAL_THRESHOLDS = (1, 5, 10, 20, 30, 50)
RF_THRESHOLDS = (1, 5, 10, 14)
ORDER = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "Swing"]


def _hecho(item):
    return fp.norm(item.get("status")) == "hecho"


def _en_curso(item):
    return fp.norm(item.get("status")) == "en curso"


def pareja_of(item):
    p = item.get("pareja")
    if p:
        return str(p)
    for label in item.get("labels") or []:
        if label.casefold().startswith("squad/"):
            return label.split("/", 1)[1].strip() or "Sin pareja"
    return "Sin pareja"


def modulo_of(item):
    m = item.get("modulo")
    if m:
        return str(m)
    for label in item.get("labels") or []:
        if label.casefold().startswith("module/"):
            return label.split("/", 1)[1].strip() or ""
    return ""


def _shorten(text, limit=72):
    text = " ".join(str(text or "").split())
    if len(text) <= limit:
        return text
    return text[: limit - 1].rstrip() + "…"


def _rf_code(item):
    for label in item.get("labels") or []:
        if label.casefold().startswith("rf/"):
            suffix = label.split("/", 1)[1].strip()
            if suffix:
                return "RF-" + suffix.upper()
    return None


def _sort_pairs(pairs):
    def key(name):
        if name in ORDER:
            return (0, ORDER.index(name), "")
        if name == "Sin pareja":
            return (2, 0, name)
        return (1, 0, name)
    return sorted(pairs, key=key)


def ranking_message(items, now):
    vet = now.astimezone(fp.VET)
    stats = {}
    for item in items.values():
        pair = pareja_of(item)
        row = stats.setdefault(pair, {"hechas": 0, "curso": 0, "total": 0})
        row["total"] += 1
        if _hecho(item):
            row["hechas"] += 1
        elif _en_curso(item):
            row["curso"] += 1

    hechas = [p for p, r in stats.items() if r["hechas"] > 0]
    activas = [p for p, r in stats.items() if r["hechas"] > 0 or r["curso"] > 0]
    hechas.sort(key=lambda p: (-stats[p]["hechas"], -stats[p]["curso"], _sort_pairs([p])[0]))
    activas.sort(key=lambda p: (-stats[p]["hechas"], -stats[p]["curso"], _sort_pairs([p])[0]))

    lines = [f"🏆 **Ranking semanal** · UNEG Conecta Académico",
             f"-# {vet.strftime('%d/%m/%Y %H:%M')} VET"]

    if activas:
        medals = ["🥇", "🥈", "🥉"]
        lines.append("")
        pos = 0
        for pair in activas[:10]:
            row = stats[pair]
            if row["hechas"] > 0:
                icon = medals[pos] if pos < len(medals) else "•"
                pos += 1
            else:
                icon = "•"
            extra = []
            extra.append(f"{row['hechas']} en Hecho")
            if row["curso"]:
                extra.append(f"{row['curso']} en curso")
            lines.append(f"{icon} **{pair}** · " + " · ".join(extra))
    else:
        lines.append("")
        lines.append("Aún no hay tarjetas en Hecho ni en curso. ¡La primera cuenta doble! 🚀")

    total_hechas = sum(1 for item in items.values() if _hecho(item))
    rf_done = sorted({c for item in items.values() if _hecho(item) for c in [_rf_code(item)] if c})
    rf_label = f"{len(rf_done)}/14"
    lines.append("")
    lines.append(f"🎯 **{total_hechas}** tarjeta{'s' if total_hechas != 1 else ''} en Hecho · "
                 f"**{rf_label}** RF completados")
    lines.append("-# El tablero manda · el detalle vive en #github-projects")
    return "\n".join(lines)


def _baseline_state(meta, owner, number, items, now):
    return {
        "schema": STATE_SCHEMA,
        "saved_at": now.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "project": {"owner": owner, "number": int(number), "title": meta.get("title")},
        "items": {k: items[k] for k in sorted(items)},
    }


def _load_state(path, owner, number):
    p = Path(path)
    if not p.exists():
        return None, "primera ejecución (sin foto previa)"
    try:
        raw = json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        return None, f"foto previa ilegible ({exc})"
    if not isinstance(raw, dict) or raw.get("schema") != STATE_SCHEMA or not isinstance(raw.get("items"), dict):
        return None, "foto previa con formato desconocido"
    proj = raw.get("project") or {}
    if fp.norm(proj.get("owner")) != fp.norm(owner) or str(proj.get("number")) != str(number):
        return None, "la foto previa es de otro proyecto"
    return raw, ""


def _save_state(path, state):
    p = Path(path)
    if p.parent and not p.parent.exists():
        p.parent.mkdir(parents=True, exist_ok=True)
    data = json.dumps(state, ensure_ascii=False, indent=1, sort_keys=True) + "\n"
    fd, tmp = tempfile.mkstemp(prefix="recognition-state-", suffix=".tmp", dir=str(p.parent or "."))
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(data)
        os.replace(tmp, p)
    except Exception:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise


def milestone_messages(old_items, new_items):
    msgs = []
    newly_done = []
    for iid, item in new_items.items():
        prev = old_items.get(iid)
        if _hecho(item) and (prev is None or not _hecho(prev)):
            newly_done.append(item)

    for item in sorted(newly_done, key=lambda x: (pareja_of(x), _shorten(x.get("title"), 200))):
        pair = pareja_of(item)
        mod = modulo_of(item)
        rf = _rf_code(item)
        title = _shorten(item.get("title"), 72)
        label = f"{rf} · {title}" if rf else title
        link = fp._link(item)
        suffix = " · ".join(x for x in [mod, pair, link] if x)
        line = f"🎉 **¡A Hecho!** · **{label}**"
        if suffix:
            line += f"\n-# {suffix}"
        msgs.append(line)

    def counts(items):
        per_pair = {}
        for item in items.values():
            if _hecho(item):
                pair = pareja_of(item)
                per_pair[pair] = per_pair.get(pair, 0) + 1
        rf = {c for item in items.values() if _hecho(item) for c in [_rf_code(item)] if c}
        return per_pair, rf

    old_pair, old_rf = counts(old_items)
    new_pair, new_rf = counts(new_items)
    total_old = sum(old_pair.values())
    total_new = sum(new_pair.values())

    for threshold in TOTAL_THRESHOLDS:
        if total_old < threshold <= total_new:
            msgs.append(f"🚀 **Hito del equipo:** ¡{threshold} tarjeta{'s' if threshold != 1 else ''} en Hecho! "
                        f"Sigan así, UNEG Conecta Académico 💪")
    for pair in _sort_pairs(set(old_pair) | set(new_pair)):
        o = old_pair.get(pair, 0)
        n = new_pair.get(pair, 0)
        for threshold in PAIR_THRESHOLDS:
            if o < threshold <= n:
                msgs.append(f"🔥 **{pair}** llegó a **{threshold}** tarjetas en Hecho")
    for threshold in RF_THRESHOLDS:
        if len(old_rf) < threshold <= len(new_rf):
            msgs.append(f"📚 **RF completados:** {threshold}/14 · ¡pedazo de avance del equipo!")

    # Evitar mensajes duplicados exactos si hay varias tarjetas del mismo hito.
    out, seen = [], set()
    for msg in msgs:
        if msg not in seen:
            seen.add(msg)
            out.append(msg)
    return out


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description="Ranking semanal y celebraciones de UNEG Conecta Académico.")
    parser.add_argument("--mode", choices=("weekly", "milestones"), required=True)
    parser.add_argument("--state", default=os.environ.get("RECOGNITION_STATE_FILE", "").strip() or "recognition-state.json",
                        help="foto para el modo milestones (por defecto recognition-state.json)")
    parser.add_argument("--dry-run", action="store_true",
                        help="muestra los mensajes sin publicar ni guardar estado")
    parser.add_argument("--status-field", default=os.environ.get("PROJECT_STATUS_FIELD", "").strip() or "Status")
    parser.add_argument("--now", default="", help=argparse.SUPPRESS)
    return parser.parse_args(argv)


def _parse_now(raw):
    if not raw:
        return datetime.now(timezone.utc)
    try:
        value = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    except ValueError:
        raise fp.FeedError(f"--now inválido: {raw!r}")
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def main(argv=None):
    args = parse_args(argv)

    def log(msg=""):
        print(msg, flush=True)

    try:
        token = os.environ.get("PROJECT_TOKEN", "").strip()
        owner = os.environ.get("PROJECT_OWNER", "").strip()
        number_raw = os.environ.get("PROJECT_NUMBER", "").strip()
        webhook = os.environ.get("DISCORD_RECONOCIMIENTOS_WEBHOOK_URL", "").strip()
        gql_url = os.environ.get("GITHUB_GRAPHQL_URL", "").strip() or fp.GQL_DEFAULT
        missing = [name for name, val in (("PROJECT_TOKEN", token), ("PROJECT_OWNER", owner),
                                           ("PROJECT_NUMBER", number_raw)) if not val]
        if not args.dry_run and not webhook:
            missing.append("DISCORD_RECONOCIMIENTOS_WEBHOOK_URL")
        if missing:
            log(f"ERROR: faltan variables de entorno: {', '.join(missing)}")
            return 2
        try:
            number = int(number_raw)
        except ValueError:
            log(f"ERROR: PROJECT_NUMBER debe ser un número entero (recibido {number_raw!r})")
            return 2
        if number <= 0:
            log("ERROR: PROJECT_NUMBER debe ser mayor que 0")
            return 2
        if not args.dry_run and not webhook.lower().startswith(("https://", "http://")):
            log("ERROR: DISCORD_RECONOCIMIENTOS_WEBHOOK_URL no parece una URL válida")
            return 2

        now = _parse_now(args.now)
        meta, items = fp.fetch_project(owner, number, token, gql_url, args.status_field)
        log(f"Proyecto: «{meta.get('title')}» (#{meta.get('number')}) · {len(items)} tarjeta(s)")

        if args.mode == "weekly":
            msg = ranking_message(items, now)
            if args.dry_run:
                log("== Simulación (sin publicar en Discord) ==")
                log(msg)
                return 0
            fp.post_discord(webhook, msg)
            log("Ranking semanal publicado en #reconocimientos.")
            return 0

        # milestones
        raw, reason = _load_state(args.state, owner, number)
        state = _baseline_state(meta, owner, number, items, now)
        if raw is None:
            if args.dry_run:
                log(f"Línea base ({reason}): no se publicaría nada; se guardaría la foto.")
                return 0
            _save_state(args.state, state)
            log(f"Línea base guardada ({reason}); no se publica nada.")
            return 0

        msgs = milestone_messages(raw["items"], items)
        if args.dry_run:
            log("== Simulación (sin publicar en Discord ni guardar estado) ==")
            if not msgs:
                log("Sin novedades de Hecho ni hitos.")
            else:
                log(f"Se publicaría{'n' if len(msgs) > 1 else ''} {len(msgs)} mensaje(s):")
                for i, m in enumerate(msgs, 1):
                    log(f"--- Mensaje {i}/{len(msgs)} ---")
                    log(m)
            return 0

        if not msgs:
            if raw.get("items") != state["items"]:
                _save_state(args.state, state)
                log("Sin novedades de Hecho; se actualizó la foto sin publicar nada.")
            else:
                log("Sin novedades de Hecho ni hitos; no se publica nada.")
            return 0

        for i, msg in enumerate(msgs, 1):
            if len(msg) > fp.DISCORD_LIMIT:
                raise fp.FeedError(f"mensaje de celebración demasiado largo ({len(msg)} caracteres)")
            fp.post_discord(webhook, msg)
            if i < len(msgs):
                fp.time.sleep(0.3)
        _save_state(args.state, state)
        log(f"Publicado{'s' if len(msgs) > 1 else ''} {len(msgs)} mensaje(s) de reconocimiento · estado guardado")
        return 0
    except fp.FeedError as exc:
        log(f"ERROR: {exc}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
