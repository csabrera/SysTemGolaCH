export enum DocumentType {
  DNI = 'DNI',
  CE = 'CE',
  PASAPORTE = 'PASAPORTE',
}

export const DOCUMENT_VALIDATION = {
  [DocumentType.DNI]: {
    minLength: 8,
    maxLength: 8,
    pattern: /^\d{8}$/,
    description: 'DNI: 8 digitos numericos',
  },
  [DocumentType.CE]: {
    minLength: 1,
    maxLength: 12,
    pattern: /^[a-zA-Z0-9]{1,12}$/,
    description: 'CE: hasta 12 caracteres alfanumericos',
  },
  [DocumentType.PASAPORTE]: {
    minLength: 1,
    maxLength: 12,
    pattern: /^[a-zA-Z0-9]{1,12}$/,
    description: 'Pasaporte: hasta 12 caracteres alfanumericos',
  },
} as const;
