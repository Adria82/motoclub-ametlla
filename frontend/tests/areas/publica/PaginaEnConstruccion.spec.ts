import { describe, expect, it } from 'vitest'

import { montarAplicacion } from '../../utilidades/montar'

describe('PaginaEnConstruccion', () => {
  it.each([
    ['/historia', 'La nostra història'],
    ['/actividades', 'Activitats'],
    ['/hazte-socio', 'Fes-te soci'],
    ['/actualidad', 'Actualitat'],
    ['/comparte-recuerdos', 'Comparteix els teus records'],
  ])('a %s mostra el títol de la ruta i el missatge «en construcció»', async (ruta, titulo) => {
    const { envoltorio } = await montarAplicacion(ruta)
    const principal = envoltorio.get('main')

    expect(principal.get('h1').text()).toBe(titulo)
    expect(principal.text()).toContain('Aquesta secció està en construcció.')
    expect(principal.get('a').attributes('href')).toBe('/')
  })
})
