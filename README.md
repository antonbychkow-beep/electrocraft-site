# Electrocraft — кликабельный прототип сайта

Статичный HTML/CSS/JS-прототип редизайна electrocraft24.ru (десктоп + мобильная версия).
Страницы собираются скриптом `build.mjs` (Node 18+, без зависимостей) из данных `data/*.json`.

```bash
BASE=/ node build.mjs                 # локально: затем `npx serve docs` или `python3 -m http.server -d docs`
BASE=/electrocraft-site/ node build.mjs   # для GitHub Pages (папка docs/)
```

- `src/css/site.css`, `src/js/site.js` — единая система стилей и анимации (копируются в `docs/assets`)
- `data/products.json` — 37 моделей со старого сайта (цены, фото, характеристики)
- URL сохранены как на текущем сайте (`/electric-snowmobiles/`, `/elektrosnegohod-taiga-atlas/`, `/blog/`…)
- Сезон витрины: авто (ноябрь–март — зима, апрель–октябрь — лето); переключить для проверки: `?season=summer` / `?season=winter` / `?season=auto`
- Формы — без бэкенда (прототип): показывают состояние «заявка принята»
