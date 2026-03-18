# Netto Sheet

App para listas de precios (PDF → productos, SQLite).

## Subir a GitHub

1. En [github.com/new](https://github.com/new) creá un repo (ej. `netto-sheet`), **sin** README ni `.gitignore`.
2. En la carpeta del proyecto:

```bash
git branch -M main
git remote add origin https://github.com/TU_USUARIO/netto-sheet.git
git push -u origin main
```

3. En `package.json` → `build.publish`, cambiá `owner` y `repo` para que coincidan con tu usuario y el nombre del repo (actualizaciones automáticas del .exe).

## Desarrollo web

```bash
npm install
npm run dev
```

## Ejecutable Windows (.exe)

Instalador para tu amigo, datos en `%APPDATA%\netto-sheet\data\`, actualizaciones por GitHub o manual.

**Guía completa:** [docs/WINDOWS.md](./docs/WINDOWS.md)

Resumen:

| Comando | Uso |
|--------|-----|
| `npm run desktop:dev` | Probar como app de escritorio (ventana + servidor) |
| `npm run desktop:win` | Generar `.exe` (**solo en Windows**) |

Para **actualizaciones automáticas**, subí el repo a GitHub, editá `owner`/`repo` en `package.json` → `build.publish`, y publicá versiones con tag `v1.0.1` (workflow **Release Windows**).
