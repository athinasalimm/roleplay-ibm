# SeguroHub roleplay

Prototipo frontend para que una persona asegurada reporte un siniestro con una
experiencia guiada por chat, checklist y carga de evidencias.

## Prerequisites

- Node.js `>=22.13.0`

## Quick start

```bash
npm install
npm run dev
npm run build
```

## Product direction

- `main`: base inicial del repo.
- `develop`: rama de integracion.
- `front`: rama de trabajo para la interfaz.
- La primera pantalla esta pensada para el usuario final, no para la empresa.
- Los datos viven hardcodeados por ahora en `app/page.tsx`.
- Los estilos principales estan en `app/globals.css`.
- Los archivos para probar cargas estan en `datamock/`.

## Mocked flow

1. El usuario elige si el siniestro es de auto u hogar.
2. El chat lo guia con preguntas simples y contexto sensible.
3. El checklist muestra que datos o evidencias hacen falta.
4. El usuario puede subir fotos, denuncia, factura o presupuesto.
5. Por detras se muestran los agentes que clasifican, extraen y validan.

## Demo files

- Archivos terminados en `_ok` simulan carga valida.
- Archivos terminados en `_m` simulan carga con error.

## Useful commands

- `npm run dev`: start local development.
- `npm run build`: verify the vinext build output.
- `npm test`: build and verify the rendered HTML smoke test.
