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
| `npm test` | Vitest en todos los paquetes, una pasada |
| `npm run test:watch` | lo mismo, en modo watch |

## Despliegue

Tres sitios de Netlify desde este mismo monorepo, uno por app. Cada uno lleva su
`netlify.toml` junto al `package.json`, y el sitio se configura con **package
directory** (`apps/shell`, `apps/mf-characters`, `apps/mf-character-detail`)
dejando el **base directory en la raíz**.

Esto último no es cosmético: con el base en la raíz, Netlify corre el
`npm install` ahí, que es lo único que resuelve el lockfile único y el symlink a
`@rm/shared` — un paquete privado que no existe en el registro. Como contrapartida,
las rutas dentro de cada `netlify.toml` son relativas a la raíz
(`publish = "apps/shell/dist"`, no `"dist"`).

| Sitio | package directory | publica |
|---|---|---|
| [`mf-rickandmorty`](https://mf-rickandmorty.netlify.app) | `apps/shell` | `apps/shell/dist` |
| [`mf-rickandmorty-characters`](https://mf-rickandmorty-characters.netlify.app) | `apps/mf-characters` | `apps/mf-characters/dist` |
| [`mf-rickandmorty-detail`](https://mf-rickandmorty-detail.netlify.app) | `apps/mf-character-detail` | `apps/mf-character-detail/dist` |

**Trampa del importador.** Al crear el sitio, el campo *Project to deploy* **es**
el package directory. Si se deja sin elegir, el build no falla: Netlify lee los
workspaces, adivina `npm run build -w <app>` y `apps/<app>/dist`, y el sitio
despliega bien. Pero el `netlify.toml` nunca se lee, así que el `build.ignore`,
los redirects y las variables de entorno quedan muertos **en silencio**. La señal
está en el log del deploy:

```
❯ Config file
  No config file was defined: using default values.   ← mal
  /opt/build/repo/apps/shell/netlify.toml             ← bien
```

Se arregla sin recrear el sitio: *Build settings → Configure →* rellenar
*Package directory* y **vaciar** *Build command* y *Publish directory*, para que
la única fuente de verdad sea el `netlify.toml`.

**La versión de Node la manda `.nvmrc`**, no el selector del dashboard
(`Attempting Node.js version '22' from .nvmrc` en el log). El `engines` del
`package.json` Netlify no lo mira.

**Los remotes se despliegan primero.** El shell resuelve sus URLs en *build time*
(`CHARACTERS_REMOTE_URL` y `CHARACTER_DETAIL_REMOTE_URL` en
`apps/shell/netlify.toml`), así que necesita que respondan en esas URLs exactas y
hay que redesplegarlo si alguna cambia. Redesplegar el remote no basta.

**No hacen falta cabeceras CORS.** Module Federation baja `remoteEntry.js` y sus
chunks inyectando `<script>`, sin atributo `crossorigin`, así que cruzan orígenes
sin preflight. El `Access-Control-Allow-Origin` de los `devServer` está por el dev
server, no por MF.

**El shell necesita fallback SPA** (`/* → /index.html 200`): es dueño del
`BrowserRouter`, y sin eso recargar en `/characters/42` da el 404 de Netlify. Los
remotes no lo llevan porque no tienen router.

**Limitación conocida:** los *deploy previews* del shell apuntan a los remotes de
producción, porque las URLs van horneadas. Un PR sobre un remote no se ve en el
preview del shell.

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

## Tests y CI

Vitest + Testing Library, con una sola instalación en la raíz: `vitest.config.mts`
declara un *project* por paquete (`shared` en entorno node, el remote de personajes
y el shell en jsdom), así `npm test` los corre todos de una vez y el lockfile
mantiene una única versión de jsdom y Testing Library en vez de cuatro. Los tests
viven junto al código, dentro de `src`, así que el `tsc` de cada paquete también
los typechequea.

Son pocos a propósito: cubren lo que de verdad puede romperse en silencio.

| Test | Qué protege |
|---|---|
| `api/characters.test.ts` | el query string descarta los filtros vacíos (`?status=` responde 404); el 404 de "sin coincidencias" se traduce a lista vacía, pero un 5xx o un fallo de red no |
| `api/episodes.test.ts` | los N episodios de un personaje son **una** petición, y con un solo id la API devuelve un objeto en vez de un array |
| `useDebouncedValue.test.ts` | escribir cuatro letras seguidas no dispara cuatro peticiones |
| `CharactersGrid.test.tsx` | 20 skeletons del tamaño real mientras carga; el clic emite el id al shell |
| `FiltersBar.test.tsx` | "Limpiar" solo aparece con algún filtro puesto; el contador concuerda en singular y plural |
| `RemoteBoundary.test.tsx` | un remote que revienta no se lleva por delante al resto del shell |

`.github/workflows/ci.yml` corre `typecheck`, `test` y `build` en cada PR a `main`
y en cada push a `main`. El `build` entra porque es donde aparece una rotura de
Module Federation (un singleton mal declarado, un remote sin exponer). El
despliegue no lo toca el CI: cada sitio de Netlify construye lo suyo y el *path
filter* lo resuelve el `build.ignore` de su `netlify.toml`.

## Pendiente

- Tests del remote de detalle (`mf-character-detail`): todavía no tiene su
  *project* en `vitest.config.mts`; añadirlo es una línea
