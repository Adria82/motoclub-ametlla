// Col·laboradors del club que es mostren al peu de la web pública.
//
// Són col·laboracions REALS: l'usuari ha confirmat les tres organitzacions,
// les descripcions i l'autorització per fer-ne servir el logotip. No s'hi ha
// d'afegir cap col·laborador ni cap enllaç sense aquesta confirmació (no
// s'inventen URL).
//
// De moment és una llista fixa al frontend. Quan el backend gestioni els
// col·laboradors, aquesta constant se substituirà per la resposta de l'API,
// amb la mateixa forma (`Colaborador`).
//
// Cada logotip té dues mides a `../recursos/`, totes dues a 2x de la mida
// màxima on es mostren i sense superar l'original:
// - `logotipo`: la del peu (`PiePublico.vue`), WebP sense pèrdua, perquè és
//   petita i el logotip hi ha de quedar nítid;
// - `logotipoGrande`: la del diàleg (`DialogoColaborador.vue`), WebP amb
//   pèrdua (qualitat 0,9), que només es carrega en obrir-lo.
// Es fan servir tal com són: només s'hi han retallat els marges buits.

import logotipoAjuntamentGrande from '../recursos/colaborador-ajuntament-grande.webp'
import logotipoAjuntament from '../recursos/colaborador-ajuntament.webp'
import logotipoAmetllaDolcaGrande from '../recursos/colaborador-ametlla-dolca-grande.webp'
import logotipoAmetllaDolca from '../recursos/colaborador-ametlla-dolca.webp'
import logotipoGasgasGrande from '../recursos/colaborador-gasgas-grande.webp'
import logotipoGasgas from '../recursos/colaborador-gasgas.webp'

/** Imatge d'un logotip amb les seves mides intrínseques en píxels. */
export interface ImagenLogotipo {
  readonly url: string
  readonly ancho: number
  readonly alto: number
}

/** Col·laborador del club, amb el seu logotip i la descripció de la col·laboració. */
export interface Colaborador {
  readonly id: string
  /** Clau d'i18n del nom de l'organització, que és també el text alternatiu del logotip. */
  readonly claveNombre: string
  /** Clau d'i18n de la descripció de la col·laboració. */
  readonly claveDescripcion: string
  /** Logotip del peu. */
  readonly logotipo: ImagenLogotipo
  /** Logotip del diàleg, més gran. */
  readonly logotipoGrande: ImagenLogotipo
}

/** Col·laboradors, en l'ordre en què es mostren. */
export const COLABORADORES: readonly Colaborador[] = [
  {
    id: 'ajuntament-ametlla',
    claveNombre: 'publica.pie.colaboradores.nombres.ajuntament',
    claveDescripcion: 'publica.pie.colaboradores.descripciones.ajuntament',
    logotipo: { url: logotipoAjuntament, ancho: 144, alto: 144 },
    logotipoGrande: { url: logotipoAjuntamentGrande, ancho: 360, alto: 360 },
  },
  {
    id: 'ametlla-dolca',
    claveNombre: 'publica.pie.colaboradores.nombres.ametllaDolca',
    claveDescripcion: 'publica.pie.colaboradores.descripciones.ametllaDolca',
    logotipo: { url: logotipoAmetllaDolca, ancho: 224, alto: 100 },
    logotipoGrande: { url: logotipoAmetllaDolcaGrande, ancho: 802, alto: 360 },
  },
  {
    id: 'gasgas',
    claveNombre: 'publica.pie.colaboradores.nombres.gasgas',
    claveDescripcion: 'publica.pie.colaboradores.descripciones.gasgas',
    logotipo: { url: logotipoGasgas, ancho: 224, alto: 135 },
    logotipoGrande: { url: logotipoGasgasGrande, ancho: 599, alto: 360 },
  },
]
