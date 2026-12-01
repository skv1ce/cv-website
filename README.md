# cv-website

Meine persönliche Bewerbungs-Website für eine Ausbildung zum **Fachinformatiker für Systemintegration** in Hamburg.

**Live ansehen:** https://skv1ce.github.io/cv-website/

## Funktionen

- Zweisprachig (Deutsch / Englisch), die gewählte Sprache wird gespeichert
- Responsives Layout für Smartphone, Tablet und Desktop
- Projekte: Laptop-Wartung mit Vorher/Nachher-Slider, Wallpaper-Design, eigene Lern-App
- Interaktives Terminal (`help`, `projekte`, `ping hamburg` …)
- Lebenslauf als PDF zum Herunterladen (öffentliche Version ohne Adresse und Telefonnummer)
- Profilfoto mit goldener Spirale und Fibonacci-Quadraten, die wie mit dem Stift gezeichnet werden (Klick aufs Foto: noch einmal)
- Zeichnungen, die den Inhalt erklären: Lebensweg als Zeitlinie (folgt dem Lesen), Explosionszeichnung des Laptops, Kodex-Skizzen bei den Kenntnissen, Plan-Schritte als DNA-Strang, gesehene Seiten als Sternbild
- Eine Akzentfarbe (Gold), sonst Schwarz, Weiß und Grau; keine Töne
- Mehrere Seiten statt einer langen: Start mit „Auf einen Blick“, eigene Seiten für Über mich, Plan, Kenntnisse, Projekte, Terminal und Kontakt
- Jede Seite: Brotkrumen, „Kurz gesagt“, Lesezeit, „Weiter“-Karten; Modus „Nur das Wichtigste“ (Taste K)
- Weiche Übergänge zwischen den Seiten (View Transitions) und sofortiges Öffnen beim Zeigen auf einen Link (Speculation Rules)
- Ein Schalter hält alle Animationen an (WCAG 2.2.2), die Wahl bleibt gespeichert
- Menü fürs Handy, Fortschrittslinie beim Scrollen, eigene 404-Seite, Vorschaubild für LinkedIn
- Lebenslauf auf Deutsch und Englisch – der Link folgt der gewählten Sprache
- Funktioniert offline (Service Worker) und lässt sich wie eine App installieren
- Sicherheit: Content-Security-Policy, keine Tracker, keine Dritt-Anbieter, E-Mail-Adresse nicht im HTML
- Druckversion: sauber in Schwarz auf Weiß (für Recruiter, die Seiten ausdrucken)
- Echte Fotos, Bilder ohne Metadaten (kein GPS)
- Eigenes Design, ohne Frameworks oder Vorlagen
- Datenschutz: Schriften liegen auf der Seite selbst, keine Anfragen an Google oder andere Dritte
- Veröffentlicht mit GitHub Pages

## Aufbau

```
index.html                  Start: Hero, „Auf einen Blick“, alle Seiten (DE + EN)
ueber-mich.html, plan.html, kenntnisse.html, projekte.html, terminal.html, kontakt.html
projekt-laptop.html, projekt-wallpaper.html, projekt-bankai.html   Projektseiten
sitemap.xml, robots.txt     für Suchmaschinen
404.html                    Seite für falsche Adressen
css/style.css               Gestaltung
js/main.js                  Sprache, Terminal, Slider, Partikel im Hintergrund, Seitenfunktionen
js/figures.js               Zeichnungen: Spirale, Zeitlinie, Explosionszeichnung, DNA, Sternbild
fonts/                      Geist, Geist Mono, Instrument Serif (SIL Open Font License)
img/                        Profilfoto, Vorschaubild (og.png), Projektfotos (WebP)
Lebenslauf_Bohdan_Krasokha.pdf   Lebenslauf DE (öffentliche Version)
CV_Bohdan_Krasokha_EN.pdf        Lebenslauf EN (öffentliche Version)
lebenslauf.txt / cv.txt          Lebenslauf als Text (für curl)
bohdan-krasokha.vcf              Kontaktkarte
manifest.webmanifest, sw.js      App-Installation und Offline-Modus
```

## Für Neugierige

- Terminal: `subnet 192.168.10.0/26` (echter Subnetz-Rechner), `sysinfo`, `ls`, `cat lebenslauf.txt`, `cd projekte`, `sha256sum lebenslauf.pdf`
- Lebenslauf direkt im Terminal: `curl https://skv1ce.github.io/cv-website/lebenslauf.txt`
- Browser-Konsole (F12): `hire()`
- Tastatur: `/` springt ins Terminal, `?` zeigt die Kürzel – und ein Klassiker aus den 80ern

## Technik

HTML, CSS, JavaScript – ohne Bibliotheken.

## Lokal starten

Repository klonen und im Ordner einen kleinen Webserver starten, z. B. `python -m http.server`, dann http://localhost:8000 öffnen.
(Direktes Öffnen von `index.html` funktioniert auch, nur lädt der Browser die Schriften dann nicht.)


## Rechte

© 2026 Bohdan Krasokha. Texte, Fotos, Lebenslauf und Design: alle Rechte vorbehalten – bitte nicht ohne Erlaubnis verwenden.
Schriften: Geist und Instrument Serif unter der SIL Open Font License (siehe `fonts/`).

## Status

Die Seite wird laufend weiterentwickelt.
Feedback ist willkommen, gern als Issue.
