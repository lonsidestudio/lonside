/**
 * Coopérative d'activité et d'emploi (CAE) qui porte et facture l'activité Lonside.
 *
 * VALEURS À REMPLIR par Kevin. Ne jamais inventer de données : tant qu'un champ
 * est vide, le bloc CAE n'est pas affiché en production.
 */
export const cae = {
  /** Nom de la coopérative, ex. tel qu'il figure au Kbis. */
  name: '',
  /** Forme juridique, ex. « SCOP SA à capital variable ». */
  legalForm: '',
  /** SIRET à 14 chiffres, tel qu'il doit apparaître (espaces compris). */
  siret: '',
  streetAddress: '',
  postalCode: '',
  addressLocality: '',
  addressCountry: 'France',
};

export type Cae = typeof cae;

const REQUIRED_FIELDS = ['name', 'legalForm', 'siret', 'streetAddress', 'postalCode', 'addressLocality'] as const;

export function missingCaeFields(data: Cae = cae): string[] {
  return REQUIRED_FIELDS.filter((field) => !data[field].trim());
}

export function isCaeConfigured(data: Cae = cae): boolean {
  return missingCaeFields(data).length === 0;
}
