# Install JDK 21 (Windows) and configure Maven to use it

This project targets Java 21. To build and run locally, install a JDK 21 distribution and point your environment to it.

Steps (PowerShell):

1. Download a JDK 21 distribution
   - Recommended: Eclipse Temurin (Adoptium) or Microsoft Build of OpenJDK
   - Temurin: https://adoptium.net/temurin/releases/?version=21

2. Install JDK 21 (run the installer) and note the installation path, e.g. `C:\Program Files\Eclipse Adoptium\jdk-21.0.2`.

3. Set JAVA_HOME and update PATH in PowerShell (temporary for current session):

```powershell
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21.0.2'
$env:Path = "$env:JAVA_HOME\bin;" + $env:Path
```

Or permanently (recommended):
- Open System Properties -> Advanced -> Environment Variables
- Create/Update `JAVA_HOME` to point to the JDK 21 folder
- Add `%JAVA_HOME%\bin` to the `Path` variable (or place it before other Java entries)

4. Verify Java and Maven see Java 21:

```powershell
java -version
mvn -v
```

`mvn -v` should show `Java version: 21.x` and Maven will then compile with `--release 21` as set in the `pom.xml`.

5. Build the project:

```powershell
mvn -U -DskipTests package -f "d:\java project\pom.xml"
```

6. Run the app:

```powershell
mvn -f "d:\java project\pom.xml" spring-boot:run
```

Notes
- I updated `pom.xml` to set `<java.version>21</java.version>`. If you prefer to continue using Java 18 for now, change the property back to 18.
- After installing JDK21, re-run the build and tests. If anything fails, share the output and I'll fix compatibility issues.
