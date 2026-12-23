#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Publica en Discord (#github-projects) los cambios de estado del tablero.

Lee el proyecto de GitHub Projects (solo lectura), lo compara con una foto
previa (feed-state.json) y envía al webhook de Discord únicamente lo que cambió:
tarjetas que entran al tablero, que cambian de estado («Status», con «Estado» como
alias) o que salen.

- Si no hay cambios, no publica nada.
- La primera vez (o si se pierde la foto) publica un único resumen
  «Feed conectado · N tarjetas» y toma línea base; no inunda el canal.
- El estado solo se guarda si todos los mensajes se publicaron bien.

Uso:
    python scripts/feed_projects.py              # publica si hay cambios
    python scripts/feed_projects.py --dry-run    # muestra los mensajes, no publica ni guarda

Variables de entorno:
    PROJECT_TOKEN          PAT de solo lectura de Projects (read:project / Projects: Read)
    PROJECT_OWNER          dueño del proyecto (LatteMiguelangel)
    PROJECT_NUMBER         número del proyecto (lo imprime setup_github.py)
    DISCORD_WEBHOOK_URL    webhook de #github-projects (solo en ejecución real)
    PROJECT_STATUS_FIELD   opcional; nombre del campo de estado (por defecto «Status»)
    GITHUB_GRAPHQL_URL     opcional; por defecto https://api.github.com/graphql

Solo biblioteca estándar de Python 3.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import tempfile
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

GQL_DEFAULT = "https://api.github.com/graphql"
STATE_SCHEMA = 1
DISCORD_LIMIT = 2000
STATUS_ORDER = ["Backlog", "Listo", "En curso", "En review", "Hecho"]
STATUS_ALIASES = ["Status", "Estado"]
VET = timezone(timedelta(hours=-4))
TITLE_MAX = 72

Q_PROJECT_ITEMS = """
query ProjectItems($owner: String!, $number: Int!, $after: String) {
  user(login: $owner) {
    projectV2(number: $number) {
      id
      number
      title
      url
      items(first: 100, after: $after) {
        pageInfo { hasNextPage endCursor }
        nodes {
          id
          type
          isArchived
          content {
            __typename
            ... on Issue {
              number
              title
              url
              labels(first: 30) { nodes { name } }
              assignees(first: 10) { nodes { login name } }
            }
            ... on PullRequest {
              number
              title
              url
              labels(first: 30) { nodes { name } }
              assignees(first: 10) { nodes { login name } }
            }
            ... on DraftIssue {
              title
            }
          }
          fieldValues(first: 30) {
            nodes {
              __typename
              ... on ProjectV2ItemFieldSingleSelectValue {
                name
                field {
                  ... on ProjectV2Field { name }
                  ... on ProjectV2SingleSelectField { name }
                  ... on ProjectV2IterationField { name }
                  ... on ProjectV2MultiSelectField { name }
                }
              }
            }
          }
        }
      }
    }
  }
}
"""


class FeedError(Exception):
    pass


def norm(value):
    return " ".join(str(value or "").strip().casefold().split())


# --------------------------------------------------------------------------
# GitHub GraphQL
# --------------------------------------------------------------------------

def graphql(url, token, query, variables):
    body = json.dumps({"query": query, "variables": variables}).encode("utf-8")
    req = urllib.request.Request(url, data=body, method="POST")
    req.add_header("Authorization", f"Bearer {token}")
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", "uneg-conecta-feed")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            text = resp.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:300]
        raise FeedError(f"GitHub GraphQL → HTTP {exc.code}: {detail}")
    except urllib.error.URLError as exc:
        raise FeedError(f"sin conexión con GitHub: {exc.reason}")
    try:
        data = json.loads(text)
    except ValueError:
        raise FeedError("respuesta no JSON de GitHub (GraphQL)")
    if data.get("errors"):
        msgs = []
        for err in data["errors"][:5]:
            if isinstance(err, dict):
                m = err.get("message", "error")
                if err.get("type"):
                    m += f" [{err['type']}]"
                msgs.append(m)
            else:
                msgs.append(str(err))
        raise FeedError("GitHub GraphQL: " + "; ".join(msgs))
    return data.get("data") or {}


