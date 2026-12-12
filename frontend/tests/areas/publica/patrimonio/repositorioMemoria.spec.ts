// Comportament del repositori en memòria (base de la demostració i dels falsos).
import { describe, expect, it, vi } from 'vitest'

import { crearRepositorioEnMemoria } from '@/areas/publica/patrimonio/demo/repositorioMemoria'
import {
  AUTENTICIDADES,
  type Acontecimiento,
  type Autenticidad,
  type DatosPatrimonio,
  type ElementoMultimedia,
} from '@/areas/publica/patrimonio/tipos'

import { crearRepositorioFalso, crearRepositorioSinConexion } from '../../../utilidades/patrimonio'

function acontecimiento(slug: string, fecha: Acontecimiento['fecha']): Acontecimiento {
  return {
    id: `id-${slug}`,
    slug,
    titulo: `[DEMO] ${slug}`,
    tipo: 'hito',
    fecha,
    protagonistaIds: [],
    multimediaIds: [],
    fuenteIds: [],
  }
}

function elemento(autenticidad: Autenticidad): ElementoMultimedia {
  return {
    id: `id-${autenticidad}`,
    slug: `element-${autenticidad.toLowerCase()}`,
    titulo: `[DEMO] ${autenticidad}`,
    tipo: 'fotografia',
    textoAlternativo: '[DEMO] Marcador de posició.',
    autenticidad,
    procedencia: { estado: 'pendiente' },
    derechos: { estado: 'pendiente' },
    archivo: { url: '/marcador.svg', ancho: 800, alto: 600 },
  }
}

const VACIO: DatosPatrimonio = {
  acontecimientos: [],
  personas: [],
  lugares: [],
  fuentes: [],
  colecciones: [],
  multimedia: [],
}

describe('repositori en memòria', () => {
  it('amb la mateixa data, desempata pel slug (anterior i següent estables)', async () => {
    const mismaFecha = { anio: 1990, mes: 3, dia: 1, aproximada: false }
    const repositorio = crearRepositorioFalso({
      acontecimientos: [
        acontecimiento('c-tercer', mismaFecha),
        acontecimiento('a-primer', mismaFecha),
        acontecimiento('b-segon', { ...mismaFecha, aproximada: true }),
      ],
    })

    const lista = await repositorio.listarAcontecimientos()
    const ficha = await repositorio.obtenerAcontecimiento('b-segon')

    expect(lista.tipo === 'respuesta' && lista.datos.map(({ slug }) => slug)).toEqual([
      'a-primer',
      'b-segon',
      'c-tercer',
    ])
    expect(
      ficha.tipo === 'respuesta' && [ficha.datos.anterior?.slug, ficha.datos.siguiente?.slug],
    ).toEqual(['a-primer', 'c-tercer'])
  })

  it('carrega les dades una sola vegada', async () => {
    const cargar = vi.fn(async () => VACIO)
    const repositorio = crearRepositorioEnMemoria(cargar)

    await repositorio.listarAcontecimientos()
    await repositorio.listarColecciones()
    await repositorio.obtenerAcontecimiento('x')

    expect(cargar).toHaveBeenCalledTimes(1)
  })

  it('no carrega les dades fins a la primera consulta', () => {
    const cargar = vi.fn(async () => VACIO)
    crearRepositorioEnMemoria(cargar)

    expect(cargar).not.toHaveBeenCalled()
  })

  it('si les dades no es poden carregar, respon `sinConexion` i ho torna a provar després', async () => {
    const cargar = vi
      .fn<() => Promise<DatosPatrimonio>>()
      .mockRejectedValueOnce(new Error('Failed to fetch dynamically imported module'))
      .mockResolvedValue(VACIO)
    const repositorio = crearRepositorioEnMemoria(cargar)

    expect(await repositorio.listarAcontecimientos()).toEqual({ tipo: 'sinConexion' })
    expect(await repositorio.obtenerAcontecimiento('x')).toEqual({ tipo: 'noEncontrado' })
    expect(cargar).toHaveBeenCalledTimes(2)
  })

  it('consultes simultànies abans de la primera càrrega carreguen les dades una sola vegada', async () => {
    const cargar = vi.fn(async () => VACIO)
    const repositorio = crearRepositorioEnMemoria(cargar)

    await Promise.all([
      repositorio.listarAcontecimientos(),
      repositorio.listarColecciones(),
      repositorio.obtenerAcontecimiento('x'),
    ])

    expect(cargar).toHaveBeenCalledTimes(1)
  })

  it('si la càrrega falla amb consultes simultànies, totes responen `sinConexion` i la següent ho torna a provar', async () => {
    const cargar = vi
      .fn<() => Promise<DatosPatrimonio>>()
      .mockRejectedValueOnce(new Error('Failed to fetch dynamically imported module'))
      .mockResolvedValue(VACIO)
    const repositorio = crearRepositorioEnMemoria(cargar)

    const resultados = await Promise.all([
      repositorio.listarAcontecimientos(),
      repositorio.listarColecciones(),
      repositorio.obtenerAcontecimiento('x'),
    ])

    expect(resultados).toEqual([
      { tipo: 'sinConexion' },
      { tipo: 'sinConexion' },
      { tipo: 'sinConexion' },
    ])
    expect(cargar).toHaveBeenCalledTimes(1)
    expect(await repositorio.listarColecciones()).toEqual({ tipo: 'respuesta', datos: [] })
    expect(cargar).toHaveBeenCalledTimes(2)
  })

  it('retorna els elements dels tres estats d’autenticitat tal com són', async () => {
    // Les dades de demostració no fan servir `autentico` (`datosDemo.spec.ts`):
    // aquest cas, el que han de poder provar les pàgines, el cobreix un fals.
    const repositorio = crearRepositorioFalso({
      acontecimientos: [
        {
          ...acontecimiento('amb-tots-els-estats', { anio: 2000, aproximada: false }),
          multimediaIds: AUTENTICIDADES.map((autenticidad) => `id-${autenticidad}`),
        },
      ],
      multimedia: AUTENTICIDADES.map(elemento),
    })

    const ficha = await repositorio.obtenerAcontecimiento('amb-tots-els-estats')

    expect(ficha.tipo === 'respuesta' && ficha.datos.multimedia.map((m) => m.autenticidad)).toEqual(
      [...AUTENTICIDADES],
    )
  })

  it('ignora les referències a entitats que no existeixen', async () => {
    const repositorio = crearRepositorioFalso({
      acontecimientos: [
        {
          ...acontecimiento('amb-referencies-trencades', { anio: 2000, aproximada: false }),
          lugarId: 'no-existeix',
          protagonistaIds: ['no-existeix'],
          multimediaIds: ['no-existeix'],
        },
      ],
    })

    const ficha = await repositorio.obtenerAcontecimiento('amb-referencies-trencades')

    expect(ficha.tipo).toBe('respuesta')
    if (ficha.tipo !== 'respuesta') return
    expect(ficha.datos).not.toHaveProperty('lugar')
    expect(ficha.datos.protagonistas).toEqual([])
    expect(ficha.datos.multimedia).toEqual([])
  })

  it('el repositori sense connexió dels tests respon `sinConexion` a tot', async () => {
    const repositorio = crearRepositorioSinConexion()

    const resultados = await Promise.all([
      repositorio.listarAcontecimientos(),
      repositorio.listarDecadas(),
      repositorio.obtenerAcontecimiento('x'),
      repositorio.listarColecciones(),
      repositorio.obtenerColeccion('x'),
    ])

    expect(resultados.every(({ tipo }) => tipo === 'sinConexion')).toBe(true)
  })
})
