// src/constants/colors.ts
// LUMINA — Dark Fütüristik Tema
 
export const colors = {
  // Ana Arkaplanlar
  background: '#0A0E1A',       // Derin koyu lacivert (ana ekran)
  surface: '#111827',          // Kart arkaplanı
  surfaceElevated: '#1C2333',  // Üst katman kartlar
 
  // Marka Renkleri
  primary: '#3B82F6',          // LUMINA mavi
  primaryGlow: '#60A5FA',      // Parlak mavi (hover/aktif)
  accent: '#06B6D4',           // Cyan vurgu
 
  // Durum Renkleri
  success: '#10B981',          // Yeşil — Bitti
  warning: '#F59E0B',          // Sarı — Uyarı / Bekliyor
  danger: '#EF4444',           // Kırmızı — Çakışma / Geciken
  info: '#8B5CF6',             // Mor — Bilgi
 
  // Kanban Kolonları
  todo: '#1E3A5F',             // Yapılacaklar — koyu mavi
  inProgress: '#1E4D3A',       // Yapılıyor — koyu yeşil
  done: '#1A3A2A',             // Bitti — daha koyu yeşil
 
  // Metin
  textPrimary: '#F9FAFB',      // Ana metin (beyaz)
  textSecondary: '#9CA3AF',    // İkincil metin (gri)
  textMuted: '#4B5563',        // Soluk metin
 
  // Kenarlık & Ayırıcı
  border: '#1F2937',
  divider: '#374151',
 
  // Özel
  cardShadow: '#000000',
  overlay: 'rgba(0,0,0,0.6)',  // Modal arka planı
  transparent: 'transparent',
};
 
// Kanban kolonu renklerini status'a göre döndürür
export const getStatusColor = (status: 'todo' | 'in_progress' | 'done') => {//bu parametre sadece 3 değerden birini alabilir yoksa typescript hata verir.
  switch (status) {//status değerine bakıp o değerle eşleşiyorsa o değeri dönüyor.
    case 'todo':        return colors.todo;
    case 'in_progress': return colors.inProgress;
    case 'done':        return colors.done;
  }
};
 
// Öncelik renklerini döndürür
export const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
  switch (priority) {
    case 'low':    return colors.success;
    case 'medium': return colors.warning;
    case 'high':   return colors.danger;
  }
};