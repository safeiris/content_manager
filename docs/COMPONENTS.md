# 🧩 Компоненты системы

## Обзор компонентов

Content Fabric состоит из модульных компонентов, каждый из которых отвечает за определенную функциональность системы.

## 🎛️ Core Engine

### ContentFabric.js
**Основной движок системы генерации контента**

**Методы:**
- `analyzeIntent(request)` - Анализ намерений пользователя
- `buildSkeleton(intent)` - Построение структуры контента
- `generateExpression(skeleton, intent)` - Генерация текста
- `validateAndAdjustLength(content, intent)` - Валидация длины
- `generateMetadata(content, intent)` - Генерация SEO-метаданных
- `handleError(error, context)` - Обработка ошибок

**Ключевые особенности:**
- Трехуровневая архитектура (intent → skeleton → expression)
- Интеграция с OpenAI GPT-5
- Система восстановления после ошибок
- Валидация и корректировка контента

**Пример использования:**
```javascript
const contentFabric = new ContentFabric(openai, profileManager, recoverySystem);

const result = await contentFabric.generateContent({
  prompt: "Создай текст о долговой нагрузке",
  params: {
    topic: "debt-load",
    tone: "professional",
    charCount: "3500-6000"
  }
});
```

## 👥 Profile Management

### ProfileManager.js
**Управление профилями и контекстом**

**Методы:**
- `createContext(profile, request)` - Создание контекста
- `getProfile(profileId)` - Получение профиля
- `addProfile(profile)` - Добавление профиля
- `updateProfile(profileId, updates)` - Обновление профиля

**Структура профиля:**
```javascript
{
  id: "debt-load",
  name: "Долговая нагрузка",
  description: "Профиль для финансовых документов",
  rules: {
    tone: "professional",
    structure: "analytical",
    keywords: ["долговая нагрузка", "коэффициент"]
  },
  examples: {
    style: "Пример стиля",
    structure: "Пример структуры"
  }
}
```

### DebtLoadProfile.js
**Специализированный профиль для финансовой тематики**

**Особенности:**
- Специализированные промпты для финансовых документов
- Ключевые термины и понятия
- Структура аналитических документов
- SEO-оптимизация для финансовой тематики

**Методы:**
- `getDebtPrompt(request)` - Получение специализированного промпта
- `getDebtSkeleton()` - Структура для долговых документов
- `getDebtKeywords()` - Ключевые слова тематики

## 🔧 Recovery System

### RecoverySystem.js
**Система восстановления и обработки ошибок**

**Стратегии восстановления:**
1. **Token Fallback** - Уменьшение max_tokens
2. **Retry Strategy** - Повторная попытка
3. **Simplified Generation** - Упрощенная генерация
4. **Default Content** - Контент по умолчанию

**Методы:**
- `handleError(error, context)` - Обработка ошибок
- `applyStrategy(strategy, context)` - Применение стратегии
- `getHealthStatus()` - Получение статуса системы
- `reset()` - Сброс системы

**Пример использования:**
```javascript
const recoverySystem = new RecoverySystem();

try {
  const result = await generateContent();
} catch (error) {
  const recovered = await recoverySystem.handleError(error, {
    operation: 'generateContent',
    retries: 3
  });
}
```

## 🎨 Style & SEO

### StyleExamples.js
**Управление примерами стилей**

**Структура стилей:**
```javascript
{
  friendly: {
    tone: "Дружелюбный",
    examples: ["Пример текста в дружелюбном тоне"],
    characteristics: ["Простота", "Доступность"]
  },
  professional: {
    tone: "Профессиональный",
    examples: ["Пример профессионального текста"],
    characteristics: ["Строгость", "Точность"]
  }
}
```

**Методы:**
- `getStyleExample(tone)` - Получение примера стиля
- `getAllStyles()` - Получение всех стилей
- `addStyle(tone, example)` - Добавление стиля

### SEOGenerator.js
**Генерация SEO-разметки и метаданных**

**Функциональность:**
- JSON-LD структурированные данные
- Мета-теги для поисковых систем
- FAQ разметка
- HowTo разметка
- Open Graph теги

**Методы:**
- `generateJSONLD(content, metadata)` - JSON-LD разметка
- `generateMetaTags(metadata)` - Мета-теги
- `extractFAQ(content)` - Извлечение FAQ
- `extractHowTo(content)` - Извлечение HowTo
- `generateHTML(content, metadata)` - Полная HTML страница

