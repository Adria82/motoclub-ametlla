import { afterEach, describe, expect, it } from 'vitest'
import { createMemoryHistory, START_LOCATION, type RouteLocationNormalized } from 'vue-router'

import {
  CLAVE_TITULO_POR_DEFECTO,
  claveTituloDeRuta,
  enfocarContenidoPrincipal,
  enfocarTituloPrincipal,
  esCambioDePagina,
  ID_CONTENIDO_PRINCIPAL,
} from '@/compartido/accesibilidad/navegacion'
import { crearEnrutador } from '@/router'

/** Posa al document un `main` amb el contingut indicat. */
function crearPrincipal(html: string): HTMLElement {
  const principal = document.createElement('main')
  principal.id = ID_CONTENIDO_PRINCIPAL
  principal.innerHTML = html
  document.body.appendChild(principal)
  return principal
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('enfocarTituloPrincipal', () => {
  it("enfoca el primer h1 del contingut principal sense afegir-lo a l'ordre de tabulació", () => {
    crearPrincipal('<p>abans</p><h1>Títol</h1><h1>Un altre</h1>')

    const enfocado = enfocarTituloPrincipal()

    expect(enfocado?.textContent).toBe('Títol')
    expect(document.activeElement).toBe(enfocado)
    expect(enfocado?.getAttribute('tabindex')).toBe('-1')
  })

  it('no té en compte els h1 de fora del contingut principal', () => {
    document.body.insertAdjacentHTML('afterbegin', '<h1>Fora</h1>')
    const principal = crearPrincipal('<h1>Dins</h1>')

    expect(enfocarTituloPrincipal()).toBe(principal.querySelector('h1'))
  })

  it('si la pàgina no té h1, enfoca el contingut principal', () => {
    const principal = crearPrincipal('<h2>Secció</h2>')

    expect(enfocarTituloPrincipal()).toBe(principal)
    expect(document.activeElement).toBe(principal)
  })

  it('no fa res si no hi ha contingut principal', () => {
    expect(enfocarTituloPrincipal()).toBeNull()
    expect(enfocarContenidoPrincipal()).toBeNull()
  })
})

describe('esCambioDePagina', () => {
  const enrutador = crearEnrutador(createMemoryHistory())
  const ruta = (adreca: string) => enrutador.resolve(adreca) as RouteLocationNormalized

  it('no ho és a la càrrega inicial', () => {
    expect(esCambioDePagina(ruta('/'), START_LOCATION)).toBe(false)
  })

  it('ho és si canvia el camí', () => {
    expect(esCambioDePagina(ruta('/historia'), ruta('/'))).toBe(true)
  })

  it("no ho és si només canvien la consulta o l'ancoratge", () => {
    expect(esCambioDePagina(ruta('/historia#x'), ruta('/historia'))).toBe(false)
    expect(esCambioDePagina(ruta('/historia?pagina=2'), ruta('/historia'))).toBe(false)
  })
})

describe('claveTituloDeRuta', () => {
  it('retorna la clau `meta.claveTitulo` de la ruta', () => {
    expect(claveTituloDeRuta({ meta: { claveTitulo: 'publica.historia.titulo' } })).toBe(
      'publica.historia.titulo',
    )
  })

  it("retorna el nom de l'aplicació si la ruta no declara cap títol", () => {
    expect(CLAVE_TITULO_POR_DEFECTO).toBe('aplicacion.nombre')
    expect(claveTituloDeRuta({ meta: {} })).toBe(CLAVE_TITULO_POR_DEFECTO)
  })

  it("coincideix amb el títol de les rutes reals de l'enrutador", () => {
    const enrutador = crearEnrutador(createMemoryHistory())

    expect(claveTituloDeRuta(enrutador.resolve('/actividades'))).toBe('publica.actividades.titulo')
  })
})
