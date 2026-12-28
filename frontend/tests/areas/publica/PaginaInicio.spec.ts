// Pàgina d'inici: seccions, enllaços, jerarquia de títols, selecció de
// l'arxiu i dades de demostració.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { VThemeProvider } from 'vuetify/components'

import AccesosDestacados from '@/areas/publica/componentes/AccesosDestacados.vue'
import PaginaInicio from '@/areas/publica/paginas/PaginaInicio.vue'
import { cargarDatosDemo } from '@/areas/publica/patrimonio/demo/repositorioDemo'
import { rutaFichaAcontecimiento } from '@/areas/publica/patrimonio/enlaces'
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'
import type { Acontecimiento } from '@/areas/publica/patrimonio/tipos'

import { montarAplicacion, montarConConectores } from '../../utilidades/montar'
import { crearRepositorioFalso, crearRepositorioSinConexion } from '../../utilidades/patrimonio'

function acontecimiento(
  slug: string,
  fecha: Acontecimiento['fecha'],
  destacado?: boolean,
): Acontecimiento {
  return {
    id: `id-${slug}`,
    slug,
    titulo: `[DEMO] Títol ${slug}`,
    tipo: 'hito',
    fecha,
    protagonistaIds: [],
    multimediaIds: [],
    fuenteIds: [],
    ...(destacado !== undefined && { destacado }),
  }
}

/** Font del component dels accessos destacats, per comprovar-ne els estils. */
const ACCESOS_DESTACADOS = readFileSync(
  resolve(import.meta.dirname, '../../../src/areas/publica/componentes/AccesosDestacados.vue'),
  'utf-8',
)

/** Carpeta de les il·lustracions recreades de la pàgina d'inici. */
const RECURSOS = resolve(import.meta.dirname, '../../../src/areas/publica/recursos')

/**
 * Mides reals (amplada i alçada) d'un WebP de `RECURSOS`, llegides de la
 * capçalera `VP8X` (la que escriu el navegador en convertir-los).
 */
function medidasWebp(nombre: string): [string, string] {
  const datos = readFileSync(resolve(RECURSOS, nombre))
  expect(datos.toString('ascii', 12, 16)).toBe('VP8X')
  return [String(datos.readUIntLE(24, 3) + 1), String(datos.readUIntLE(27, 3) + 1)]
}

/** Nom del fitxer (sense el hash del build ni la consulta) d'un `src`. */
function nombreRecurso(src: string | undefined): string {
  return (src ?? '').split('/').pop()!.split('?')[0]!
}

/** Munta la pàgina i espera que la selecció de l'arxiu s'hagi carregat. */
async function montarPagina(
  repositorioPatrimonio: RepositorioPatrimonio = crearRepositorioFalso(),
) {
  const pagina = montarConConectores(PaginaInicio, { repositorioPatrimonio })
  await flushPromises()
  return pagina
}

/** Text normalitzat (espais simples) d'un element. */
function texto(elemento: { text(): string }): string {
  return elemento.text().replace(/\s+/g, ' ').trim()
}

function hrefs(elementos: { attributes(nombre: string): string | undefined }[]): string[] {
  return elementos.map((elemento) => elemento.attributes('href') ?? '')
}

/** Secció identificada pel seu títol (`aria-labelledby`). */
function seccion(pagina: VueWrapper, idTitulo: string) {
  return pagina.get(`section[aria-labelledby="${idTitulo}"]`)
}

