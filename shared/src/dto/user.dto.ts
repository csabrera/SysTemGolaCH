import { DocumentType } from '../constants/document-types';

export interface CreateUserDto {
  documentType: DocumentType;
  documentNumber: string;
  firstName: string;
  lastName: string;
  motherLastName: string;
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  motherLastName?: string;
  phone?: string;
  email?: string;
  address?: string;
  isActive?: boolean;
}

export interface CompleteProfileDto {
  userId: number;
  phone: string;
  email: string;
  address: string;
}

export interface AssignRoleDto {
  userId: number;
  roleId: number;
}

export interface AssignSystemDto {
  userId: number;
  systemId: number;
  roleId: number;
}
