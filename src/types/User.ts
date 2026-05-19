// src/types/User.ts
// LUMINA — Kullanıcı Tip Tanımları
 
import { TeamRole } from './Task';
 
export interface User {
  uid: string;
  displayName: string;
  email: string;
  role: TeamRole;
  efficiencyScore: number;
  createdAt: Date;
}
 
export interface TeamMember {
  uid: string;
  displayName: string;
  role: TeamRole;
  activeTaskCount: number;
}
 