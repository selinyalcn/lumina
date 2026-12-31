// src/server/errors.ts
// LUMINA — Sunucu Hataları
 
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