describe('PaginaInicio: estructura', () => {
  it('té un sol h1, amb el títol de la portada', async () => {
    const pagina = await montarPagina()

    const titulos = pagina.findAll('h1')
    expect(titulos).toHaveLength(1)
    expect(texto(titulos[0]!)).toBe('50 anys de passió per la moto')
  })

  it('mostra les seccions en ordre, cadascuna amb el seu títol', async () => {
    const pagina = await montarPagina()

    const secciones = pagina.findAll('section[aria-labelledby]')
    const titulos = secciones.map((s) => texto(pagina.get(`#${s.attributes('aria-labelledby')}`)))
    expect(titulos).toEqual([
      '50 anys de passió per la moto',
      'Accessos destacats',
      'La memòria del club',
      'Properes activitats',
      'Notícies',
      'Participa',
    ])
  })

  it('no salta cap nivell de títol (h1 → h2 → h3)', async () => {
    const pagina = await montarPagina(
      crearRepositorioFalso({
        acontecimientos: [acontecimiento('a', { anio: 1980, aproximada: false }, true)],
      }),
    )

    const niveles = pagina
      .findAll('h1, h2, h3, h4, h5, h6')
      .map((titulo) => Number(titulo.element.tagName.slice(1)))
    expect(niveles[0]).toBe(1)
    const saltos = niveles.filter((nivel, i) => i > 0 && nivel > niveles[i - 1]! + 1)
    expect(saltos).toEqual([])
    // Cada secció té un h2 (els accessos, només per als lectors de pantalla).
    expect(niveles.filter((nivel) => nivel === 2)).toHaveLength(5)
  })

  it('el contenidor de la pàgina porta la textura del tema actiu (carbó per defecte)', async () => {
    const pagina = await montarPagina()

    // Un sol mosaic per a la portada i les seccions sobre el fons: la
    // portada no en pinta cap de propi (es tallaria el mosaic).
    expect(pagina.classes()).toContain('textura-grafito')
    expect(pagina.element.querySelectorAll('.textura-grafito')).toHaveLength(0)
  })

  it('cap secció no és un `main` (el posa la maquetació)', async () => {
    const pagina = await montarPagina()

    expect(pagina.findAll('main')).toHaveLength(0)
  })
})

