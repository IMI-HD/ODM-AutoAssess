# Testautomatisierungsprojekt README

Dieses Projekt enthält automatisierte Tests für die Webanwendung IMI-EDC.

## Projektstruktur

Das Projekt ist in verschiedene Ordner organisiert, um die Testautomatisierung effizient zu gestalten:

- **tests/spec/**: Enthält die Testskripte, die auf spezifische Funktionen oder Sektionen der Anwendung abzielen.

- **tests/pageObjects/**: Enthält die Page Object Model-Klassen, die die Interaktionen mit den Elementen auf den Seiten der Anwendung abstrahieren.

- **config/**: Enthält Konfigurationsdateien für die Testumgebung, z. B. Dateien für die Konfiguration von WebDriver oder Testläufen.

- **utils/**: Enthält Hilfsdateien und benutzerdefinierte Funktionen, die von den Tests oder Page Object Models verwendet werden.

## Verwendung

Um die automatisierten Tests auszuführen, führen Sie die folgenden Schritte aus:

1. Stellen Sie sicher, dass Node.js und npm auf Ihrem System installiert sind.

2. Installieren Sie die Projektabhängigkeiten, indem Sie `npm install` im Projektverzeichnis ausführen.

3. Führen Sie die Tests aus, indem Sie `npm test` im Projektverzeichnis ausführen.

## Hinweise

- Bitte stellen Sie sicher, dass die Webanwendung während der Ausführung der Tests verfügbar ist.

- Stellen Sie sicher, dass die Konfigurationsdateien in `config/` entsprechend Ihren Anforderungen konfiguriert sind.

- Bei Fragen oder Problemen wenden Sie sich bitte an den Projektleiter oder das Entwicklungsteam.