def _labels_from(content):
    nodes = ((content.get("labels") or {}).get("nodes")) or []
    return sorted({str(n["name"]) for n in nodes if isinstance(n, dict) and n.get("name")})


def _status_from(node, status_keys):
    values = [v for v in (((node.get("fieldValues") or {}).get("nodes")) or [])
              if isinstance(v, dict) and v.get("__typename") == "ProjectV2ItemFieldSingleSelectValue"]
    for v in values:
        fname = norm((v.get("field") or {}).get("name"))
        if fname in status_keys.get("exact", set()):
            return v.get("name") or None
    for v in values:
        fname = norm((v.get("field") or {}).get("name"))
        if fname in status_keys.get("fallback", set()):
            return v.get("name") or None
    return None


def _single_select_from(node, field_name):
    want = norm(field_name)
    values = [v for v in (((node.get("fieldValues") or {}).get("nodes")) or [])
              if isinstance(v, dict) and v.get("__typename") == "ProjectV2ItemFieldSingleSelectValue"]
    for v in values:
        if norm((v.get("field") or {}).get("name")) == want:
            return v.get("name") or None
    return None


def _assignees_from(content):
    nodes = ((content.get("assignees") or {}).get("nodes")) or []
    out = []
    for n in nodes:
        if not isinstance(n, dict):
            continue
        login = n.get("login")
        name = n.get("name") or login
        if login or name:
            out.append({"login": login or "", "name": name or login or ""})
    return sorted(out, key=lambda x: (x.get("login", "").casefold(), x.get("name", "").casefold()))


def normalize_item(node, status_keys):
    content = node.get("content") or {}
    ntype = node.get("type") or ""
    kind = {"ISSUE": "issue", "PULL_REQUEST": "pr", "DRAFT_ISSUE": "draft"}.get(ntype, "other")
    title = content.get("title")
    if not title:
        title = "(elemento sin acceso)" if not content else "(sin título)"
    item = {
        "title": " ".join(str(title).split()),
        "kind": kind,
        "status": _status_from(node, status_keys),
        "labels": _labels_from(content),
        "pareja": _single_select_from(node, "Pareja"),
        "modulo": _single_select_from(node, "Módulo"),
        "assignees": _assignees_from(content),
    }
    if isinstance(content.get("number"), int):
        item["number"] = content["number"]
    if content.get("url"):
        item["url"] = str(content["url"])
    return item


def fetch_project(owner, number, token, gql_url, status_field):
    exact = {norm(status_field)}
    fallback = {norm(x) for x in STATUS_ALIASES}
    status_keys = {"exact": exact, "fallback": fallback - exact}

    items = {}
    after = None
    meta = None
    seen_cursors = set()
    for _ in range(200):
        data = graphql(gql_url, token, Q_PROJECT_ITEMS,
                       {"owner": owner, "number": int(number), "after": after})
        user = data.get("user")
        if not user:
            raise FeedError(f"no existe la cuenta de GitHub «{owner}»")
        project = user.get("projectV2")
        if not project:
            raise FeedError(
                f"no se encontró el proyecto #{number} de «{owner}» "
                "(revisa PROJECT_NUMBER y que el token pueda leer Projects)")
        if meta is None:
            meta = {"id": project.get("id"), "number": project.get("number"),
                    "title": project.get("title"), "url": project.get("url")}
        conn = project.get("items") or {}
        for node in conn.get("nodes") or []:
            if not isinstance(node, dict) or not node.get("id"):
                continue
            items[str(node["id"])] = normalize_item(node, status_keys)
        info = conn.get("pageInfo") or {}
        if not info.get("hasNextPage"):
            break
        after = info.get("endCursor")
        if not after or after in seen_cursors:
            raise FeedError("paginación de elementos del proyecto inconsistente")
        seen_cursors.add(after)
    else:
        raise FeedError("demasiados elementos en el proyecto (límite de páginas alcanzado)")
    return meta, items


