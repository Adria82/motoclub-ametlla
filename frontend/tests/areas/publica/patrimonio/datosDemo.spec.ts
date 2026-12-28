// Integritat de les dades de demostració de l'arxiu històric.
//
// Les dades JSON no es validen en temps d'execució (`repositorioDemo.ts`):
// aquests tests en garanteixen la forma, les referències, els slugs i la marca
// `[DEMO]` (a totes les entitats excepte el contingut il·lustratiu, que és
// una llista tancada), i que cobreixen els casos que han de poder provar les
// pàgines.
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { beforeAll, describe, expect, it } from 'vitest'

import {
  cargarDatosDemo,
  IDS_CONTENIDO_ILUSTRATIVO,
  ILUSTRACIONES,
  MARCADORES,
  type DatosPatrimonioDemo,
} from '@/areas/publica/patrimonio/demo/repositorioDemo'
import { decadaDe, esFechaHistoricaValida } from '@/areas/publica/patrimonio/fechas'
import { esSlugValido, SEGMENTOS_RESERVADOS_HISTORIA } from '@/areas/publica/patrimonio/slugs'
import {
  AUTENTICIDADES,
  TIPOS_ACONTECIMIENTO,
  TIPOS_MULTIMEDIA,
  type FechaHistorica,
  type Identificador,
} from '@/areas/publica/patrimonio/tipos'
import { PALETA } from '@/compartido/tema/paleta'

import { contenidoActivoSvg } from '../../../utilidades/svgSeguro'

const MARCA_DEMO = '[DEMO]'

const CARPETA_ILUSTRACIONES = resolve(
  import.meta.dirname,
  '../../../../src/areas/publica/patrimonio/demo/ilustraciones',
)

/** Mida màxima d'una il·lustració (orientativa: que no pesi a la pàgina). */
const TAMANO_MAXIMO_ILUSTRACION = 25 * 1024

/** Si una entitat és del contingut il·lustratiu (sense `[DEMO]`). */
function esIlustrativo(id: Identificador): boolean {
  return IDS_CONTENIDO_ILUSTRATIVO.includes(id)
}

let datos: DatosPatrimonioDemo

beforeAll(async () => {
  datos = await cargarDatosDemo()
})

/** Nom principal de cada entitat de demostració (no il·lustrativa), per identificar-la. */
function nombresPrincipales(): { entidad: string; slug: string; nombre: string }[] {
  return [
    ...datos.acontecimientos.map((e) => ({ entidad: 'acontecimiento', ...e, nombre: e.titulo })),
    ...datos.personas.map((e) => ({ entidad: 'persona', ...e })),
    ...datos.lugares.map((e) => ({ entidad: 'lugar', ...e })),
    ...datos.fuentes.map((e) => ({ entidad: 'fuente', ...e, nombre: e.titulo })),
    ...datos.colecciones.map((e) => ({ entidad: 'coleccion', ...e })),
    ...datos.multimedia.map((e) => ({ entidad: 'multimedia', ...e, nombre: e.titulo })),
  ]
    .filter(({ id }) => !esIlustrativo(id))
    .map(({ entidad, slug, nombre }) => ({ entidad, slug, nombre }))
}

/** Llistes d'entitats per tipus. */
function listas(): Record<string, readonly { id: Identificador; slug: string }[]> {
  return {
    acontecimientos: datos.acontecimientos,
    personas: datos.personas,
    lugares: datos.lugares,
    fuentes: datos.fuentes,
    colecciones: datos.colecciones,
    multimedia: datos.multimedia,
  }
}

function duplicados(valores: readonly string[]): string[] {
  return valores.filter((valor, indice) => valores.indexOf(valor) !== indice)
}

