import { describe, expect, it } from 'vitest'

import {
  cumpleAA,
  hexARgb,
  luminanciaRelativa,
  mezclarColores,
  RATIO_MINIMO_AA,
  ratioContraste,
  rgbAHex,
} from '@/compartido/tema/contraste'

describe('contrast WCAG 2.x', () => {
  it('converteix hexadecimals curts i llargs en RGB', () => {
    expect(hexARgb('#fff')).toEqual({ r: 255, g: 255, b: 255 })
    expect(hexARgb('#C8102E')).toEqual({ r: 200, g: 16, b: 46 })
  })

  it('rebutja formats que no són hexadecimals', () => {
    expect(() => hexARgb('red')).toThrow()
    expect(() => hexARgb('#12345')).toThrow()
    expect(() => hexARgb('rgb(0, 0, 0)')).toThrow()
  })

  it('converteix RGB en hexadecimal en majúscules i amb arrodoniment', () => {
    expect(rgbAHex({ r: 0, g: 127.6, b: 255 })).toBe('#0080FF')
  })

  it('dona la luminància relativa de referència del negre, el blanc i els primaris', () => {
    expect(luminanciaRelativa('#000000')).toBe(0)
    expect(luminanciaRelativa('#FFFFFF')).toBeCloseTo(1, 10)
    expect(luminanciaRelativa('#FF0000')).toBeCloseTo(0.2126, 4)
    expect(luminanciaRelativa('#00FF00')).toBeCloseTo(0.7152, 4)
    expect(luminanciaRelativa('#0000FF')).toBeCloseTo(0.0722, 4)
  })

  it('dona 21:1 entre negre i blanc, i 1:1 entre colors iguals', () => {
    expect(ratioContraste('#000000', '#FFFFFF')).toBeCloseTo(21, 10)
    expect(ratioContraste('#FFFFFF', '#000000')).toBeCloseTo(21, 10)
    expect(ratioContraste('#777777', '#777777')).toBe(1)
  })

  it('coincideix amb valors coneguts', () => {
    // #767676 sobre blanc és el gris més clar que passa l'AA (4,54:1).
    expect(ratioContraste('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2)
    // #777777 ja no hi arriba (4,48:1).
    expect(ratioContraste('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2)
  })

  it("aplica el llindar de l'AA per a text normal", () => {
    expect(RATIO_MINIMO_AA).toBe(4.5)
    expect(cumpleAA(4.5)).toBe(true)
    expect(cumpleAA(4.49)).toBe(false)
  })

  it('compon un color amb opacitat sobre un fons', () => {
    expect(mezclarColores('#000000', '#FFFFFF', 0)).toBe('#FFFFFF')
    expect(mezclarColores('#000000', '#FFFFFF', 1)).toBe('#000000')
    expect(mezclarColores('#000000', '#FFFFFF', 0.5)).toBe('#808080')
  })
})