describe('PaginaInicio: portada i accessos', () => {
  it('la portada mostra el lema i les crides a la història i a fer-se soci', async () => {
    const pagina = await montarPagina()
    const portada = seccion(pagina, 'portada-inicio-titulo')

    expect(portada.text()).toContain("Des de 1975 · L'Ametlla del Vallès")
    expect(portada.text()).toContain('Trial Indoor')
    const historia = portada.get('[data-prueba="portada-historia"]')
    const socio = portada.get('[data-prueba="portada-hazte-socio"]')
    expect([historia.attributes('href'), texto(historia)]).toEqual([
      '/historia',
      'Descobreix la nostra història',
    ])
    expect([socio.attributes('href'), texto(socio)]).toEqual(['/hazte-socio', 'Fes-te soci'])
  })

  it('la portada porta la vinyeta i les brotxades decoratives, sense cap element afegit', async () => {
    const pagina = await montarPagina()
    const portada = seccion(pagina, 'portada-inicio-titulo')

    expect(portada.classes()).toEqual(expect.arrayContaining(['vineta-carbon', 'brochazos-rojos']))
    // Les brotxades són un pseudoelement (`::before`): l'única imatge de la
    // portada és la il·lustració.
    expect(portada.findAll('img')).toHaveLength(1)
    expect(portada.get('img').element.closest('[data-prueba="portada-imagen"]')).not.toBeNull()
  })

  it('la imatge de la portada és la il·lustració recreada, no un marcador de posició', async () => {
    const pagina = await montarPagina()
    const imagen = seccion(pagina, 'portada-inicio-titulo').get(
      '[data-prueba="portada-imagen"] img',
    )

    expect(imagen.attributes('src')).toContain('portada-recreacion-piloto-800')
    expect(imagen.attributes('src')).not.toContain('marcador')
    expect(imagen.attributes('srcset')).toMatch(
      /portada-recreacion-piloto-800[^,]* 800w, [^,]*portada-recreacion-piloto-1600[^,]* 1600w$/,
    )
    expect(imagen.attributes('sizes')).toBeTruthy()
    expect([imagen.attributes('width'), imagen.attributes('height')]).toEqual(['1600', '900'])
    expect(imagen.attributes('fetchpriority')).toBe('high')
  })

  it('la il·lustració es presenta com a recreació, al peu visible i al text alternatiu', async () => {
    const pagina = await montarPagina()
    const figura = seccion(pagina, 'portada-inicio-titulo').get('[data-prueba="portada-imagen"]')

    expect(figura.element.tagName).toBe('FIGURE')
    const peu = figura.get('figcaption')
    expect(peu.attributes('data-prueba')).toBe('portada-credito-recreacion')
    expect(texto(peu)).toBe("Il·lustració recreada amb IA. No és una fotografia d'època.")
    // Text secundari del tema: el contrast és el comprovat per a tots dos temes.
    expect(peu.classes()).toContain('text-medium-emphasis')
    expect(figura.get('img').attributes('alt')).toMatch(/^Il·lustració recreada /)
  })

  it("el gra de guix és dins l'h1, no a l'h1 (retallaria el contorn de focus)", async () => {
    const pagina = await montarPagina()
    const titulo = pagina.get('h1')

    expect(titulo.classes()).not.toContain('grano-tiza')
    const grano = pagina.findAll('.grano-tiza')
    expect(grano).toHaveLength(1)
    expect(titulo.element.contains(grano[0]!.element)).toBe(true)
    expect(grano[0]!.element).not.toBe(titulo.element)
  })

  it('el lema porta la lletra de pinzell i el destacat va en acento', async () => {
    const pagina = await montarPagina()
    const lema = pagina.get('h1 .portada-inicio__lema')
    const destacado = lema.get('.portada-inicio__destacado')

    expect(lema.classes()).toContain('texto-pincel')
    expect(destacado.classes()).toContain('text-acento')
    expect(texto(destacado)).toBe('de passió')
  })

  it('té quatre accessos destacats, enllaçats amb el títol com a nom', async () => {
    const pagina = await montarPagina()
    const accesos = pagina.findAll('[data-prueba="acceso-destacado"]')

    expect(accesos).toHaveLength(4)
    const enlaces = accesos.map((acceso) => acceso.get('h3 a'))
    expect(hrefs(enlaces)).toEqual(['/historia', '/actividades', '/hazte-socio', '/socios'])
    expect(enlaces.map(texto)).toEqual([
      'La nostra història',
      'Activitats',
      'Fes-te soci',
      'Àrea de socis',
    ])
    // Cada accés té una línia descriptiva.
    expect(accesos.every((acceso) => acceso.find('p').text().length > 0)).toBe(true)
  })

  it.each([
    // Tema fosc: icona gran en la tinta del text (blanc trencat), com a la maqueta.
    ['carbon', 'on-background', 'text-acento'],
    // Tema clar: icona gran en `acento`.
    ['papel', 'text-acento', 'on-background'],
  ] as const)(
    'amb el tema %s, la icona gran porta %s i la fletxa, sempre acento',
    async (temaInicial, claseIcono, claseNoIcono) => {
      const pagina = montarConConectores(PaginaInicio, {
        temaInicial,
        repositorioPatrimonio: crearRepositorioFalso(),
      })
      await flushPromises()
      const accesos = pagina.findAll('[data-prueba="acceso-destacado"]')

      expect(accesos).toHaveLength(4)
      for (const acceso of accesos) {
        const icono = acceso.get('[data-prueba="acceso-icono"]')
        expect(icono.classes()).toContain(claseIcono)
        expect(icono.classes()).not.toContain(claseNoIcono)
        expect(acceso.get('[data-prueba="acceso-flecha"]').classes()).toContain('text-acento')
      }
    },
  )

  it('en canviar el tema global de carbon a papel, la icona gran passa a acento', async () => {
    const pagina = montarConConectores(PaginaInicio, {
      temaInicial: 'carbon',
      repositorioPatrimonio: crearRepositorioFalso(),
    })
    await flushPromises()
    const clasesIconos = () =>
      pagina.findAll('[data-prueba="acceso-icono"]').map((icono) => icono.classes())

    expect(clasesIconos()).toHaveLength(4)
    expect(clasesIconos().every((clases) => clases.includes('on-background'))).toBe(true)

    // Com ho fa `ConmutadorTema`.
    pagina.vm.$vuetify.theme.change('papel')
    await flushPromises()

    for (const clases of clasesIconos()) {
      expect(clases).toContain('text-acento')
      expect(clases).not.toContain('on-background')
    }
  })

  it('dins un v-theme-provider papel, la icona gran va en acento encara que el tema global sigui carbon', async () => {
    const Envoltorio = () => h(VThemeProvider, { theme: 'papel' }, () => h(AccesosDestacados))
    const pagina = montarConConectores(Envoltorio, { temaInicial: 'carbon' })
    await flushPromises()
    const iconos = pagina.findAll('[data-prueba="acceso-icono"]')

    expect(iconos).toHaveLength(4)
    for (const icono of iconos) {
      expect(icono.classes()).toContain('text-acento')
      expect(icono.classes()).not.toContain('on-background')
    }
  })

  it('la franja dels accessos és sobre el fons del tema, amb la textura del contenidor', async () => {
    const pagina = await montarPagina()
    const accesos = seccion(pagina, 'accesos-destacados-titulo')

    // Sense fons propi (cap `bg-*`) ni una segona textura: es veu el mosaic
    // continu del contenidor, com a la portada.
    const conFondo = [accesos, ...accesos.findAll('*')].filter((elemento) =>
      elemento.classes().some((clase) => clase.startsWith('bg-') || clase.startsWith('textura-')),
    )
    expect(conFondo).toEqual([])
  })

  it('una línia fina separa els accessos de la portada, amb el token del text del fons', () => {
    const estilos = ACCESOS_DESTACADOS.slice(ACCESOS_DESTACADOS.indexOf('<style'))
    const lista = /\.accesos-destacados__lista\s*\{([^}]*)\}/.exec(estilos)?.[1] ?? ''

    expect(lista).toMatch(
      /border-top:\s*1px\s+solid\s+rgba\(var\(--v-theme-on-background\),\s*0?\.16\)/,
    )
    // Les línies de la franja segueixen el fons de la pàgina, no la superfície.
    expect(estilos).not.toContain('--v-theme-on-surface')
  })
})