describe('dades de demostració: marca [DEMO]', () => {
  it('hi ha dades de tots els tipus', () => {
    for (const [nombre, lista] of Object.entries(listas())) {
      expect(lista.length, nombre).toBeGreaterThan(0)
    }
  })

  it('el nom principal de totes les entitats no il·lustratives comença amb [DEMO]', () => {
    const sinMarca = nombresPrincipales().filter(({ nombre }) => !nombre.startsWith(MARCA_DEMO))

    expect(sinMarca).toEqual([])
  })

  it('els textos lliures de les entitats no il·lustratives també porten [DEMO] (relats, descripcions, textos alternatius…)', () => {
    const noIlustrativas = <T extends { id: Identificador }>(lista: readonly T[]): T[] =>
      lista.filter(({ id }) => !esIlustrativo(id))
    const textos = [
      ...noIlustrativas(datos.acontecimientos).flatMap((e) => [e.resumen, e.relato]),
      ...[
        ...noIlustrativas(datos.personas),
        ...noIlustrativas(datos.lugares),
        ...noIlustrativas(datos.colecciones),
      ].map((e) => e.descripcion),
      ...noIlustrativas(datos.fuentes).flatMap((e) => [e.descripcion, e.referencia]),
      ...noIlustrativas(datos.multimedia).flatMap((e) => [
        e.descripcion,
        e.textoAlternativo,
        e.procedencia.estado === 'documentada' ? e.procedencia.descripcion : undefined,
        e.procedencia.estado === 'documentada' ? e.procedencia.autoria : undefined,
        e.derechos.estado === 'documentados' ? e.derechos.descripcion : undefined,
      ]),
    ].filter((texto): texto is string => texto !== undefined)

    expect(textos.filter((texto) => !texto.startsWith(MARCA_DEMO))).toEqual([])
  })
})

describe('dades de demostració: contingut il·lustratiu', () => {
  /** Totes les entitats, amb el seu identificador. */
  const entidades = (): readonly { id: Identificador }[] =>
    Object.values(listas()).flatMap((lista) => lista)

  it('la llista no repeteix cap identificador i tots existeixen (no queda desfasada)', () => {
    const existentes = entidades().map(({ id }) => id)

    expect(duplicados(IDS_CONTENIDO_ILUSTRATIVO)).toEqual([])
    expect(IDS_CONTENIDO_ILUSTRATIVO.filter((id) => !existentes.includes(id))).toEqual([])
  })

  it('cap text de les entitats il·lustratives no conté [DEMO]', () => {
    const conMarca = entidades()
      .filter(({ id }) => esIlustrativo(id))
      .filter((entidad) => JSON.stringify(entidad).includes(MARCA_DEMO))
      .map(({ id }) => id)

    expect(conMarca).toEqual([])
  })

  it('són els esdeveniments destacats i totes les entitats a què fan referència', () => {
    const destacados = datos.acontecimientos.filter(({ destacado }) => destacado === true)
    const referenciados = destacados.flatMap((a) => [
      a.id,
      ...(a.lugarId === undefined ? [] : [a.lugarId]),
      ...a.protagonistaIds,
      ...a.multimediaIds,
      ...a.fuenteIds,
    ])

    expect([...IDS_CONTENIDO_ILUSTRATIVO].sort()).toEqual([...new Set(referenciados)].sort())
    // Cap col·lecció no és il·lustrativa.
    expect(datos.colecciones.map(({ id }) => id).filter(esIlustrativo)).toEqual([])
  })

  it('només els elements il·lustratius fan servir il·lustracions; la resta, marcadors', () => {
    const incoherentes = datos.multimedia
      .filter(({ id, archivo }) => esIlustrativo(id) !== 'ilustracion' in archivo)
      .map(({ id }) => id)

    expect(incoherentes).toEqual([])
  })
})

