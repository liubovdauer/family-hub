# Family Hub

Family Hub ist eine webbasierte Anwendung zur Organisation des Familienalltags.

## Funktionen

- **Dashboard:** Übersicht über Termine, Aufgaben und Einkaufsartikel.
- **Familienkalender:** Monats-, Wochen- und Tagesansicht, Familienmitglieder-Filter und wiederkehrende Termine.
- **Aufgaben:** Aufgaben erstellen, bearbeiten, zuweisen und erledigen.
- **Einkaufsliste:** Artikel kategorisieren, Mengen verwalten und Einkaufsstatus aktualisieren.

## Screenshots

### Dashboard
![Family Hub Dashboard](screenshots/dashboard.png)

### Familienkalender
![Family Hub Calendar](screenshots/calendar.png)

### Aufgaben
![Family Hub Tasks](screenshots/tasks.png)

### Einkaufsliste
![Family Hub Shopping List](screenshots/shopping-list.png)

## Technologien

- React
- TypeScript
- Vite
- React Router
- CSS
- localStorage

## Installation

Voraussetzung: Node.js und npm.

```bash
git clone https://github.com/liubovdauer/family-hub.git
cd family-hub
npm install
npm run dev
```

Anschließend ist die Anwendung unter `http://localhost:5173` erreichbar.

## Projektstatus

Die aktuelle Version ist ein funktionsfähiger lokaler Prototyp. Die Daten werden im Browser mit localStorage gespeichert.

Eine zentrale Datenhaltung mit Supabase, Benutzeranmeldung und Synchronisierung zwischen mehreren Geräten ist geplant.
