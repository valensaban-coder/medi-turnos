# 🩺 MediTurnos

Sistema de gestión de turnos médicos. Prototipo funcional con vista de profesional y paciente.

## Deploy en Vercel (paso a paso)

### Opción A — Desde GitHub (recomendada)

1. Creá una cuenta en [github.com](https://github.com) si no tenés
2. Creá un repositorio nuevo (botón verde "New")
3. Subí todos estos archivos al repositorio
4. Andá a [vercel.com](https://vercel.com) y logueate con tu cuenta de GitHub
5. Hacé clic en "Add New Project"
6. Seleccioná tu repositorio "mediturnos"
7. Vercel lo detecta automáticamente como Vite — hacé clic en "Deploy"
8. En 1-2 minutos tenés tu URL lista para compartir

### Opción B — Desde la terminal

```bash
npm install
npm run dev          # Para ver localmente en http://localhost:5173
npm run build        # Para generar la versión de producción
```

## Desarrollo local

```bash
npm install
npm run dev
```

Abrí http://localhost:5173 en tu navegador.

## Estructura

```
mediturnos-app/
├── index.html          # Página principal
├── package.json        # Dependencias
├── vite.config.js      # Configuración de Vite
└── src/
    ├── main.jsx        # Punto de entrada
    └── App.jsx         # Toda la aplicación
```