describe('dades de demostració: identificadors i slugs', () => {
  it('els identificadors són únics dins de cada tipus i entre tots els tipus', () => {
    const ids = Object.values(listas()).flatMap((lista) => lista.map(({ id }) => id))

    expect(duplicados(ids)).toEqual([])
  })

  it('els slugs són ASCII en kebab-case', () => {
    const noValidos = Object.values(listas())
      .flatMap((lista) => lista.map(({ slug }) => slug))
      .filter((slug) => !esSlugValido(slug))

    expect(noValidos).toEqual([])
  })

  it('els slugs són únics dins de cada tipus d’entitat', () => {
    for (const [nombre, lista] of Object.entries(listas())) {
      expect(duplicados(lista.map(({ slug }) => slug)), nombre).toEqual([])
    }
  })

  it('cap esdeveniment no fa servir un segment reservat de /historia', () => {
    expect(SEGMENTOS_RESERVADOS_HISTORIA).toContain('colecciones')
    const reservados = datos.acontecimientos.filter(({ slug }) =>
      SEGMENTOS_RESERVADOS_HISTORIA.includes(slug),
    )

    expect(reservados).toEqual([])
  })

  it.each(['abc', 'a-1', '1975-trial', 'pujada-a-sant-bartomeu'])('%s és un slug vàlid', (slug) => {
    expect(esSlugValido(slug)).toBe(true)
  })

  it.each(['', 'Abc', 'a_b', 'a--b', '-a', 'a-', 'orígens', 'a b', 'a/b'])(
    '"%s" no és un slug vàlid',
    (slug) => {
      expect(esSlugValido(slug)).toBe(false)
    },
  )
})

describe('dades de demostració: referències', () => {
  /** Referències trencades: `<origen> → <destí>` que no existeix. */
  function referenciasRotas(): string[] {
    const existe = (lista: readonly { id: Identificador }[], id: Identificador) =>
      lista.some((entidad) => entidad.id === id)
    const rotas: string[] = []
    const comprobar = (
      origen: string,
      lista: readonly { id: Identificador }[],
      ids: readonly Identificador[],
    ) => {
      for (const id of ids) if (!existe(lista, id)) rotas.push(`${origen} → ${id}`)
    }
    for (const a of datos.acontecimientos) {
      comprobar(a.id, datos.lugares, a.lugarId === undefined ? [] : [a.lugarId])
      comprobar(a.id, datos.personas, a.protagonistaIds)
      comprobar(a.id, datos.multimedia, a.multimediaIds)
      comprobar(a.id, datos.fuentes, a.fuenteIds)
    }
    for (const c of datos.colecciones) {
      comprobar(c.id, datos.acontecimientos, c.acontecimientoIds)
      comprobar(c.id, datos.multimedia, c.multimediaIds)
    }
    return rotas
  }

  it('totes les referències entre entitats existeixen', () => {
    expect(referenciasRotas()).toEqual([])
  })

  it('cap llista de referències no repeteix un identificador', () => {
    const listasDeIds = [
      ...datos.acontecimientos.flatMap((a) => [a.protagonistaIds, a.multimediaIds, a.fuenteIds]),
      ...datos.colecciones.flatMap((c) => [c.acontecimientoIds, c.multimediaIds]),
    ]

    expect(listasDeIds.flatMap(duplicados)).toEqual([])
  })
})

