export interface ISystem {
  id: number;
  name: string;
  slug: string;
  description?: string;
  responsibleId: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
