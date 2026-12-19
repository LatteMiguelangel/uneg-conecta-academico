#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Bot ligero de bienvenida personalizada para UNEG Conecta Académico.

Vigila quién entra al servidor (sondeo REST cada pocos segundos) y publica una
bienvenida personalizada en #🚪-conecta_academico usando un webhook del canal,
además de intentar enviar un DM. No necesita dependencias externas.

Requisitos:
  - Tener activado «Server Members Intent» en el Developer Portal (Bot → Privileged
    Gateway Intents). Sin eso Discord no permite listar miembros por REST.
  - Permisos del bot: Ver canales, Gestionar webhooks (ya los tiene el bot UCA).
  - Variables de entorno:
      DISCORD_BOT_TOKEN   token del bot UCA (no se guarda)
      DISCORD_GUILD_ID    opcional; si se omite se detecta si el bot ve un solo servidor
      WELCOME_STATE_FILE  opcional; por defecto ~/.uneg_welcome_state.json

Uso:
    python scripts/welcome_bot.py            # queda escuchando (Ctrl+C para salir)
    python scripts/welcome_bot.py --once     # una sola pasada (útil para probar)
    python scripts/welcome_bot.py --reset    # reinicia la línea base y sale
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://discord.com/api/v10"
REPO_URL = "https://github.com/LatteMiguelangel/uneg-conecta-academico"
PROJECT_URL = "https://github.com/users/LatteMiguelangel/projects/3"
BANNER_URL = ("https://raw.githubusercontent.com/LatteMiguelangel/"
              "uneg-conecta-academico/main/assets/banner-uca.jpg")
WEBHOOK_NAME = "Bienvenida UCA"
EMBED_COLOR = 0x2E75B6


class WelcomeError(Exception):
    pass