describe('dades de demostració: valors', () => {
  const fechas = (): FechaHistorica[] => [
    ...datos.acontecimientos.map(({ fecha }) => fecha),
    ...datos.fuentes.flatMap(({ fecha }) => (fecha ? [fecha] : [])),
    ...datos.multimedia.flatMap(({ fecha }) => (fecha ? [fecha] : [])),
  ]

  it('totes les dates són vàlides i són entre 1975 i 2025', () => {
    const noValidas = fechas().filter(
      (fecha) =>
        !esFechaHistoricaValida(fecha) ||
        typeof fecha.aproximada !== 'boolean' ||
        fecha.anio < 1975 ||
        fecha.anio > 2025,
    )

    expect(noValidas).toEqual([])
  })

  it('els tipus i els estats són de les llistes tancades', () => {
    expect(
      datos.acontecimientos.filter(({ tipo }) => !TIPOS_ACONTECIMIENTO.includes(tipo)),
    ).toEqual([])
    expect(datos.multimedia.filter(({ tipo }) => !TIPOS_MULTIMEDIA.includes(tipo))).toEqual([])
    expect(
      datos.multimedia.filter(({ autenticidad }) => !AUTENTICIDADES.includes(autenticidad)),
    ).toEqual([])
    expect(
      datos.multimedia.filter(
        ({ procedencia, derechos }) =>
          !['documentada', 'pendiente'].includes(procedencia.estado) ||
          !['documentados', 'pendiente'].includes(derechos.estado),
      ),
    ).toEqual([])
  })

  it('`destacado`, si hi és, és un booleà', () => {
    const noBooleanos = datos.acontecimientos.filter(
      ({ destacado }) => destacado !== undefined && typeof destacado !== 'boolean',
    )

    expect(noBooleanos).toEqual([])
  })

  it("hi ha entre 4 i 6 esdeveniments destacats (selecció de la pàgina d'inici), cadascun d'una dècada diferent", () => {
    const destacados = datos.acontecimientos.filter(({ destacado }) => destacado === true)
    const decadas = destacados.map(({ fecha }) => decadaDe(fecha.anio))

    expect(destacados.length).toBeGreaterThanOrEqual(4)
    expect(destacados.length).toBeLessThanOrEqual(6)
    expect(new Set(decadas).size).toBe(destacados.length)
  })

  it('cap element de demostració no s’afirma autèntic', () => {
    // La demostració es publica a la web: cap material no s'hi pot presentar
    // com a autèntic fins que hi hagi material real del club verificat.
    expect(datos.multimedia.filter(({ autenticidad }) => autenticidad === 'autentico')).toEqual([])
  })

  it('la imatge principal de cada esdeveniment no té data o té la mateixa data', () => {
    const multimedia = new Map(datos.multimedia.map((elemento) => [elemento.id, elemento]))
    const incoherentes = datos.acontecimientos.filter(({ fecha, multimediaIds }) => {
      const imagen = multimediaIds[0] === undefined ? undefined : multimedia.get(multimediaIds[0])
      if (imagen?.fecha === undefined) return false
      const otra = imagen.fecha
      return (
        otra.anio !== fecha.anio ||
        (otra.mes !== undefined && fecha.mes !== undefined && otra.mes !== fecha.mes) ||
        (otra.dia !== undefined && fecha.dia !== undefined && otra.dia !== fecha.dia)
      )
    })

    expect(incoherentes.map(({ id }) => id)).toEqual([])
  })

  it('les col·leccions amb el nom d’una activitat real del club no la situen en cap data ni lloc', () => {
    // Una col·lecció com «Trial Indoor» no pot contenir esdeveniments
    // inventats (amb data i lloc) ni elements datats: semblarien fets reals.
    const actividadesReales = ['trial-indoor', 'pujada-a-sant-bartomeu', 'motocicletes-classiques']
    const multimedia = new Map(datos.multimedia.map((elemento) => [elemento.id, elemento]))
    const colecciones = datos.colecciones.filter(({ slug }) => actividadesReales.includes(slug))

    expect(colecciones).toHaveLength(actividadesReales.length)
    for (const { slug, acontecimientoIds, multimediaIds } of colecciones) {
      expect(acontecimientoIds, slug).toEqual([])
      expect(
        multimediaIds.filter((id) => multimedia.get(id)?.fecha !== undefined),
        slug,
      ).toEqual([])
    }
  })

  it('cap camp de text no és buit (un camp pendent s’omet, no es deixa buit)', () => {
    const vacios: string[] = []
    const recorrer = (valor: unknown, ruta: string) => {
      if (valor === null) vacios.push(`${ruta} és null`)
      else if (typeof valor === 'string' && valor.trim() === '') vacios.push(`${ruta} és buit`)
      else if (typeof valor === 'object') {
        for (const [clave, hijo] of Object.entries(valor)) recorrer(hijo, `${ruta}.${clave}`)
      }
    }
    recorrer(datos, 'datos')

    expect(vacios).toEqual([])
  })

  it('cada element multimèdia fa servir un marcador de posició o una il·lustració existent', () => {
    const marcadores = Object.keys(MARCADORES)
    const ilustraciones = Object.keys(ILUSTRACIONES)

    expect(
      datos.multimedia.filter(({ archivo }) =>
        'ilustracion' in archivo
          ? !ilustraciones.includes(archivo.ilustracion)
          : !marcadores.includes(archivo.marcador),
      ),
    ).toEqual([])
  })

  it('les mides de cada marcador coincideixen amb el seu SVG', () => {
    for (const [nombre, { ancho, alto }] of Object.entries(MARCADORES)) {
      const svg = readFileSync(
        resolve(
          import.meta.dirname,
          `../../../../src/compartido/tema/recursos/marcador-${nombre}.svg`,
        ),
        'utf-8',
      )
      expect(svg, nombre).toContain(`viewBox="0 0 ${ancho} ${alto}"`)
    }
  })
})

