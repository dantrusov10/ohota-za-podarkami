# Звук и музыка

## Сейчас в билде

| Файл | Назначение |
|------|------------|
| `public/audio/music.mp3` | Фоновый loop (CC0: AERIS «Afterglow Vast») |
| `public/audio/*.wav` | SFX: tap, select, open, hit, miss, guarantee |
| `public/audio/ambient.wav` | fallback loop |

Плеер: **Howler**. Кнопка ♪ / ×. Старт после первого тапа (autoplay policy).

## Поведение

- Music loop тихо под сценой (~0.28)
- На hit / guarantee — ярче one-shot поверх
- Mute режет и music, и SFX

## Лицензии

- Music: CC0 1.0 (public domain dedication), без обязательного атрибута  
- SFX: сгенерированы для проекта (свои)

Источник музыки: https://github.com/farmmer938-lgtm/aeris-cc0-music