describe("PaginaInicio: introducció a l'arxiu", () => {
  it("enllaça a l'arxiu", async () => {
    const pagina = await montarPagina()

    const explorar = pagina.get('[data-prueba="archivo-explorar"]')
    expect([explorar.attributes('href'), texto(explorar)]).toEqual(['/historia', "Explora l'arxiu"])
  })

  it('titula la selecció amb un text vàlid tant per als destacats com per als més recents', async () => {
    const pagina = await montarPagina()

    const seccion = pagina.get('[data-prueba="archivo-estado"]').element.parentElement!
    expect(seccion.querySelector('h3')?.textContent?.trim()).toBe("Una selecció de l'arxiu")
  })

  it('mostra els destacats en ordre cronològic, amb l’any i enllaçats a la fitxa', async () => {
    const pagina = await montarPagina(
      crearRepositorioFalso({
        acontecimientos: [
          acontecimiento('no-destacat', { anio: 2020, aproximada: false }),
          acontecimiento(
            'destacat-recent',
            { anio: 2003, mes: 6, dia: 1, aproximada: false },
            true,
          ),
          acontecimiento('destacat-antic', { anio: 1977, aproximada: true }, true),
        ],
      }),
    )

    const hitos = pagina.findAll('[data-prueba="archivo-destacado"]')
    expect(hitos.map(texto)).toEqual([
      'cap al 1977 [DEMO] Títol destacat-antic',
      '2003 [DEMO] Títol destacat-recent',
    ])
    expect(hrefs(hitos.map((hito) => hito.get('a')))).toEqual([
      rutaFichaAcontecimiento('destacat-antic'),
      rutaFichaAcontecimiento('destacat-recent'),
    ])
    // Una data aproximada no té `datetime`: no s'hi marca cap precisió que no té.
    expect(hitos[0]!.find('time').exists()).toBe(false)
    expect(hitos[1]!.get('time').attributes('datetime')).toBe('2003')
    expect(pagina.get('[data-prueba="archivo-estado"]').text()).toBe('')
  })

  it('sense cap destacat, mostra els més recents (fins a 6) en ordre cronològic', async () => {
    const anios = [1975, 1980, 1985, 1990, 1995, 2000, 2005, 2010]
    const pagina = await montarPagina(
      crearRepositorioFalso({
        acontecimientos: anios.map((anio) =>
          acontecimiento(`any-${anio}`, { anio, aproximada: false }),
        ),
      }),
    )

    const hitos = pagina.findAll('[data-prueba="archivo-destacado"]')
    expect(hitos.map((hito) => hito.get('time').text())).toEqual([
      '1985',
      '1990',
      '1995',
      '2000',
      '2005',
      '2010',
    ])
  })

  it('amb les dades de demostració, mostra els destacats il·lustratius del repositori (no la cronologia de la maqueta)', async () => {
    const pagina = montarConConectores(PaginaInicio)
    // El repositori de demostració carrega els JSON amb `import()` diferit.
    await vi.waitFor(() => {
      expect(pagina.findAll('[data-prueba="archivo-destacado"]').length).toBeGreaterThan(0)
    })

    // Els destacats de les dades de demostració, en ordre cronològic (cada un
    // és d'una dècada diferent: n'hi ha prou amb l'any per ordenar-los).
    const destacados = (await cargarDatosDemo()).acontecimientos
      .filter(({ destacado }) => destacado === true)
      .sort((a, b) => a.fecha.anio - b.fecha.anio)
    const anios = destacados.map(({ fecha }) =>
      fecha.aproximada ? `cap al ${fecha.anio}` : String(fecha.anio),
    )

    const hitos = pagina.findAll('[data-prueba="archivo-destacado"]')
    expect(hitos.length).toBeLessThanOrEqual(6)
    expect(hitos).toHaveLength(destacados.length)
    expect(hitos.map((hito) => texto(hito.get('a')))).toEqual(
      destacados.map(({ titulo }, indice) => `${anios[indice]} ${titulo}`),
    )
    expect(hitos.map((hito) => hito.get('.introduccion-archivo__anio').text())).toEqual(anios)
    // Els destacats són contingut il·lustratiu (sense `[DEMO]`).
    expect(hitos.filter((hito) => hito.text().includes('[DEMO]'))).toEqual([])
  })

  it('mentre carrega, ho anuncia en una regió d’estat', async () => {
    const pagina = montarConConectores(PaginaInicio, {
      repositorioPatrimonio: crearRepositorioFalso(),
    })

    const estado = pagina.get('[data-prueba="archivo-estado"]')
    expect(estado.attributes('role')).toBe('status')
    expect(estado.attributes('aria-live')).toBe('polite')
    expect(estado.text()).toBe('Carregant els esdeveniments…')
    await flushPromises()
  })

  it('sense connexió, ho anuncia en una regió d’estat (sense `role="alert"`)', async () => {
    const pagina = await montarPagina(crearRepositorioSinConexion())

    const estado = pagina.get('[data-prueba="archivo-estado"]')
    expect(estado.attributes('role')).toBe('status')
    expect(estado.attributes('aria-live')).toBe('polite')
    expect(estado.text()).toBe(
      "No s'han pogut carregar els esdeveniments. Torna-ho a provar més tard.",
    )
    expect(pagina.findAll('[data-prueba="archivo-destacado"]')).toHaveLength(0)
    expect(pagina.findAll('[role="alert"]')).toHaveLength(0)
    expect(pagina.findAll('.v-alert')).toHaveLength(0)
  })

  it('el collage mostra les dues il·lustracions recreades, no marcadors de posició, amb les seves mides reals', async () => {
    const pagina = await montarPagina()
    const imagenes = pagina.get('[data-prueba="archivo-collage"]').findAll('img')

    expect(imagenes.map((imagen) => nombreRecurso(imagen.attributes('src')))).toEqual([
      'archivo-recreacion-origenes.webp',
      'archivo-recreacion-trial-indoor.webp',
    ])
    for (const imagen of imagenes) {
      const nombre = nombreRecurso(imagen.attributes('src'))
      expect([imagen.attributes('width'), imagen.attributes('height')]).toEqual(medidasWebp(nombre))
    }
  })

  it('el collage es presenta com a recreació, amb un peu visible i els textos alternatius', async () => {
    const pagina = await montarPagina()
    const collage = pagina.get('[data-prueba="archivo-collage"]')

    expect(collage.element.tagName).toBe('FIGURE')
    // Les il·lustracions són informatives: el collage no s'amaga als lectors de pantalla.
    expect(collage.attributes('aria-hidden')).toBeUndefined()
    const peu = collage.get('figcaption')
    expect(peu.attributes('data-prueba')).toBe('archivo-credito-recreacion')
    expect(texto(peu)).toBe(
      "Recreacions amb IA. No són material de l'arxiu del club ni representen persones, llocs o fets reals.",
    )
    // Text secundari del tema `papel`: el contrast és el comprovat per al tema.
    expect(peu.classes()).toContain('text-medium-emphasis')
    for (const imagen of collage.findAll('img')) {
      expect(imagen.attributes('alt')).toMatch(/^Il·lustració recreada /)
      expect(imagen.attributes('alt')).not.toMatch(/fotografia/i)
    }
  })

  it('sense cap esdeveniment, ho diu', async () => {
    const pagina = await montarPagina(crearRepositorioFalso())

    expect(pagina.get('[data-prueba="archivo-estado"]').text()).toBe(
      "Encara no hi ha cap esdeveniment a l'arxiu.",
    )
    expect(pagina.findAll('ol')).toHaveLength(0)
  })
})

