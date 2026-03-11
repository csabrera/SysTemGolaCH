import { DocumentType } from '../constants/document-types';

export interface CreateDeveloperDto {
  documentType: DocumentType;
  documentNumber: string;
  firstName: string;
  lastName: string;
  motherLastName: string;
}

export interface UpdateDeveloperDto {
  firstName?: string;
  lastName?: string;
  motherLastName?: string;
  phone?: string;
  email?: string;
  isActive?: boolean;
}

export interface AssignDeveloperSystemDto {
  developerId: number;
  systemId: number;
  isPrimary?: boolean;
}
