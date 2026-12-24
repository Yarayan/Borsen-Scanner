# Borsen-Scanner

Prüft Aktien auf die Rücksetzer-Regel von Martin Luk. Keine Anlageberatung.

- `site/` ist die fertige Webseite.
- `site/lang.bin` enthält die Kurse für den langen Rücktest seit Mai 2024 und 14 Zusatzaktien.
- `quelle/` enthält den Quelltext, aus dem die Seite gebaut wird.
- `aktien.json` nennt Aktien, die es bei Hyperliquid nicht gibt. Ihre Kurse holt `kurse.mjs` verzögert von Yahoo Finance. `boerse` ist `US` oder `DE` (Xetra). `index` ist der Vergleichsindex für die Zeile „Stärker als ihr Index“: `QQQ` (Nasdaq 100), `SPY` (S&P 500), `IWB` (Russell 1000), `MDAX` oder `DAX`.
- `.github/workflows/seite.yml` veröffentlicht die Seite und erneuert die Kursdatei an Handelstagen etwa alle 15 Minuten.

## Einmalig einschalten

1. Mit einem kostenlosen GitHub-Konto muss das Projekt öffentlich sein: Settings → General → Danger Zone → Change repository visibility.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Actions → „Seite veröffentlichen“ → Run workflow.

Solange Schritt 2 fehlt, veröffentlicht der Ablauf nichts und meldet auch keinen Fehler.