describe('PaginaInicio: activitats i notícies de demostració', () => {
  it('les activitats porten [DEMO], la data en català i cap enllaç propi', async () => {
    const pagina = await montarPagina()
    const actividades = seccion(pagina, 'proximas-actividades-titulo')
    const tarjetas = actividades.findAll('[data-prueba="actividad"]')

    expect(tarjetas).toHaveLength(3)
    for (const tarjeta of tarjetas) {
      expect(tarjeta.get('h3').text()).toMatch(/^\[DEMO\] /)
      expect(texto(tarjeta)).toContain('Lloc: [DEMO] ')
      expect(tarjeta.findAll('a')).toHaveLength(0)
    }
    const primera = tarjetas[0]!.get('time')
    expect(primera.attributes('datetime')).toBe('2027-03-14')
    expect(primera.text()).toBe('diumenge, 14 de març del 2027')
    expect(actividades.text()).toContain('[DEMO] Activitats de demostració')
  })

  it('cada activitat mostra una il·lustració recreada diferent, no un marcador de posició', async () => {
    const pagina = await montarPagina()
    const tarjetas = seccion(pagina, 'proximas-actividades-titulo').findAll(
      '[data-prueba="actividad"]',
    )
    const imagenes = tarjetas.map((tarjeta) => tarjeta.get('img'))

    expect(imagenes.map((imagen) => nombreRecurso(imagen.attributes('src')))).toEqual([
      'actividad-recreacion-trial.webp',
      'actividad-recreacion-trial-indoor.webp',
      'actividad-recreacion-motos-clasicas.webp',
    ])
    for (const imagen of imagenes) {
      const nombre = nombreRecurso(imagen.attributes('src'))
      expect([imagen.attributes('width'), imagen.attributes('height')]).toEqual(medidasWebp(nombre))
      expect(imagen.attributes('alt')).toMatch(/^Il·lustració recreada /)
    }
    expect(new Set(imagenes.map((imagen) => imagen.attributes('alt'))).size).toBe(3)
  })

  it('un avís visible diu que les imatges de les activitats són recreacions amb IA', async () => {
    const pagina = await montarPagina()
    const aviso = seccion(pagina, 'proximas-actividades-titulo').get(
      '[data-prueba="actividades-aviso-recreacion"]',
    )

    expect(texto(aviso)).toBe(
      'Les imatges són il·lustracions recreades amb IA: no són fotografies de les activitats.',
    )
    expect(aviso.classes()).toContain('text-medium-emphasis')
  })

  it('les activitats enllacen al calendari complet', async () => {
    const pagina = await montarPagina()
    const enlace = seccion(pagina, 'proximas-actividades-titulo').get(
      '[data-prueba="enlace-seccion"]',
    )

    expect([enlace.attributes('href'), texto(enlace)]).toEqual([
      '/actividades',
      'Veure calendari complet',
    ])
  })

  it('les notícies porten [DEMO], la data i cap enllaç propi', async () => {
    const pagina = await montarPagina()
    const noticias = seccion(pagina, 'noticias-inicio-titulo')
    const tarjetas = noticias.findAll('[data-prueba="noticia"]')

    expect(tarjetas).toHaveLength(3)
    for (const tarjeta of tarjetas) {
      expect(tarjeta.get('h3').text()).toMatch(/^\[DEMO\] /)
      expect(tarjeta.get('time').attributes('datetime')).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(tarjeta.findAll('a')).toHaveLength(0)
    }
    expect(noticias.text()).toContain('[DEMO] Notícies de demostració')
  })

  it('les notícies enllacen a totes les notícies', async () => {
    const pagina = await montarPagina()
    const enlace = seccion(pagina, 'noticias-inicio-titulo').get('[data-prueba="enlace-seccion"]')

    expect([enlace.attributes('href'), texto(enlace)]).toEqual([
      '/actualidad',
      'Totes les notícies',
    ])
  })
})