**Пример JSON-LD:**
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Долговая нагрузка: что это значит",
  "description": "Подробное объяснение понятия долговой нагрузки",
  "author": {
    "@type": "Organization",
    "name": "Content Fabric"
  },
  "datePublished": "2025-10-26T02:15:47.946Z"
}
```

## 🌐 Web Interface

### Frontend Components

#### index.html
**Основной интерфейс приложения**

**Секции:**
- Форма генерации контента
- Настройки (тон, аудитория, длина)
- Управление материалами
- Система навигации

**Ключевые элементы:**
- `#prompt` - Поле ввода промпта
- `#topic` - Выбор тематики
- `#tone` - Выбор тона
- `#char-count` - Количество символов
- `#include-faq` - Включение FAQ

#### login.html
**Страница аутентификации**

**Функциональность:**
- Форма входа
- Валидация данных
- Обработка ошибок
- Перенаправление после входа

#### script.js
**Основная логика интерфейса**

**Классы:**
- `ContentFactory` - Основной класс приложения
- `MessageHandler` - Обработка сообщений
- `MaterialManager` - Управление материалами

**Методы ContentFactory:**
- `handleGenerate()` - Обработка генерации
- `displayMessage()` - Отображение сообщений
- `showGeneratedMaterials()` - Показ материалов
- `viewFullContent()` - Просмотр полного контента

### Backend Components

#### server.js
**Express сервер и API**

**Маршруты:**
- `POST /api/generate` - Генерация контента
- `GET /api/user/materials` - Материалы пользователя
- `POST /api/auth/login` - Аутентификация
- `GET /api/health` - Мониторинг

**Middleware:**
- `requireAuth` - Проверка аутентификации
- `validateRequest` - Валидация запросов
- `errorHandler` - Обработка ошибок

#### Middleware

##### auth.js
**Аутентификация и авторизация**

**Функции:**
- `verifyToken(token)` - Проверка JWT токена
- `requireAuth(req, res, next)` - Middleware аутентификации
- `login(username, password)` - Вход в систему
- `logout()` - Выход из системы

##### validation.js
**Валидация запросов**

**Схемы валидации:**
- `generateRequestSchema` - Схема генерации
- `authRequestSchema` - Схема аутентификации
- `materialRequestSchema` - Схема материалов

**Пример схемы:**
```javascript
const generateRequestSchema = Joi.object({
  prompt: Joi.string().min(1).max(2000).required(),
  topic: Joi.string().optional(),
  tone: Joi.string().optional(),
  charCount: Joi.string().optional()
});
```

##### errorHandler.js
**Обработка ошибок**

**Функции:**
- `handleError(error, req, res, next)` - Основной обработчик
- `logError(error, context)` - Логирование ошибок
- `sendErrorResponse(res, error)` - Отправка ответа об ошибке

## 📊 Monitoring & Logging

### Система логирования
**Компоненты:**
- Консольное логирование
- Файловое логирование
- Структурированные логи

**Уровни логирования:**
- `ERROR` - Критические ошибки
- `WARN` - Предупреждения
- `INFO` - Информационные сообщения
- `DEBUG` - Отладочная информация

### Health Monitoring
**Метрики:**
- Время отклика API
- Успешность генерации
- Использование памяти
- Статус внешних сервисов

## 🔧 Configuration

### Environment Variables
```bash
# OpenAI Configuration
OPENAI_API_KEY=sk-proj-...
DEFAULT_MODEL=gpt-5-search-api-2025-10-14
MAX_TOKENS=30000

# Server Configuration
PORT=3000
NODE_ENV=development

# Security
JWT_SECRET=your-secret-key
```

### Configuration Files
- `.env` - Переменные окружения
- `package.json` - Зависимости и скрипты
- `start.sh` - Скрипт запуска

## 🚀 Deployment

### Production Setup
**Требования:**
- Node.js 18+
- 2GB RAM минимум
- 10GB свободного места
- SSL сертификат (для HTTPS)

**Процесс развертывания:**
1. Установка зависимостей: `npm install`
2. Настройка переменных окружения
3. Запуск сервера: `npm start`
4. Настройка reverse proxy (nginx)
5. Настройка мониторинга

### Docker Support
**Dockerfile:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📈 Performance

### Оптимизации
- Кэширование промптов
- Асинхронная обработка
- Оптимизация JSON парсинга
- Сжатие ответов

### Мониторинг производительности
- Время генерации контента
- Использование токенов
- Частота ошибок
- Нагрузка на сервер
