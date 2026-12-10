# MysteryGo Frontend

Клиентская часть сервиса **MysteryGo** ([Telegram Mini App @MysteryGoBot](https://t.me/MysteryGoBot)) — интерактивного приложения для спонтанных прогулок и открытия новых интересных мест в городе.

Интерфейс построен как нативное мини-приложение внутри Telegram: пользователь выбирает настроение или категорию отдыха (гастрономия, активный досуг, ночная жизнь), задает радиус поиска, запускает анимацию подбора локации и сразу получает готовую карточку места с маршрутом и возможностью оставить отзыв после посещения.

---

## ✨ Особенности интерфейса

* **Нативная интеграция с Telegram:** адаптация под тему и элементы управления Telegram WebApp API, автоматический запрос геолокации пользователя.
* **Интерактивный сценарий подбора:** плавные переходы между экранами (`HomeScreen`, `SearchingScreen`, `ResultScreen`), визуальные эффекты (`BokehBackground`, `StoneBlob`) и удобный лист построения маршрута (`RouteSheet`).
* **Обратная связь и история:** экраны оценки посещенных мест (`ReviewScreen`, `SuccessScreen`) и синхронизация статусов с бэкендом.

---

## 🛠 Технологический стек

* **Фреймворк и язык:** React, TypeScript
* **Сборщик:** Vite
* **Стилизация:** Tailwind CSS
* **Интеграции:** Telegram WebApp API


## 🚀 Локальный запуск

### 1. Клонирование и установка зависимостей
```bash
git clone https://github.com/Def1ks/MysteryGo-frontend
cd MysteryGo-frontend
npm install
```

### 2. Настройка переменных окружения
Создайте файл `.env` на основе `.env.example` и укажите URL бэкенд-сервера:
```bash
cp .env.example .env
```

### 3. Запуск в режиме разработки
```bash
npm run dev
```

---

## 🔗 Связанные ресурсы
* **Telegram-бот (Live):** [@MysteryGoBot](https://t.me/MysteryGoBot)
* **Backend (Go + PostgreSQL):** [MysteryGo-backend](https://github.com/Def1ks/MysteryGo-backend)