describe('dades de demostració: il·lustracions', () => {
  const nombres = Object.keys(ILUSTRACIONES) as (keyof typeof ILUSTRACIONES)[]
  const leer = (nombre: string) =>
    readFileSync(resolve(CARPETA_ILUSTRACIONES, `${nombre}.svg`), 'utf-8')

  it('hi ha un fitxer per a cada il·lustració, i cap fitxer sobrant', () => {
    const ficheros = readdirSync(CARPETA_ILUSTRACIONES).filter((f) => f.endsWith('.svg'))

    expect(ficheros.sort()).toEqual(nombres.map((nombre) => `${nombre}.svg`).sort())
  })

  it('cada il·lustració la fa servir algun element multimèdia', () => {
    const usadas = datos.multimedia.flatMap(({ archivo }) =>
      'ilustracion' in archivo ? [archivo.ilustracion] : [],
    )

    expect(nombres.filter((nombre) => !usadas.includes(nombre))).toEqual([])
  })

  it.each(nombres)('les mides de %s coincideixen amb el seu SVG', (nombre) => {
    const { ancho, alto } = ILUSTRACIONES[nombre]

    expect(leer(nombre)).toContain(`viewBox="0 0 ${ancho} ${alto}"`)
  })

  it.each(nombres)('%s no conté imatges, scripts, estils ni referències externes', (nombre) => {
    const svg = leer(nombre)

    expect(contenidoActivoSvg(svg)).toEqual([])
    expect(svg.length).toBeLessThan(TAMANO_MAXIMO_ILUSTRACION)
  })

  it.each(nombres)('%s només fa servir colors de la paleta', (nombre) => {
    const permitidos = Object.values(PALETA).map((color) => color.toLowerCase())
    const colores = [...leer(nombre).matchAll(/(?:fill|stroke)="([^"]+)"/gi)]
      .map((m) => m[1]!.toLowerCase())
      .filter((color) => color !== 'none')

    expect(colores.length).toBeGreaterThan(0)
    expect(colores.filter((color) => !permitidos.includes(color))).toEqual([])
  })

  it('cada il·lustració té l’orientació del tipus d’element que la fa servir', () => {
    // Els documents i els cartells són verticals; les fotografies, horitzontals.
    const verticales: readonly string[] = ['documento', 'cartel', 'recortePrensa']
    const incoherentes = datos.multimedia
      .filter(({ tipo, archivo }) => {
        if (!('ilustracion' in archivo)) return false
        const { ancho, alto } = ILUSTRACIONES[archivo.ilustracion]
        return verticales.includes(tipo) !== alto > ancho
      })
      .map(({ id }) => id)

    expect(incoherentes).toEqual([])
  })
})

