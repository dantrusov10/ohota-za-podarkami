# Визуальный стек v3

Если CSS не тянет «It Takes Two» — не мучаем его, а берём библиотеки.

| Слой | Библиотека | Зачем |
|------|------------|--------|
| UI motion | **GSAP** + `@gsap/react` | cinematic timelines, unwrap, camera-like UI |
| 3D | **Three.js** + **React Three Fiber** + **drei** | объёмная коробка, свет, материалы |
| Частицы | **tsparticles** | магическая пыль / искры без эмодзи-снега |
| Motion UI | **framer-motion** (уже есть) | layout / presence модалок |
| Lottie | **lottie-react** | готовые open-source celebration loops |
| Сцена | фото-фон + 3D overlay | глубина кадра |

Принцип: фон-атмосфера + 3D-герой на ключевых моментах (hit / гарантия), не весь UI в WebGL (мобилки).
