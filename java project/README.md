AI Chatbot

A small Spring Boot (3.5.0) chat demo using WebSocket (SockJS + STOMP) and Thymeleaf.

This repository was upgraded to Spring Boot 3.5.0 and modernized with a small UI refresh and developer tooling improvements.

## What I changed
- Upgraded Spring Boot parent to 3.5.0 (see `pom.xml`).
- Bumped Lombok to 1.18.36 and updated compiler annotation processor settings.
- Stabilized Maven builds by adding explicit plugin configurations (compiler, resources, surefire).
- Added UI improvements (responsive CSS, message bubbles, per-sender colors, animations).
- Added client-side features: theme toggle (light/dark), message persistence (localStorage), accessibility improvements.

Server defaults
- Port: `8081` (set in `src/main/resources/application.properties`). Change it if needed.
- Java: project `pom.xml` is configured for `java.version=21`. Run with a JDK >= 21 or change `<java.version>` and `maven-compiler-plugin` settings to target an older JDK.

How to build

1. Build (skip tests to speed up):

```powershell
mvn -f "d:\java project\pom.xml" -DskipTests=true package
```

2. Run (recommended: use a JDK matching `pom.xml`):

```powershell
& 'D:\jdk\bin\java' -jar 'd:\java project\target\ai-chatbot-0.0.1-SNAPSHOT.jar'
```

Or run with Maven (ensure JAVA_HOME points to a JDK >= project java.version):

```powershell
$env:JAVA_HOME='D:\jdk'
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
mvn -f 'd:\java project\pom.xml' spring-boot:run
```

Where to look for logs
- If you start the jar and redirect output, logs can be written to `server.log` in the project root.

UI / Feature notes
- Static assets are under `src/main/resources/static`.
- The UI improvements live in `src/main/resources/static/css/main.css` and `src/main/resources/static/js/main.js`.
- The Thymeleaf template is `src/main/resources/templates/index.html`.

Troubleshooting
- If the browser shows an old stylesheet/JS, force a hard refresh (Ctrl+F5) or open a Private/Incognito window. You can add cache-busting query params in the Thymeleaf template if desired.
- If you see UnsupportedClassVersionError, your runtime JDK is older than the project's `java.version`. Use a matching JDK or change `<java.version>`.
- OpenRewrite automated migration was attempted but recipe artifact resolution may fail in some environments; see `pom.xml` for the plugin config if you want to retry locally with network access.

Next steps / suggestions
- Add server-side persistence (a simple H2 DB or file store) to save messages across restarts.
- Add authentication and session management if you want per-user persistence.
- Add CI that runs `mvn -DskipTests=false verify` and packages the artifact.

License
- No license file is added by default. Add a `LICENSE` file if you intend to publish this project.

----
Small release notes are in `RELEASE_NOTES.md` (automatically created).