# --------------------------------------------------------------------------
# Estado (snapshot)
# --------------------------------------------------------------------------

def load_state(path):
    """Devuelve (items, motivo_si_no_sirve). items=None => tomar línea base."""
    p = Path(path)
    if not p.exists():
        return None, "primera ejecución (sin foto previa)"
    try:
        raw = json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        return None, f"foto previa ilegible ({exc})"
    if not isinstance(raw, dict) or raw.get("schema") != STATE_SCHEMA:
        return None, "foto previa con formato desconocido"
    if not isinstance(raw.get("items"), dict):
        return None, "foto previa sin elementos"
    return raw, ""


def save_state(path, state):
    p = Path(path)
    if p.parent and not p.parent.exists():
        p.parent.mkdir(parents=True, exist_ok=True)
    data = json.dumps(state, ensure_ascii=False, indent=1, sort_keys=True) + "\n"
    fd, tmp = tempfile.mkstemp(prefix="feed-state-", suffix=".tmp", dir=str(p.parent or "."))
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


# --------------------------------------------------------------------------
# Mensajes
# --------------------------------------------------------------------------

def _shorten(text, limit=TITLE_MAX):
    text = " ".join(str(text or "").split())
    if len(text) <= limit:
        return text
    return text[: limit - 1].rstrip() + "…"


def tags(item):
    """Devuelve (código, [contexto]) a partir de las etiquetas de la tarjeta."""
    rf = module = squad = None
    for label in item.get("labels") or []:
        low = label.casefold()
        if low.startswith("rf/") and rf is None:
            suffix = label.split("/", 1)[1].strip()
            if suffix:
                rf = "RF-" + suffix.upper()
        elif low.startswith("module/") and module is None:
            module = label.split("/", 1)[1].strip() or None
        elif low.startswith("squad/") and squad is None:
            squad = label.split("/", 1)[1].strip() or None
    if rf:
        code, ctx = rf, [module, squad]
    elif module:
        code, ctx = module, [squad]
    elif squad:
        code, ctx = squad, []
    else:
        code, ctx = None, []
    return code, [c for c in ctx if c]


def _link(item):
    number, url = item.get("number"), item.get("url")
    if isinstance(number, int) and url:
        return f"[#{number}]({url})"
    return ""


def _bold_title(item):
    code, _ = tags(item)
    title = _shorten(item.get("title"))
    if code:
        title = f"{code} · {title}"
    return f"**{title}**"


def _suffix(item, parts):
    """Une contexto, enlace y demás con ' · '."""
    out = ""
    for part in parts:
        if part:
            out += f" · {part}"
    return out


def line_added(item):
    code, ctx = tags(item)
    status = item.get("status") or "Sin estado"
    return f"➕ {_bold_title(item)} · nuevo en **{status}**{_suffix(item, ctx + [_link(item)])}"


def line_moved(old, new):
    code, ctx = tags(new)
    old_s = old.get("status") or "Sin estado"
    new_s = new.get("status") or "Sin estado"
    new_shown = f"**{new_s}**" if new.get("status") else new_s
    return f"• {_bold_title(new)} · {old_s} → {new_shown}{_suffix(new, ctx + [_link(new)])}"


def line_removed(old):
    code, ctx = tags(old)
    return f"➖ {_bold_title(old)} · salió del tablero{_suffix(old, ctx + [_link(old)])}"


def status_counts(items):
    counts = {}
    for item in items.values():
        key = item.get("status") or "Sin estado"
        counts[key] = counts.get(key, 0) + 1
    parts = []
    used = set()
    for st in STATUS_ORDER:
        if counts.get(st):
            parts.append(f"{st} {counts[st]}")
            used.add(st)
    for st in sorted(k for k in counts if k not in used and k != "Sin estado"):
        parts.append(f"{st} {counts[st]}")
    if counts.get("Sin estado"):
        parts.append(f"Sin estado {counts['Sin estado']}")
    return parts


