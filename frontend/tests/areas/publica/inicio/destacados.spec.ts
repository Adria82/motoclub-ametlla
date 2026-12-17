// Selecció d'esdeveniments de la pàgina d'inici.
import { describe, expect, it } from 'vitest'

import { MAXIMO_DESTACADOS, obtenerSeleccionDestacados } from '@/areas/publica/inicio/destacados'
import type { Acontecimiento } from '@/areas/publica/patrimonio/tipos'

import { crearRepositorioFalso, crearRepositorioSinConexion } from '../../../utilidades/patrimonio'

function acontecimiento(anio: number, destacado?: boolean): Acontecimiento {
  return {
    id: `id-${anio}`,
    slug: `esdeveniment-${anio}`,
    titulo: `[DEMO] Esdeveniment ${anio}`,
    tipo: 'hito',
    fecha: { anio, aproximada: false },
    protagonistaIds: [],
    multimediaIds: [],
    fuenteIds: [],
    ...(destacado !== undefined && { destacado }),
  }
}

async function slugsSeleccion(acontecimientos: Acontecimiento[], maximo?: number) {
  const resultado = await obtenerSeleccionDestacados(
    crearRepositorioFalso({ acontecimientos }),
    maximo,
  )
  if (resultado.tipo !== 'respuesta') throw new Error(`Resultat inesperat: ${resultado.tipo}`)
  return resultado.datos.map(({ slug }) => slug)
}

describe("selecció d'esdeveniments de la pàgina d'inici", () => {
  it('el màxim és 6', () => {
    expect(MAXIMO_DESTACADOS).toBe(6)
  })

  it('mostra només els destacats, en ordre cronològic', async () => {
    const slugs = await slugsSeleccion([
      acontecimiento(2001, true),
      acontecimiento(1990),
      acontecimiento(1980, true),
      acontecimiento(2010, false),
    ])

    expect(slugs).toEqual(['esdeveniment-1980', 'esdeveniment-2001'])
  })

  it('amb més destacats que el màxim, mostra els primers de la cronologia', async () => {
    const anios = [1975, 1980, 1985, 1990, 1995, 2000, 2005, 2010]
    const slugs = await slugsSeleccion(anios.map((anio) => acontecimiento(anio, true)))

    expect(slugs).toEqual(anios.slice(0, 6).map((anio) => `esdeveniment-${anio}`))
  })

  it('sense cap destacat, mostra els més recents (fins al màxim) en ordre cronològic', async () => {
    const anios = [2010, 1975, 2020, 1980, 1990, 2000, 1985, 2005]
    const slugs = await slugsSeleccion(anios.map((anio) => acontecimiento(anio)))

    expect(slugs).toEqual(
      [1985, 1990, 2000, 2005, 2010, 2020].map((anio) => `esdeveniment-${anio}`),
    )
  })

  it('sense cap destacat i amb menys esdeveniments que el màxim, els mostra tots', async () => {
    expect(await slugsSeleccion([acontecimiento(1990), acontecimiento(1980)])).toEqual([
      'esdeveniment-1980',
      'esdeveniment-1990',
    ])
  })

  it('sense cap esdeveniment, la selecció és buida', async () => {
    expect(await slugsSeleccion([])).toEqual([])
  })

  it('amb un màxim de 0, la selecció és buida', async () => {
    expect(await slugsSeleccion([acontecimiento(1990)], 0)).toEqual([])
    expect(await slugsSeleccion([acontecimiento(1990, true)], 0)).toEqual([])
  })

  it('sense connexió, respon `sinConexion`', async () => {
    expect(await obtenerSeleccionDestacados(crearRepositorioSinConexion())).toEqual({
      tipo: 'sinConexion',
    })
  })

  it('si falla la consulta de tots els esdeveniments, respon `sinConexion`', async () => {
    const repositorio = crearRepositorioFalso()
    const original = repositorio.listarAcontecimientos.bind(repositorio)
    repositorio.listarAcontecimientos = async (filtro) =>
      filtro?.destacados === true ? original(filtro) : { tipo: 'sinConexion' }

    expect(await obtenerSeleccionDestacados(repositorio)).toEqual({ tipo: 'sinConexion' })
  })
})
