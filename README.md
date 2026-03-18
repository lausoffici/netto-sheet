# Netto Sheet

App para listas de precios (PDF → productos, SQLite).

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