def baseline_message(items):
    n = len(items)
    if n == 0:
        return "🔗 **Feed conectado** · el tablero aún no tiene tarjetas"
    head = f"🔗 **Feed conectado** · {n} tarjeta{'s' if n != 1 else ''} en el tablero"
    counts = status_counts(items)
    if counts:
        return head + "\n-# " + " · ".join(counts)
    return head


def header(now):
    vet = now.astimezone(VET)
    return f"**Cambios en el tablero** · {vet.strftime('%d/%m %H:%M')} VET"


def diff_items(old_items, new_items):
    """Devuelve las líneas de cambio en orden: altas, cambios de estado y bajas."""
    added, moved, removed = [], [], []
    for iid, item in new_items.items():
        prev = old_items.get(iid)
        if prev is None:
            added.append(line_added(item))
        elif (prev.get("status") or None) != (item.get("status") or None):
            moved.append(line_moved(prev, item))
    for iid, prev in old_items.items():
        if iid not in new_items:
            removed.append(line_removed(prev))
    return added + moved + removed


def chunk_lines(first_line, lines, limit=DISCORD_LIMIT):
    """Agrupa líneas en mensajes de Discord de hasta `limit` caracteres."""
    messages = []
    cur = first_line[:limit] if first_line else ""
    for line in lines:
        line = line[:limit]
        if not cur:
            cur = line
        elif len(cur) + 1 + len(line) <= limit:
            cur = cur + "\n" + line
        else:
            messages.append(cur)
            cur = line
    if cur:
        messages.append(cur)
    return messages


def build_state(meta, owner, number, items, now):
    return {
        "schema": STATE_SCHEMA,
        "saved_at": now.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "project": {"owner": owner, "number": int(number), "title": meta.get("title")},
        "items": {k: items[k] for k in sorted(items)},
    }


# --------------------------------------------------------------------------
# Discord
# --------------------------------------------------------------------------

def post_discord(webhook_url, content, attempts=4, embeds=None, allowed_mentions=None):
    payload = {
        "content": content,
        "allowed_mentions": allowed_mentions if allowed_mentions is not None else {"parse": []},
    }
    if embeds:
        payload["embeds"] = embeds
    body = json.dumps(payload).encode("utf-8")
    last = "error desconocido"
    for attempt in range(1, attempts + 1):
        req = urllib.request.Request(webhook_url, data=body, method="POST")
        req.add_header("Content-Type", "application/json")
        req.add_header("User-Agent", "uneg-conecta-feed")
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                resp.read()
                if resp.status in (200, 204):
                    return
                last = f"HTTP {resp.status}"
        except urllib.error.HTTPError as exc:
            detail = exc.read().decode("utf-8", "replace")[:300]
            last = f"HTTP {exc.code}: {detail}"
            if exc.code == 429:
                wait = 2.0
                try:
                    wait = float(json.loads(detail).get("retry_after", wait))
                except (ValueError, TypeError):
                    pass
                if attempt < attempts:
                    time.sleep(max(0.5, min(wait, 30.0)))
                    continue
            elif exc.code >= 500 and attempt < attempts:
                time.sleep(2.0 * attempt)
                continue
            elif exc.code == 429 and attempt < attempts:
                continue
            break
        except urllib.error.URLError as exc:
            last = f"sin conexión ({exc.reason})"
            if attempt < attempts:
                time.sleep(2.0 * attempt)
                continue
            break
        if attempt < attempts:
            time.sleep(2.0 * attempt)
    raise FeedError(f"no se pudo publicar en el webhook de Discord: {last}")


# --------------------------------------------------------------------------
# Programa
# --------------------------------------------------------------------------