describe('dades de demostració: cobertura dels casos de les pàgines', () => {
  it('hi ha esdeveniments de diverses dècades i diversos en un mateix any', () => {
    const anios = datos.acontecimientos.map(({ fecha }) => fecha.anio)

    expect(new Set(anios.map(decadaDe)).size).toBeGreaterThanOrEqual(4)
    expect(duplicados(anios.map(String)).length).toBeGreaterThan(0)
  })

  it('hi ha esdeveniments de tots els tipus', () => {
    expect(new Set(datos.acontecimientos.map(({ tipo }) => tipo))).toEqual(
      new Set(TIPOS_ACONTECIMIENTO),
    )
  })

  it('hi ha dates de totes les precisions, i alguna aproximada', () => {
    const fechas = datos.acontecimientos.map(({ fecha }) => fecha)

    expect(fechas.some((f) => f.mes === undefined)).toBe(true)
    expect(fechas.some((f) => f.mes !== undefined && f.dia === undefined)).toBe(true)
    expect(fechas.some((f) => f.dia !== undefined)).toBe(true)
    expect(fechas.some((f) => f.aproximada)).toBe(true)
  })

  it('hi ha multimèdia recreada i sense verificar', () => {
    // L'estat `autentico` el cobreix `repositorioMemoria.spec.ts` amb un
    // repositori fals: les dades públiques no el poden fer servir (vegeu
    // «cap element de demostració no s'afirma autèntic»).
    expect(new Set(datos.multimedia.map(({ autenticidad }) => autenticidad))).toEqual(
      new Set(['recreacion', 'sinVerificar']),
    )
  })

  it('hi ha procedències i drets documentats i pendents', () => {
    const procedencias = new Set(datos.multimedia.map(({ procedencia }) => procedencia.estado))
    const derechos = new Set(datos.multimedia.map(({ derechos }) => derechos.estado))

    expect(procedencias).toEqual(new Set(['documentada', 'pendiente']))
    expect(derechos).toEqual(new Set(['documentados', 'pendiente']))
  })

  it('hi ha camps opcionals absents (per provar el "pendent de documentar")', () => {
    expect(datos.acontecimientos.some((a) => a.relato === undefined)).toBe(true)
    expect(datos.acontecimientos.some((a) => a.lugarId === undefined)).toBe(true)
    expect(datos.personas.some((p) => p.descripcion === undefined)).toBe(true)
    expect(datos.fuentes.some((f) => f.referencia === undefined)).toBe(true)
    expect(datos.colecciones.some((c) => c.descripcion === undefined)).toBe(true)
    expect(
      datos.multimedia.some(
        (m) => m.procedencia.estado === 'documentada' && m.procedencia.autoria === undefined,
      ),
    ).toBe(true)
  })

  it('les descripcions de les col·leccions són pròpies de cada col·lecció (cap no es repeteix)', () => {
    const descripciones = datos.colecciones
      .map(({ descripcion }) => descripcion)
      .filter((descripcion): descripcion is string => descripcion !== undefined)

    expect(descripciones.length).toBeGreaterThan(1)
    expect(duplicados(descripciones)).toEqual([])
  })

  it('almenys un esdeveniment és a dues col·leccions o més', () => {
    const enVarias = datos.acontecimientos.filter(
      ({ id }) => datos.colecciones.filter((c) => c.acontecimientoIds.includes(id)).length >= 2,
    )

    expect(enVarias.length).toBeGreaterThan(0)
  })

  it('hi ha col·leccions amb esdeveniments, amb elements i amb totes dues coses', () => {
    const { colecciones } = datos

    expect(colecciones.some((c) => c.acontecimientoIds.length > 0)).toBe(true)
    expect(colecciones.some((c) => c.multimediaIds.length > 0)).toBe(true)
    expect(
      colecciones.some((c) => c.acontecimientoIds.length > 0 && c.multimediaIds.length > 0),
    ).toBe(true)
  })
})
