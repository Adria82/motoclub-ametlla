import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  CLAVE_PREFERENCIA_TEMA,
  guardarPreferenciaTema,
  leerPreferenciaTema,
  type AlmacenPreferencias,
} from '@/compartido/tema/preferencia'

/** Emmagatzematge en memòria per als tests. */
function crearAlmacen(inicial: Record<string, string> = {}): AlmacenPreferencias {
  const datos = new Map(Object.entries(inicial))
  return {
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => {
      datos.set(clave, valor)
    },
  }
}

/** Emmagatzematge que falla sempre (mode privat, galetes bloquejades…). */
const almacenQueFalla: AlmacenPreferencias = {
  getItem: () => {
    throw new DOMException('Bloquejat', 'SecurityError')
  },
  setItem: () => {
    throw new DOMException('Ple', 'QuotaExceededError')
  },
}

describe('preferència de tema', () => {
  it('fa servir la clau motoclub.tema', () => {
    expect(CLAVE_PREFERENCIA_TEMA).toBe('motoclub.tema')
  })

  it('retorna carbon si no hi ha cap preferència desada', () => {
    expect(leerPreferenciaTema(crearAlmacen())).toBe('carbon')
  })

  it.each(['carbon', 'papel'])('retorna el tema desat si és vàlid (%s)', (tema) => {
    expect(leerPreferenciaTema(crearAlmacen({ [CLAVE_PREFERENCIA_TEMA]: tema }))).toBe(tema)
  })

  it.each(['dark', 'light', 'system', 'PAPEL', '', '<script>'])(
    'retorna carbon si el valor desat no és un tema vàlid (%s)',
    (valor) => {
      expect(leerPreferenciaTema(crearAlmacen({ [CLAVE_PREFERENCIA_TEMA]: valor }))).toBe('carbon')
    },
  )

  it("retorna carbon si l'emmagatzematge falla o no existeix", () => {
    expect(leerPreferenciaTema(almacenQueFalla)).toBe('carbon')
    expect(leerPreferenciaTema(null)).toBe('carbon')
  })

  it('desa el tema i el torna a llegir', () => {
    const almacen = crearAlmacen()

    expect(guardarPreferenciaTema('papel', almacen)).toBe(true)

    expect(almacen.getItem(CLAVE_PREFERENCIA_TEMA)).toBe('papel')
    expect(leerPreferenciaTema(almacen)).toBe('papel')
  })

  it('no desa cap valor que no sigui un tema', () => {
    const almacen = crearAlmacen()

    // Una crida des de JavaScript sense tipus podria passar qualsevol valor.
    expect(guardarPreferenciaTema('dark' as never, almacen)).toBe(false)
    expect(almacen.getItem(CLAVE_PREFERENCIA_TEMA)).toBeNull()
  })

  it("retorna false si l'emmagatzematge falla o no existeix", () => {
    expect(guardarPreferenciaTema('papel', almacenQueFalla)).toBe(false)
    expect(guardarPreferenciaTema('papel', null)).toBe(false)
  })

  describe('amb el localStorage del navegador', () => {
    beforeEach(() => {
      localStorage.clear()
    })

    afterEach(() => {
      localStorage.clear()
    })

    it('fa servir el localStorage per defecte', () => {
      guardarPreferenciaTema('papel')

      expect(localStorage.getItem(CLAVE_PREFERENCIA_TEMA)).toBe('papel')
      expect(leerPreferenciaTema()).toBe('papel')
    })

    it('retorna carbon si accedir al localStorage llança una excepció', () => {
      const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('Bloquejat', 'SecurityError')
        },
      })
      try {
        expect(leerPreferenciaTema()).toBe('carbon')
        expect(guardarPreferenciaTema('papel')).toBe(false)
      } finally {
        if (original) Object.defineProperty(globalThis, 'localStorage', original)
      }
    })
  })
})
