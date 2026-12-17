// Consultes de la implementació de demostració sobre les dades `[DEMO]`.
import { describe, expect, it } from 'vitest'

import { crearRepositorioDemo } from '@/areas/publica/patrimonio/demo/repositorioDemo'
import type {
  ResultadoBusqueda,
  ResultadoConsulta,
  ResumenAcontecimiento,
} from '@/areas/publica/patrimonio/repositorio'

/** Dades d'una resposta; falla si el resultat no és `respuesta`. */
function datosDe<T>(resultado: ResultadoConsulta<T> | ResultadoBusqueda<T>): T {
  if (resultado.tipo !== 'respuesta') throw new Error(`Resultat inesperat: ${resultado.tipo}`)
  return resultado.datos
}

function slugs(acontecimientos: readonly ResumenAcontecimiento[]): string[] {
  return acontecimientos.map((acontecimiento) => acontecimiento.slug)
}

/** Ordre cronològic esperat de les dades de demostració. */
const CRONOLOGIA = [
  'fita-de-mostra-dels-primers-anys',
  'competicio-de-trial-de-mostra-1',
  'sopar-social-de-mostra',
  'concentracio-de-mostra-de-primavera',
  'competicio-de-trial-de-mostra-2',
  'sortida-social-de-mostra',
  'prova-esportiva-de-mostra',
  'concentracio-de-mostra-dels-noranta',
  'fita-de-mostra-del-canvi-de-segle',
  'competicio-de-trial-de-mostra-3',
  'jornada-de-portes-obertes-de-mostra',
  'trobada-de-mostra-recent',
]

describe('repositori de demostració: cronologia', () => {
  it('sense filtre, llista tots els esdeveniments en ordre cronològic', async () => {
    const repositorio = crearRepositorioDemo()

    expect(slugs(datosDe(await repositorio.listarAcontecimientos()))).toEqual(CRONOLOGIA)
  })

  it('filtra per dècada', async () => {
    const repositorio = crearRepositorioDemo()

    const resultado = datosDe(await repositorio.listarAcontecimientos({ decada: 1980 }))

    expect(slugs(resultado)).toEqual(CRONOLOGIA.slice(2, 6))
    expect(resultado.every(({ fecha }) => fecha.anio >= 1980 && fecha.anio <= 1989)).toBe(true)
  })

  it('una dècada que no acaba en 0 no casa amb cap esdeveniment', async () => {
    const repositorio = crearRepositorioDemo()

    expect(datosDe(await repositorio.listarAcontecimientos({ decada: 1984 }))).toEqual([])
  })

  it('filtra per any (amb dates de precisions diferents, ordenades)', async () => {
    const repositorio = crearRepositorioDemo()

    // Any sol, any i mes, i data completa: la menys precisa va primer.
    expect(slugs(datosDe(await repositorio.listarAcontecimientos({ anio: 1984 })))).toEqual([
      'sopar-social-de-mostra',
      'concentracio-de-mostra-de-primavera',
      'competicio-de-trial-de-mostra-2',
    ])
  })

  it('un any sense esdeveniments dona una llista buida', async () => {
    const repositorio = crearRepositorioDemo()

    expect(await repositorio.listarAcontecimientos({ anio: 1950 })).toEqual({
      tipo: 'respuesta',
      datos: [],
    })
  })

  it('filtra per un tipus i per diversos tipus', async () => {
    const repositorio = crearRepositorioDemo()

    expect(
      slugs(datosDe(await repositorio.listarAcontecimientos({ tipos: ['competicion'] }))),
    ).toEqual([
      'competicio-de-trial-de-mostra-1',
      'competicio-de-trial-de-mostra-2',
      'prova-esportiva-de-mostra',
      'competicio-de-trial-de-mostra-3',
    ])
    expect(
      slugs(datosDe(await repositorio.listarAcontecimientos({ tipos: ['hito', 'concentracion'] }))),
    ).toEqual([
      'fita-de-mostra-dels-primers-anys',
      'concentracio-de-mostra-de-primavera',
      'concentracio-de-mostra-dels-noranta',
      'fita-de-mostra-del-canvi-de-segle',
      'trobada-de-mostra-recent',
    ])
  })

  it('una llista de tipus buida no filtra', async () => {
    const repositorio = crearRepositorioDemo()

    expect(slugs(datosDe(await repositorio.listarAcontecimientos({ tipos: [] })))).toEqual(
      CRONOLOGIA,
    )
  })

  it('combina dècada, any i tipus', async () => {
    const repositorio = crearRepositorioDemo()

    expect(
      slugs(
        datosDe(
          await repositorio.listarAcontecimientos({
            decada: 1980,
            anio: 1984,
            tipos: ['competicion'],
          }),
        ),
      ),
    ).toEqual(['competicio-de-trial-de-mostra-2'])
    expect(datosDe(await repositorio.listarAcontecimientos({ decada: 1990, anio: 1984 }))).toEqual(
      [],
    )
  })

  it('filtra els destacats, en ordre cronològic', async () => {
    const repositorio = crearRepositorioDemo()

    expect(slugs(datosDe(await repositorio.listarAcontecimientos({ destacados: true })))).toEqual([
      'fita-de-mostra-dels-primers-anys',
      'concentracio-de-mostra-de-primavera',
      'prova-esportiva-de-mostra',
      'competicio-de-trial-de-mostra-3',
      'jornada-de-portes-obertes-de-mostra',
    ])
    expect(
      slugs(datosDe(await repositorio.listarAcontecimientos({ destacados: true, decada: 1980 }))),
    ).toEqual(['concentracio-de-mostra-de-primavera'])
  })

  it('el resum porta la imatge principal (el primer element multimèdia) amb la URL del marcador', async () => {
    const repositorio = crearRepositorioDemo()

    const [primero] = datosDe(await repositorio.listarAcontecimientos({ anio: 1979 }))

    expect(primero?.imagen?.slug).toBe('fotografia-de-mostra-1')
    expect(primero?.imagen?.archivo).toEqual({
      url: expect.stringContaining('marcador-horizontal'),
      ancho: 800,
      alto: 600,
    })
  })

  it('un esdeveniment sense multimèdia no porta imatge', async () => {
    const repositorio = crearRepositorioDemo()

    const [sopar] = datosDe(await repositorio.listarAcontecimientos({ anio: 1984 }))

    expect(sopar?.slug).toBe('sopar-social-de-mostra')
    expect(sopar).not.toHaveProperty('imagen')
  })

  it('llista les dècades amb els seus anys', async () => {
    const repositorio = crearRepositorioDemo()

    expect(datosDe(await repositorio.listarDecadas())).toEqual([
      { decada: 1970, anios: [1977, 1979] },
      { decada: 1980, anios: [1984, 1988] },
      { decada: 1990, anios: [1992, 1996] },
      { decada: 2000, anios: [2003, 2008] },
      { decada: 2010, anios: [2015] },
      { decada: 2020, anios: [2024] },
    ])
  })

  it('llista les dècades amb esdeveniments dels tipus indicats', async () => {
    const repositorio = crearRepositorioDemo()

    expect(datosDe(await repositorio.listarDecadas({ tipos: ['hito'] }))).toEqual([
      { decada: 1970, anios: [1977] },
      { decada: 2000, anios: [2003] },
    ])
  })
})

