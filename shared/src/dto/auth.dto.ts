import { DocumentType } from '../constants/document-types';

export interface LoginDto {
  documentType: DocumentType;
  documentNumber: string;
  password: string;
}

export interface ChangePasswordDto {
  userId: number;
  newPassword: string;
  confirmPassword: string;
}
