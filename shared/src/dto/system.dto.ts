import { DocumentType } from '../constants/document-types';

export interface CreateSystemDto {
  name: string;
  slug: string;
  description?: string;
  responsible: {
    documentType: DocumentType;
    documentNumber: string;
    firstName: string;
    lastName: string;
    motherLastName: string;
  };
  developerId?: number;
}

export interface UpdateSystemDto {
  name?: string;
  description?: string;
  isActive?: boolean;
}
