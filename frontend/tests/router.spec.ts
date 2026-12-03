import { describe, expect, it } from 'vitest'
import { createMemoryHistory } from 'vue-router'

import PaginaEstilo from '@/areas/gestion/paginas/PaginaEstilo.vue'
import PaginaGestion from '@/areas/gestion/paginas/PaginaGestion.vue'
import PaginaInicio from '@/areas/publica/paginas/PaginaInicio.vue'
import PaginaNoEncontrada from '@/areas/publica/paginas/PaginaNoEncontrada.vue'
import PaginaSocios from '@/areas/socios/paginas/PaginaSocios.vue'
import { crearEnrutador, sincronizarTituloDocumento } from '@/router'
import { crearI18nEstricto } from './utilidades/montar'

describe('enrutador', () => {
  it.each([
    ['/', 'inicio', PaginaInicio],
    ['/socios', 'socios', PaginaSocios],
    ['/gestion', 'gestion', PaginaGestion],
    ['/gestion/estilo', 'gestion-estilo', PaginaEstilo],
    ['/no-existeix', 'no-encontrada', PaginaNoEncontrada],
  ])('resol %s a la ruta %s amb càrrega diferida', async (ruta, nombre, pagina) => {
    const enrutador = crearEnrutador(createMemoryHistory())

    // Abans de navegar, el component de la ruta és una funció que l'importa
    // a demanda (lazy loading), no el component ja carregat.
    const componenteDiferido = enrutador.resolve(ruta).matched[0]?.components?.default
    expect(componenteDiferido).toBeTypeOf('function')
    expect(componenteDiferido).not.toBe(pagina)

    await enrutador.push(ruta)

    const activa = enrutador.currentRoute.value
    expect(activa.name).toBe(nombre)
    // En navegar, l'enrutador resol la importació i la pàgina és la que toca.
    const componente = activa.matched[0]?.components?.default
    expect(componente).toBe(pagina)
  })

  it('posa el títol traduït de la pàgina a la pestanya del navegador', async () => {
    const i18n = crearI18nEstricto()
    const enrutador = crearEnrutador(createMemoryHistory())
    sincronizarTituloDocumento(enrutador, (clave) => i18n.global.t(clave))

    await enrutador.push('/socios')

    expect(document.title).toBe("Àrea de socis · Moto Club l'Ametlla")
  })

  it('posa només el nom del club si la ruta no té clau de títol', async () => {
    const i18n = crearI18nEstricto()
    const enrutador = crearEnrutador(createMemoryHistory())
    enrutador.addRoute({ path: '/sense-titol', component: PaginaInicio })
    sincronizarTituloDocumento(enrutador, (clave) => i18n.global.t(clave))

    await enrutador.push('/sense-titol')

    expect(document.title).toBe("Moto Club l'Ametlla")
  })
})
