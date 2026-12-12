# Rick & Morty Explorer — Microfrontends

Explorador de personajes de [The Rick and Morty API](https://rickandmortyapi.com),
construido con **Webpack 5 Module Federation**, React 19, TypeScript y Ant Design 6.

El objetivo del proyecto no es el listado en sí, sino la arquitectura: tres
aplicaciones que se construyen y despliegan por separado y se componen en
tiempo de ejecución en el navegador.

## Arquitectura

```
shell (host, :3000)          routing, layout, tema y orquestacion
├── mf-characters (:3001)    remote: listado, filtros y paginacion
└── mf-character-detail (:3002)  remote: ficha ampliada y episodios

packages/shared              contratos y cliente de API (TypeScript puro)
```

El **shell** es dueño del router y del tema. Los remotes no conocen
`react-router`: reciben datos y callbacks por props, que es lo que les permite
arrancar de forma independiente (`npm run dev` dentro de cada paquete).

**`@rm/shared`** se mantiene a propósito como un paquete sin React ni antd:
solo tipos, contratos y el cliente HTTP. Es lo que evita que los remotes se
acoplen entre sí a través de él.

## Arranque

```bash
npm install          # workspaces: instala las cuatro apps de una vez
npm run dev          # levanta shell + los dos remotes en paralelo
```

Abre <http://localhost:3000>. Los tres servidores deben estar arriba: el shell
descarga el `remoteEntry.js` de cada remote en tiempo de ejecución.

| Script | Qué hace |
|---|---|
| `npm run dev` | los tres dev servers en paralelo |
| `npm run build` | build de producción de los tres |
| `npm run typecheck` | `tsc` en los cuatro paquetes |

## Decisiones de diseño

**Filtrado en el servidor.** La API acepta `?name=&status=&species=&gender=`,
así que no se descargan los 826 personajes para filtrar en cliente. El input de
nombre lleva un debounce de 350 ms.

**Los filtros viven en la URL.** El shell los lee de `searchParams` y se los
pasa al remote. Resultado: las búsquedas son enlaces compartibles, el botón
atrás funciona y los filtros sobreviven a entrar al detalle y volver. El
parseo es defensivo: `?status=zombie` o `?page=abc` se descartan en vez de
llegar a la API.

**El 404 significa dos cosas distintas.** La API responde 404 con
`{"error":"There is nothing here"}` cuando un filtro no da resultados. En el
listado eso **no** es un error, es un resultado vacío, y la capa de API lo
traduce a una lista vacía. En el detalle sí es un error: ese personaje no
existe. Por eso `fetchCharacters` se lo traga y `fetchCharacterById` lo
propaga.

**Episodios en lote.** El personaje trae URLs de episodio, no ids. Rick aparece
en 51, pero el endpoint acepta `/episode/1,2,3,…`, así que la ficha se resuelve
con **2 peticiones**, no 52. Ojo: con un solo id la API devuelve un objeto en
vez de un array, y eso se normaliza en `packages/shared/src/api/episodes.ts`.

**Cada remote es dueño de su caché.** Ninguno depende de que el host monte un
`QueryClientProvider`, lo que les permite correr standalone.

**Tema oscuro por tokens.** Un único `colorBgBase` en `apps/shell/src/theme.ts`
alimenta el `darkAlgorithm` de antd, que deriva superficies, bordes y niveles
de texto. El chrome que antd deja fijo (`Layout.headerBg = '#001529'`) se
sustituye por tokens derivados, no por hex sueltos.

**Monorepo con despliegue independiente.** Separar repos es una decisión de
equipos, no un requisito de microfrontends. Cada app tiene su propio
`webpack.config.js`, su `build` y su `remoteEntry.js`, y el shell apunta a
ellos mediante `CHARACTERS_REMOTE_URL` y `CHARACTER_DETAIL_REMOTE_URL`, así que
pueden desplegarse a tres orígenes distintos. A cambio, un solo `typecheck`
detecta al instante un cambio de contrato que rompa a los tres, y un único
lockfile mantiene en bloque las versiones de los singletons compartidos.

## Manejo de errores

| Fallo | Respuesta |
|---|---|
| Un remote no carga o revienta al renderizar | `RemoteBoundary` lo aísla; el resto del shell sigue vivo |
| Red caída o 5xx | `Result` con reintentar (react-query reintenta solo ante red o 5xx, nunca ante 4xx) |
| Filtro sin coincidencias | `Empty`, no un error |
| Personaje inexistente o ruta inválida | `Result` 404 |
| Fallan los episodios pero no el personaje | la ficha se sigue viendo; solo degrada esa sección |

## Pendiente

- Tests (Vitest + Testing Library)
- CI con *path filters*: que un cambio en un remote solo reconstruya y
  despliegue ese remote
