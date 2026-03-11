import { DocumentType } from '../constants/document-types';

export interface IUser {
  id: number;
  documentType: DocumentType;
  documentNumber: string;
  firstName: string;
  lastName: string;
  motherLastName: string;
  phone?: string;
  email?: string;
  address?: string;
  mustChangePassword: boolean;
  isActive: boolean;
  themePreference: string;
  createdAt: Date;
  updatedAt: Date;
}
