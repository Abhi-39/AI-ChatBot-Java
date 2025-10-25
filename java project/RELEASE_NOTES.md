# Release Notes

Version: upgrade-to-spring-3.5 (2025-10-25)

Summary
- Upgraded Spring Boot parent to 3.5.0.
- Bumped Lombok to 1.18.36 to avoid javac/annotation-processor issues under newer JDKs.
- Manual code and build adjustments made to keep the project building and running under Java 21.

Notable changes
- `pom.xml` now targets Java 21 and contains explicit plugin configurations for compiler, resources, and surefire.
- OpenRewrite plugin added to `pom.xml` but recipe artifact resolution may need network access to work in some environments.

UI and UX
- Modernized UI in `src/main/resources/static/css/main.css` and `src/main/resources/static/js/main.js`.
- Added per-sender avatars and deterministic colors, animation, theme toggle, and message persistence.

Testing
- Minimal integration test added under `src/test/java`.