describe('repositori de demostració: fitxa', () => {
  it('troba un esdeveniment pel slug, amb les relacions resoltes', async () => {
    const repositorio = crearRepositorioDemo()

    const ficha = datosDe(
      await repositorio.obtenerAcontecimiento('competicio-de-trial-de-mostra-1'),
    )

    expect(ficha.acontecimiento.titulo).toBe('[DEMO] Competició de trial de mostra 1')
    expect(ficha.lugar?.slug).toBe('paratge-fictici-a')
    expect(ficha.protagonistas.map(({ slug }) => slug)).toEqual(['persona-de-mostra-a'])
    expect(ficha.multimedia.map(({ slug }) => slug)).toEqual([
      'fotografia-de-mostra-1',
      'retall-de-premsa-de-mostra-1',
    ])
    expect(ficha.multimedia.every(({ archivo }) => archivo.url.length > 0)).toBe(true)
    expect(ficha.fuentes.map(({ slug }) => slug)).toEqual([
      'font-documental-de-mostra-a',
      'testimoni-de-mostra-b',
    ])
  })

  it('un esdeveniment que és a dues col·leccions les llista totes dues', async () => {
    const repositorio = crearRepositorioDemo()

    const ficha = datosDe(
      await repositorio.obtenerAcontecimiento('competicio-de-trial-de-mostra-1'),
    )

    expect(ficha.colecciones.map(({ slug }) => slug)).toEqual([
      'origens-del-moto-club',
      'competicions-esportives',
    ])
  })

  it('un esdeveniment sense lloc no porta el camp `lugar`', async () => {
    const repositorio = crearRepositorioDemo()

    const ficha = datosDe(await repositorio.obtenerAcontecimiento('sortida-social-de-mostra'))

    expect(ficha).not.toHaveProperty('lugar')
    expect(ficha.acontecimiento).not.toHaveProperty('relato')
  })

  it('un slug inexistent dona `noEncontrado`', async () => {
    const repositorio = crearRepositorioDemo()

    expect(await repositorio.obtenerAcontecimiento('no-existeix')).toEqual({
      tipo: 'noEncontrado',
    })
    // El segment reservat de les col·leccions no és cap esdeveniment.
    expect(await repositorio.obtenerAcontecimiento('colecciones')).toEqual({
      tipo: 'noEncontrado',
    })
  })

  it("dona l'esdeveniment anterior i el següent en ordre cronològic", async () => {
    const repositorio = crearRepositorioDemo()

    const ficha = datosDe(
      await repositorio.obtenerAcontecimiento('concentracio-de-mostra-de-primavera'),
    )

    expect(ficha.anterior?.slug).toBe('sopar-social-de-mostra')
    expect(ficha.siguiente?.slug).toBe('competicio-de-trial-de-mostra-2')
  })

  it("el primer esdeveniment no té anterior i l'últim no té següent", async () => {
    const repositorio = crearRepositorioDemo()

    const primero = datosDe(await repositorio.obtenerAcontecimiento(CRONOLOGIA[0]!))
    const ultimo = datosDe(await repositorio.obtenerAcontecimiento(CRONOLOGIA.at(-1)!))

    expect(primero.anterior).toBeNull()
    expect(primero.siguiente?.slug).toBe(CRONOLOGIA[1])
    expect(ultimo.siguiente).toBeNull()
    expect(ultimo.anterior?.slug).toBe(CRONOLOGIA.at(-2))
  })

  it('recorrent els següents des del primer es visita tota la cronologia', async () => {
    const repositorio = crearRepositorioDemo()

    const visitados: string[] = []
    let slug: string | undefined = CRONOLOGIA[0]
    while (slug !== undefined) {
      visitados.push(slug)
      slug = datosDe(await repositorio.obtenerAcontecimiento(slug)).siguiente?.slug
    }

    expect(visitados).toEqual(CRONOLOGIA)
  })
})