def parse_args(argv=None):
    parser = argparse.ArgumentParser(
        description="Publica en Discord los cambios de estado del tablero de GitHub Projects.")
    parser.add_argument("--state", default=os.environ.get("FEED_STATE_FILE", "").strip() or "feed-state.json",
                        help="ruta de la foto del tablero (por defecto feed-state.json)")
    parser.add_argument("--dry-run", action="store_true",
                        help="muestra los mensajes que se publicarían, sin publicar ni guardar")
    parser.add_argument("--status-field", default=os.environ.get("PROJECT_STATUS_FIELD", "").strip() or "Status",
                        help="nombre del campo de estado del proyecto (por defecto Status; «Estado» se acepta como alias)")
    parser.add_argument("--now", default="", help=argparse.SUPPRESS)  # solo para pruebas
    return parser.parse_args(argv)


def _parse_now(raw):
    if not raw:
        return datetime.now(timezone.utc)
    try:
        value = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    except ValueError:
        raise FeedError(f"--now inválido: {raw!r}")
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
        webhook = os.environ.get("DISCORD_WEBHOOK_URL", "").strip()
        gql_url = os.environ.get("GITHUB_GRAPHQL_URL", "").strip() or GQL_DEFAULT

        missing = [name for name, val in (("PROJECT_TOKEN", token), ("PROJECT_OWNER", owner),
                                           ("PROJECT_NUMBER", number_raw)) if not val]
        if not args.dry_run and not webhook:
            missing.append("DISCORD_WEBHOOK_URL")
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
        if not args.dry_run:
            if not webhook.lower().startswith(("https://", "http://")):
                log("ERROR: DISCORD_WEBHOOK_URL no parece una URL de webhook válida")
                return 2

        now = _parse_now(args.now)
        meta, items = fetch_project(owner, number, token, gql_url, args.status_field)
        log(f"Proyecto: «{meta.get('title')}» (#{meta.get('number')}) · {len(items)} tarjeta(s) en el tablero")

        raw_state, reason = load_state(args.state)
        baseline = True
        old_items = {}
        if raw_state is not None:
            proj = raw_state.get("project") or {}
            same_project = (norm(proj.get("owner")) == norm(owner)
                            and str(proj.get("number")) == str(number))
            if same_project:
                baseline = False
                old_items = raw_state["items"]
            else:
                reason = "la foto previa es de otro proyecto"
                log(f"Aviso: {reason}; se toma línea base nueva.")

        if baseline:
            log(f"Línea base: {reason}.")
            messages = [baseline_message(items)]
        else:
            lines = diff_items(old_items, items)
            if lines:
                messages = chunk_lines(header(now), lines)
            else:
                messages = []

        state = build_state(meta, owner, number, items, now)

        if args.dry_run:
            log("== Simulación (sin publicar en Discord ni guardar estado) ==")
            if not messages:
                log("Sin cambios que publicar (el tablero está igual que la foto).")
                if baseline:
                    log("(nota: al no haber foto válida, en ejecución real se publicaría la línea base)")
                elif old_items != state["items"]:
                    log("(solo hay cambios de metadatos: se actualizaría la foto sin publicar nada)")
            else:
                log(f"Se publicaría{'n' if len(messages) > 1 else ''} {len(messages)} mensaje(s):")
                for i, msg in enumerate(messages, 1):
                    log(f"--- Mensaje {i}/{len(messages)} ({len(msg)} caracteres) ---")
                    log(msg)
            return 0

        if not messages:
            if not baseline and old_items != state["items"]:
                save_state(args.state, state)
                log("Sin cambios de estado; se actualizó la foto (metadatos) y no se publica nada.")
            else:
                log("Sin cambios en el tablero; no se publica nada.")
            return 0

        for i, msg in enumerate(messages, 1):
            if len(msg) > DISCORD_LIMIT:
                raise FeedError(f"mensaje interno de {len(msg)} caracteres (máximo {DISCORD_LIMIT})")
            post_discord(webhook, msg)
            if i < len(messages):
                time.sleep(0.3)
        save_state(args.state, state)
        log(f"Publicado{'s' if len(messages) > 1 else ''} {len(messages)} mensaje(s) en Discord · "
            f"estado guardado en {args.state}")
        return 0
    except FeedError as exc:
        log(f"ERROR: {exc}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
