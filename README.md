# AY-Börsenbarometer

Prüft Aktien live auf Rücksetzer-Kriterien, mit den Regelwerken AY-Regeln, Luk-Regeln und Strenger. Keine Anlageberatung.

Seite: https://yarayan.github.io/Borsen-Scanner/

- `site/` ist die fertige Webseite.
- `site/lang.bin` enthält die Kurse für den langen Rücktest seit Mai 2024 und 14 Zusatzaktien, `site/zufall.bin` die für 100 ausgeloste US-Aktien (Liste: `quelle/zufall.json`).
- Übungsdepot und Handelstagebuch liegen nur im Browser des Geräts, nicht in diesem Projekt.
- AY-Regeln: Kauf nach einem Rücksetzer von 2,5 üblichen Tagesspannen, wenn auch der eigene Index der Aktie mindestens 0,3 % unter seinem letzten Schluss steht, sobald sie sich vom Tagestief löst. Fehlt nur noch diese Gegenbewegung, meldet die Seite eine Vorwarnung. Verkauf beim ersten Tagesschluss über dem 5-Tage-Schnitt, spätestens am 5. Handelstag nach dem Kauf. Die Werte stehen in `quelle/app.js` unter `PROF.ay`, die Berechnung in `quelle/engine.js`.
- Bei deutschen Aktien zeigt die Seite zusätzlich einen Live-Chart von TradingView mit Kursen der Börse gettex. Er ist nur zum Ansehen, Kriterien und Alarme nutzen ihn nicht. Beim Öffnen einer deutschen Aktie lädt der Browser dafür Inhalte von TradingView.
- `quelle/` enthält den Quelltext, aus dem die Seite gebaut wird.
- `aktien.json` nennt Aktien, die es bei Hyperliquid nicht gibt. Ihre Kurse holt `kurse.mjs` verzögert von Yahoo Finance. `boerse` ist `US` oder `DE` (Xetra). `index` ist der Index der Aktie für „Markt gibt nach“ und „Stärker als ihr Index“: `QQQ` (Nasdaq 100), `SPY` (S&P 500), `IWB` (Russell 1000), `MDAX` oder `DAX`.
- `indizes.json` nennt die Mitglieder von DAX, MDAX, SDAX und TecDAX mit ihren Xetra-Kürzeln, `stand` ist das Datum der Zusammensetzung. Daraus entstehen die vier Tabellen unter der eigenen Liste. STOXX ändert die Indizes meist im März, Juni, September und Dezember, dazwischen auch einmal außerplanmäßig: Dann hier Kürzel tauschen und `stand` anpassen. Die nächste Überprüfung wird am 3. März 2027 bekannt gegeben. Für Kurs, Kriterien und Bewegung zählt bei jeder deutschen Aktie ihr eigener Index. Meldungen fragt `nachrichten.mjs` für ruhige Index-Aktien etwa stündlich ab, für eigene und auffällige bei jedem Lauf.
- Auffälligkeiten: `kurse.mjs` schreibt neben `kurse.json` auch `puls.json`. Darin steht für die US-Aktien bei Hyperliquid und die Aktien aus `aktien.json`, wie stark sie sich um diese Uhrzeit sonst gegen ihren Index bewegen, wie hoch der Umsatz üblich ist und welche Viertelstunden der letzten 60 Tage auffällig waren. Die Regel steht in `quelle/puls.js` und gilt gleichermaßen für die Seite und den Abruf. Live-Hinweise und ihre Auswertung liegen nur im Browser des Geräts.
- Anomalien im ganzen Markt: `kurse.mjs` schreibt außerdem `markt.json` mit der heutigen Tagesbewegung der stärksten US-Gewinner und -Verlierer (Yahoo, ab 2 Mrd. $ Börsenwert) und von gut 110 deutschen Aktien, jeweils im Verhältnis zu einem normalen Tag. Die Aktien von Hyperliquid prüft die Seite selbst alle 10 Sekunden. Die Liste der deutschen Aktien steht in `kurse.mjs` und muss bei Indexwechseln von Hand gepflegt werden.
- Details je Aktie: Ein Tipp auf eine Aktie (Liste, Anomalien, Übungsdepot, Handelstagebuch) öffnet Chart, Aktiendetails und den Stand der oben gewählten Regeln. Die Zeiträume reichen von einem Tag bis fünf Jahre. `kurse.mjs` schreibt dafür `a/<Kürzel>.json` (letzte Kerzen der Aktien außerhalb der Liste) und `l/<Kürzel>.json` (Tageskerzen eines Jahres, Wochenkerzen bis fünf Jahre zurück, Umsatz, Aktienzahl, Gewinn je Aktie, Branche; Verlauf einmal je Handelstag, Unternehmensdaten einmal je Woche).
- Gründe für Kursbewegungen: `nachrichten.mjs` sucht bei Yahoo Finance nach Meldungen zu allen beobachteten Aktien (auffällige bei jedem Abruf, die übrigen alle paar Stunden), ordnet sie nach festen Wortregeln ein und schreibt `gruende.json`. Die Seite prüft, ob Zeitpunkt und Richtung zur Bewegung passen, und ergänzt Quartalszahlen, Bewegungen anderer Aktien derselben Branche und den Gesamtmarkt. Die Zuordnung ist automatisch und kann falsch sein.
- Meldungen zu deutschen Aktien kommen zusätzlich aus dem Nachrichten-Feed von Yahoo Finance, weil dessen Suche sie kaum kennt. Je Aktie bleibt die letzte wichtige Meldung der vergangenen 45 Tage gespeichert, damit auch ruhige Aktien einen Hintergrund haben.
- Ausführliche Erklärungen: `ki/` liest zu auffälligen Aktien die Überschriften und Anreißer aus dem Nachrichten-Feed von Yahoo Finance und lässt ein offenes Sprachmodell (siehe `ki/modell.json`) direkt auf dem GitHub-Rechner daraus eine deutsche Zusammenfassung schreiben, ohne Schlüssel und ohne Kosten. Zahlen werden gegen die Meldungen geprüft, jeder Satz ein zweites Mal kontrolliert, Unbelegtes fällt weg. Ergebnis: `erklaerung.json`. Läuft erst nach dem Veröffentlichen der Kurse und nur bei neuen Meldungen. Die Meldungen selbst sind verlinkt; der Feed ist für private Nutzung gedacht.
- Quartalszahlen: `kurse.mjs` schreibt einmal am Tag `termine.json` mit dem nächsten Termin je Aktie, aus dem Kalender von Yahoo Finance. Steht der Termin noch nicht fest, gilt der vom Vorjahr plus 364 Tage als Schätzung.
- Schlüssel für Twelve Data und Finnhub gibt jeder selbst auf der Seite ein. Sie bleiben im Browser und gehören nie in dieses Projekt.
- `.github/workflows/seite.yml` veröffentlicht die Seite und erneuert dabei die Kursdateien und Termine.
- `.github/workflows/takt.yml` (Taktgeber) stößt das zu Börsenzeiten etwa alle 15 Minuten an, weil GitHub geplante Starts oft auslässt. Mit Settings → Environments → `takt` → Wait timer `15` wartet er, ohne einen Rechner zu belegen, und läuft auch über Nacht und am Wochenende weiter. Ohne diese Einstellung endet er abends. Jeder Start von „Seite veröffentlichen“ weckt ihn wieder. Ausschalten: Actions → Taktgeber → ··· → Disable workflow.

## Einmalig einschalten

1. Mit einem kostenlosen GitHub-Konto muss das Projekt öffentlich sein: Settings → General → Danger Zone → Change repository visibility.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Actions → „Seite veröffentlichen“ → Run workflow.

Solange Schritt 2 fehlt, veröffentlicht der Ablauf nichts und meldet auch keinen Fehler.
