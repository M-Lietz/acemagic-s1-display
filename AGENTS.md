# S1-Display

**Entwirf die Anzeige für das echte TFT mit 170×320 Pixeln.** Prüfe dort die Lesbarkeit. Die hochauflösende Vorschau dient zur Orientierung.

## 🖥️ Messwerte verständlich anzeigen

- Gib für jeden neuen Messwert **Quelle und Einheit** an. Beschrifte Host-, VM- und Containerwerte so, dass ihre Herkunft eindeutig bleibt.
- Schreibe Projektdokumentation und Übergaben **auf Deutsch**.

## 🔧 Betrieb vorbereiten

- **Schütze Zugangsdaten.** Halte Proxmox-Tokens, Passwörter und andere Secrets aus dem produktiven Code heraus. Lokale Zugangsdaten gehören ausschließlich in ignorierte Dateien oder systemd-Credentials.
- **Halte Abhängigkeiten klein.** Nutze ein Lockfile, damit sich die Installation reproduzieren lässt.
- **Teste vor Live-Änderungen** Backup, Healthcheck und Rollback. Dokumentiere alle drei.

## ✅ Wie bringst du eine Änderung ein?

1. **Schneide kleine, fachlich geschlossene Commits.** Für Merlin und seine Agenten gilt das Ampelmodell. Kleine, geprüfte Einzeländerungen gehen direkt auf `main`. Für größere, riskante oder experimentelle Arbeiten nutze einen Branch. Ein eigener Worktree lohnt sich nur bei echter paralleler Arbeit.
2. **Beachte den Branchschutz.** Das öffentliche Repository darf `main` schützen. Lehnt GitHub den Direkt-Push deswegen ab, nutze einen Branch mit Pull Request. Umgehe den Schutz niemals. Kein Force-Push auf `main`.
3. **Externe Beiträge** laufen über Branch und Pull Request nach `CONTRIBUTING.md`.
4. **Hole eigene Freigaben ein** für Veröffentlichungen, Hardwareeinsatz und produktive Änderungen.