describe('repositori de demostració: col·leccions', () => {
  it('llista les col·leccions de la visió, en ordre i amb la portada', async () => {
    const repositorio = crearRepositorioDemo()

    const colecciones = datosDe(await repositorio.listarColecciones())

    expect(colecciones).toHaveLength(12)
    expect(colecciones[0]).toMatchObject({
      slug: 'origens-del-moto-club',
      nombre: '[DEMO] Els orígens del Moto Club',
      portada: { slug: 'fotografia-de-mostra-1' },
    })
    // Una col·lecció sense multimèdia no té portada.
    expect(colecciones.find(({ slug }) => slug === 'trial-indoor')).not.toHaveProperty('portada')
  })

  it('filtra per col·lecció: esdeveniments en ordre cronològic i elements en ordre', async () => {
    const repositorio = crearRepositorioDemo()

    const detalle = datosDe(await repositorio.obtenerColeccion('competicions-esportives'))

    expect(detalle.coleccion.nombre).toBe('[DEMO] Competicions esportives')
    expect(slugs(detalle.acontecimientos)).toEqual([
      'competicio-de-trial-de-mostra-1',
      'competicio-de-trial-de-mostra-2',
      'prova-esportiva-de-mostra',
      'competicio-de-trial-de-mostra-3',
    ])

    const albumes = datosDe(await repositorio.obtenerColeccion('albums-fotografics'))
    expect(albumes.acontecimientos).toEqual([])
    expect(albumes.multimedia.map(({ slug }) => slug)).toEqual([
      'fotografia-de-mostra-1',
      'fotografia-de-mostra-2',
      'fotografia-de-mostra-4',
    ])
  })

  it('un esdeveniment de dues col·leccions hi apareix a totes dues amb les mateixes dades', async () => {
    const repositorio = crearRepositorioDemo()

    const origenes = datosDe(await repositorio.obtenerColeccion('origens-del-moto-club'))
    const competiciones = datosDe(await repositorio.obtenerColeccion('competicions-esportives'))
    const enOrigenes = origenes.acontecimientos.find(
      ({ slug }) => slug === 'competicio-de-trial-de-mostra-1',
    )
    const enCompeticiones = competiciones.acontecimientos.find(
      ({ slug }) => slug === 'competicio-de-trial-de-mostra-1',
    )

    expect(enOrigenes).toBeDefined()
    expect(enOrigenes).toEqual(enCompeticiones)
  })

  it('un slug de col·lecció inexistent dona `noEncontrado`', async () => {
    const repositorio = crearRepositorioDemo()

    expect(await repositorio.obtenerColeccion('no-existeix')).toEqual({ tipo: 'noEncontrado' })
  })
})