describe('PaginaInicio: invitacions', () => {
  it.each([
    ['socio', '/hazte-socio', 'Fes-te soci'],
    ['recuerdos', '/comparte-recuerdos', 'Comparteix records'],
  ])('la invitació %s enllaça a %s', async (id, ruta, accion) => {
    const pagina = await montarPagina()
    const invitacion = pagina.get(`[data-prueba="invitacion-${id}"]`)

    expect(invitacion.find('h3').exists()).toBe(true)
    const enlace = invitacion.get('a')
    expect([enlace.attributes('href'), texto(enlace)]).toEqual([ruta, accion])
  })
})

describe('PaginaInicio: imatges', () => {
  it('totes les imatges són il·lustracions recreades amb mides, text alternatiu i, fora de la portada, càrrega en diferit', async () => {
    const pagina = await montarPagina()
    const portada = seccion(pagina, 'portada-inicio-titulo')

    const imagenes = pagina.findAll('img')
    expect(imagenes.length).toBeGreaterThan(1)
    for (const imagen of imagenes) {
      expect(imagen.attributes('width')).toMatch(/^\d+$/)
      expect(imagen.attributes('height')).toMatch(/^\d+$/)
      const enPortada = portada.element.contains(imagen.element)
      // Cap marcador de posició: totes són il·lustracions recreades i
      // informatives (vegeu els tests de cada secció).
      expect(imagen.attributes('src')).not.toContain('marcador')
      expect(imagen.attributes('alt')).toMatch(/^Il·lustració recreada /)
      expect(imagen.attributes('loading')).toBe(enPortada ? undefined : 'lazy')
      expect(imagen.attributes('decoding')).toBe(enPortada ? undefined : 'async')
    }
  })
})

describe("PaginaInicio dins de l'aplicació", () => {
  it('té un sol main, amb un sol h1, i el títol de la ruta és «Inici»', async () => {
    const { envoltorio, enrutador } = await montarAplicacion('/', {
      repositorioPatrimonio: crearRepositorioFalso(),
    })

    expect(envoltorio.findAll('main')).toHaveLength(1)
    expect(envoltorio.get('main').findAll('h1')).toHaveLength(1)
    expect(enrutador.currentRoute.value.meta.claveTitulo).toBe('publica.titulo')
  })
})
