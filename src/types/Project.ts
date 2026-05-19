// src/types/Project.ts
// LUMINA — Proje Tip Tanımları
 
export interface Project {
  id: string;
  name: string;
  description: string;
  members: string[];   // userId listesi
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}
 
export interface CreateProjectInput {
  name: string;
  description: string;
  members: string[];
}