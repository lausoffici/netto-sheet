# Netto Sheet en Windows (.exe)

## Datos (base SQLite)

La base **`netto.db`** queda en:

`%APPDATA%\netto-sheet\data\netto.db`

(En el Explorador: `%APPDATA%\netto-sheet\data\`).

No se pierde al actualizar la app si instalás encima o usás el actualizador.

---

## Generar el instalador en una PC Windows

1. Instalá [Node.js 20 LTS](https://nodejs.org/).
2. Cloná el repo y en la carpeta del proyecto:

   ```bash
   npm ci
   npm run desktop:win
   ```

3. El instalador sale en **`dist-electron/`** (por ejemplo `Netto Sheet Setup 1.0.0.exe`).

**Importante:** hace falta compilar en **Windows** porque `better-sqlite3` incluye binarios nativos para esa plataforma.

Antes del primer build, editá en **`package.json`** → `build.publish`:

- `owner`: tu usuario u organización de GitHub  
- `repo`: nombre del repositorio  

Así el `.exe` sabe desde qué repo buscar actualizaciones.

---

## Actualizaciones

### Opción A – Automáticas (recomendado)

1. Subí el código a **GitHub** (público o privado con token si hace falta).
2. Cuando quieras una versión nueva:
   - Cambiá **`version`** en `package.json` (ej. `1.0.1`).
   - Commit + tag:  
     `git tag v1.0.1 && git push origin v1.0.1`
3. El workflow **Release Windows** (`.github/workflows/release-windows.yml`) arma el `.exe` y lo sube al **release** de ese tag.
4. Tu amigo, con la app ya instalada, al abrirla se le puede ofrecer la actualización (o **Ayuda → Buscar actualizaciones**).

Hace falta que el release en GitHub incluya **`latest.yml`** y el instalador (lo hace `electron-builder --publish always`).

Las actualizaciones automáticas desde GitHub suelen usarse con repo **público**. En repo privado hace falta configurar token (más engorroso); en ese caso usá la opción B.

### Opción B – Manual

Le mandás el nuevo **`Netto Sheet Setup x.x.x.exe`**, lo ejecuta e instala **encima**. Los datos en `%APPDATA%\netto-sheet\data\` se mantienen.

---

## Probar sin empaquetar (desarrollo)

Con Node instalado:

```bash
npm run dev
```

Para ventana de escritorio + servidor local:

```bash
npm run desktop:dev
```

(La base usará la misma carpeta de datos de usuario que la app empaquetada.)
