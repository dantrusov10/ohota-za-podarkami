import type { Prize } from './types'

export const START_DATE = '2026-12-14'
export const END_DATE = '2027-01-10'
export const NY_DATE = '2027-01-01'
export const BD_DATE = '2027-01-08'

export function createSeedPrizes(): Prize[] {
  const majors: Omit<Prize, 'id' | 'status' | 'packagingId'>[] = [
    { name: 'Lador — кондиционер для волос', tier: 'major', isGuarantee: false },
    { name: 'Bioderma Sensibio — крем', tier: 'major', isGuarantee: false },
    { name: 'Утюжок для волос', tier: 'major', isGuarantee: false },
    { name: 'Сумка «матрёшка»', tier: 'major', isGuarantee: false },
    { name: 'Сумка Sennai cross-body', tier: 'major', isGuarantee: false },
    { name: 'Сумка розовая cross-body', tier: 'major', isGuarantee: false },
    { name: 'Серьги Dewi «Ирисы»', tier: 'major', isGuarantee: false },
    { name: 'Серьги KJ Kuzya с подвесками', tier: 'major', isGuarantee: false },
  ]

  const smalls: Omit<Prize, 'id' | 'status' | 'packagingId'>[] = [
    { name: 'Сироп для кофе', tier: 'small', isGuarantee: false },
    { name: 'Ароматическая свеча', tier: 'small', isGuarantee: false },
    { name: 'Маска для сна', tier: 'small', isGuarantee: false },
    { name: 'Патчи под глаза', tier: 'small', isGuarantee: false },
    { name: 'Набор тканевых масок', tier: 'small', isGuarantee: false },
    { name: 'Бальзам для губ', tier: 'small', isGuarantee: false },
    { name: 'Тёплые носки', tier: 'small', isGuarantee: false },
    { name: 'Крабик / заколка', tier: 'small', isGuarantee: false },
    { name: 'Шоколад премиум', tier: 'small', isGuarantee: false },
    { name: 'Чайный набор', tier: 'small', isGuarantee: false },
    { name: 'Мини-косметичка', tier: 'small', isGuarantee: false },
    { name: 'Брелок на сумку', tier: 'small', isGuarantee: false },
    { name: 'Ёлочная игрушка', tier: 'small', isGuarantee: false },
  ]

  const guarantees: Omit<Prize, 'id' | 'status' | 'packagingId'>[] = [
    {
      name: 'Кофемашина Breinhoff',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: NY_DATE,
    },
    {
      name: 'Ноутбук Lunnen Ground 16',
      tier: 'guarantee',
      isGuarantee: true,
      guaranteeDate: BD_DATE,
    },
  ]

  return [...majors, ...smalls, ...guarantees].map((p, i) => ({
    ...p,
    id: `prize-${String(i + 1).padStart(2, '0')}`,
    packagingId: String(i + 1),
    status: 'bought' as const,
  }))
}