class Discord:
    def __init__(self, token):
        self.token = token
        self.me = None

    def _open(self, method, path, body=None, auth=True):
        url = path if path.startswith("http") else API + path
        data = json.dumps(body).encode("utf-8") if body is not None else None
        headers = {"User-Agent": "uneg-conecta-welcome/1.0"}
        if auth:
            headers["Authorization"] = "Bot " + self.token
        if data is not None:
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(url, data=data, method=method, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                raw = resp.read().decode("utf-8", "replace")
                return resp.status, (json.loads(raw) if raw else None)
        except urllib.error.HTTPError as exc:
            raw = exc.read().decode("utf-8", "replace")
            try:
                parsed = json.loads(raw)
            except ValueError:
                parsed = raw
            return exc.code, parsed
        except urllib.error.URLError as exc:
            raise WelcomeError(f"sin conexión con Discord: {exc.reason}")

    def request(self, method, path, body=None, auth=True):
        st, data = self._open(method, path, body, auth=auth)
        if st >= 400:
            detail = data.get("message") if isinstance(data, dict) else str(data)
            raise WelcomeError(f"Discord {method} {path} → HTTP {st}: {detail}")
        return data

    def try_request(self, method, path, body=None, auth=True):
        st, data = self._open(method, path, body, auth=auth)
        return st, data

    def setup(self):
        self.me = self.request("GET", "/users/@me")
        return self.me


def _display_name(member):
    user = member.get("user") or {}
    return (member.get("nick") or user.get("global_name") or user.get("username")
            or f"miembro {member.get('user', {}).get('id', '?')}")


def _avatar_url(member):
    user = member.get("user") or {}
    uid = str(user.get("id") or "")
    avatar = user.get("avatar")
    if uid and avatar:
        ext = "gif" if str(avatar).startswith("a_") else "png"
        return f"https://cdn.discordapp.com/avatars/{uid}/{avatar}.{ext}?size=128"
    return None


def find_guild_id(discord, explicit=""):
    if explicit:
        return str(explicit)
    guilds = discord.request("GET", "/users/@me/guilds")
    if not isinstance(guilds, list) or not guilds:
        raise WelcomeError("el bot no ve ningún servidor")
    if len(guilds) > 1:
        raise WelcomeError("el bot ve varios servidores; define DISCORD_GUILD_ID")
    return str(guilds[0]["id"])


def find_channels(discord, guild_id):
    channels = discord.request("GET", f"/guilds/{guild_id}/channels")
    if not isinstance(channels, list):
        raise WelcomeError("no se pudieron leer los canales")
    out = {}
    for ch in channels:
        if int(ch.get("type", -1)) != 0:
            continue
        nm = str(ch.get("name") or "").lower()
        if (("conecta" in nm and "acad" in nm) or nm.endswith("bienvenida") or "bienvenida" in nm):
            out.setdefault("bienvenida", ch)
        if "reglas" in nm:
            out.setdefault("reglas", ch)
        if "equipo" in nm:
            out.setdefault("equipo", ch)
        if "github-projects" in nm:
            out.setdefault("github-projects", ch)
    if "bienvenida" not in out:
        raise WelcomeError("no se encontró el canal de bienvenida (#🚪-conecta_academico)")
    return out


def ensure_webhook(discord, channel_id):
    hooks = discord.request("GET", f"/channels/{channel_id}/webhooks")
    if isinstance(hooks, list):
        for h in hooks:
            if h.get("name") != WEBHOOK_NAME:
                continue
            if h.get("url"):
                return h
            if h.get("id") and h.get("token"):
                h["url"] = f"{API}/webhooks/{h['id']}/{h['token']}"
                return h
    hook = discord.request("POST", f"/channels/{channel_id}/webhooks", {"name": WEBHOOK_NAME})
    if not hook.get("url") and hook.get("id") and hook.get("token"):
        hook["url"] = f"{API}/webhooks/{hook['id']}/{hook['token']}"
    if not hook.get("url"):
        raise WelcomeError("Discord no devolvió la URL del webhook de bienvenida")
    return hook


def list_members(discord, guild_id):
    members = []
    after = "0"
    for _ in range(100):
        data = discord.request("GET", f"/guilds/{guild_id}/members?limit=1000&after={urllib.parse.quote(after)}")
        if not isinstance(data, list):
            break
        members.extend(data)
        if len(data) < 1000:
            break
        after = str(data[-1].get("user", {}).get("id") or "")
        if not after or after == "0":
            break
    return members


def build_welcome(member, channels):
    uid = str((member.get("user") or {}).get("id") or "")
    name = _display_name(member)
    reglas = channels.get("reglas")
    equipo = channels.get("equipo")
    gh = channels.get("github-projects")
    links = []
    if reglas:
        links.append(f"1️⃣ Lee las reglas y el flujo de trabajo (fork → rama → PR) en <#{reglas['id']}>")
    else:
        links.append("1️⃣ Lee las reglas del servidor y el flujo de trabajo (fork → rama → PR)")
    if equipo:
        links.append(f"2️⃣ Preséntate en <#{equipo['id']}>")
    else:
        links.append("2️⃣ Preséntate en el canal del equipo")
    if gh:
        links.append(f"3️⃣ Mira el tablero en <#{gh['id']}> y en [GitHub Projects]({PROJECT_URL})")
    else:
        links.append(f"3️⃣ Abre el [tablero del proyecto]({PROJECT_URL})")
    links.append("4️⃣ Completa el Onboarding para elegir tus canales")
    description = (
        f"**<@{uid}>** acaba de aterrizar en el servidor. ¡Qué alegría tenerte aquí! 🚀\n\n"
        "**Tus primeros pasos:**\n" + "\n".join(links) + "\n\n"
        f"-# Repo: [uneg-conecta-academico]({REPO_URL}) · "
        "15 personas, 7 parejas + 1 swing, una sola misión."
    )
    embed = {
        "title": f"🎉 ¡Bienvenido/a, {name}!",
        "description": description,
        "color": EMBED_COLOR,
        "image": {"url": BANNER_URL},
        "footer": {"text": "UNEG Conecta Académico"},
    }
    avatar = _avatar_url(member)
    if avatar:
        embed["thumbnail"] = {"url": avatar}
    payload = {
        "content": f"¡Bienvenido/a, **{name}**! 🎉",
        "embeds": [embed],
        "allowed_mentions": {"parse": [], "users": [uid] if uid else []},
    }
    dm_text = (
        f"¡Hola, **{name}**! 👋\n"
        "Te damos la bienvenida a **UNEG Conecta Académico**. "
        "Ya eres parte del equipo: lee las reglas, preséntate y completa el Onboarding del servidor. "
        f"El tablero vive aquí: {PROJECT_URL} · Repo: {REPO_URL}\n"
        "Cualquier duda, pregunta sin miedo. 💙"
    )
    return payload, dm_text


def load_seen(path):
    p = Path(path)
    if not p.exists():
        return None
    try:
        raw = json.loads(p.read_text(encoding="utf-8"))
        if isinstance(raw, dict) and isinstance(raw.get("seen"), list):
            return {str(x) for x in raw["seen"]}
    except (OSError, ValueError):
        pass
    return None


def save_seen(path, seen):
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    data = {"schema": 1, "seen": sorted(seen)}
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    os.replace(tmp, p)


def welcome_member(discord, webhook_url, member, channels, log=print):
    payload, dm_text = build_welcome(member, channels)
    uid = str((member.get("user") or {}).get("id") or "")
    name = _display_name(member)
    # Mensaje público vía webhook (funciona aunque el canal sea de solo lectura para @everyone)
    st, data = discord._open("POST", webhook_url + "?wait=true", payload, auth=False)
    if st >= 400:
        detail = data.get("message") if isinstance(data, dict) else str(data)
        raise WelcomeError(f"no se pudo publicar la bienvenida de {name} (HTTP {st}: {detail})")
    log(f"  + bienvenida publicada para {name} ({uid})")
    # DM best-effort: si el usuario tiene los DM cerrados, se ignora.
    st_dm, dm = discord._open("POST", "/users/@me/channels", {"recipient_id": uid})
    if st_dm in (200, 201) and isinstance(dm, dict) and dm.get("id"):
        st_msg, _ = discord._open("POST", f"/channels/{dm['id']}/messages",
                                  {"content": dm_text, "allowed_mentions": {"parse": []}})
        if st_msg in (200, 201):
            log(f"    · DM enviado a {name}")
        else:
            log(f"    · DM no enviado a {name} (HTTP {st_msg})")
    else:
        log(f"    · DM no disponible para {name}")


def run(args):
    token = (os.environ.get("DISCORD_BOT_TOKEN") or "").strip()
    if not token:
        print("ERROR: falta DISCORD_BOT_TOKEN")
        return 2
    state_path = args.state or os.environ.get("WELCOME_STATE_FILE", "").strip() or str(Path.home() / ".uneg_welcome_state.json")
    if args.reset:
        try:
            Path(state_path).unlink()
        except FileNotFoundError:
            pass
        print("Estado de bienvenidas reiniciado.")
        return 0
    if args.once and args.dry_run:
        pass
    discord = Discord(token)
    try:
        me = discord.setup()
        gid = find_guild_id(discord, os.environ.get("DISCORD_GUILD_ID", "").strip())
        channels = find_channels(discord, gid)
        # Comprobar acceso a miembros antes de crear nada
        members = list_members(discord, gid)
        seen = load_seen(state_path)
        if seen is None:
            seen = {str((m.get("user") or {}).get("id")) for m in members if not (m.get("user") or {}).get("bot")}
            save_seen(state_path, seen)
            print(f"Línea base guardada: {len(seen)} miembro(s) existentes (no se les envía bienvenida).")
            return 0
        new_members = [m for m in members
                       if not (m.get("user") or {}).get("bot")
                       and str((m.get("user") or {}).get("id")) not in seen]
        if args.dry_run:
            print(f"Simulación: {len(members)} miembro(s), {len(new_members)} nuevo(s).")
            for m in new_members:
                payload, _ = build_welcome(m, channels)
                print(f"  Bienvenida para {_display_name(m)}: {payload['content']}")
            return 0
        if not new_members:
            if args.once:
                print(f"Sin miembros nuevos ({len(members)} en el servidor).")
            return 0
        webhook = ensure_webhook(discord, str(channels["bienvenida"]["id"]))
        for m in new_members:
            welcome_member(discord, webhook["url"], m, channels)
            seen.add(str((m.get("user") or {}).get("id")))
            save_seen(state_path, seen)
        if args.once:
            return 0
        return 0
    except WelcomeError as exc:
        print(f"ERROR: {exc}")
        return 1


def main(argv=None):
    ap = argparse.ArgumentParser(description="Bot ligero de bienvenida personalizada.")
    ap.add_argument("--once", action="store_true", help="una sola pasada y sale")
    ap.add_argument("--reset", action="store_true", help="borra la línea base y sale")
    ap.add_argument("--dry-run", action="store_true", help="muestra qué haría sin publicar")
    ap.add_argument("--state", default="", help="ruta del archivo de estado")
    args = ap.parse_args(argv)
    if args.once or args.reset or args.dry_run:
        return run(args)
    token = (os.environ.get("DISCORD_BOT_TOKEN") or "").strip()
    if not token:
        print("ERROR: falta DISCORD_BOT_TOKEN")
        return 2
    print("Bot de bienvenida escuchando... (Ctrl+C para salir)")
    try:
        while True:
            rc = run_args_loop(args)
            if rc not in (0, None):
                print("El bot se detuvo por un error; revisa la salida.")
                return rc
            time.sleep(max(4, int(os.environ.get("WELCOME_POLL_SECONDS", "10") or "10")))
    except KeyboardInterrupt:
        print("\nBot detenido.")
        return 0


def run_args_loop(args):
    # En cada pasada se recarga el token/estado para tolerar cambios de entorno.
    return run(argparse.Namespace(once=True, reset=False, dry_run=False, state=args.state))


if __name__ == "__main__":
    sys.exit(main())
