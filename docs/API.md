# 🔌 API Documentation

## Обзор API

Content Fabric предоставляет RESTful API для генерации контента, управления пользователями и мониторинга системы.

**Base URL**: `http://localhost:3000/api`

## 🔐 Аутентификация

### POST /api/auth/login
Вход в систему

**Request Body:**
```json
{
  "username": "dmitriy",
  "password": "Dmitriy_2025"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Успешный вход в систему"
}
```

### GET /api/auth/verify
Проверка токена

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "username": "dmitriy"
  }
}
```

### POST /api/auth/logout
Выход из системы

**Response:**
```json
{
  "success": true,
  "message": "Успешный выход из системы"
}
```

## 📝 Генерация контента

### POST /api/generate
Генерация текстового контента

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "prompt": "Создай текст о долговой нагрузке",
  "topic": "probankir",
  "source": "sravni",
  "styleIntensity": "70",
  "title": "Долговая нагрузка: что это значит",
  "goal": "Объяснить понятие долговой нагрузки",
  "audience": "Финансовые аналитики",
  "tone": "Аналитический",
  "charCount": "3500-6000",
  "structurePreset": "seo-article",
  "materialStructure": "Введение, основные разделы, заключение",
  "keywords": "долговая нагрузка, коэффициент, банки",
  "inclusionMode": "strict",
  "includeFAQ": true
}
```

**Response:**
```json
{
  "success": true,
  "content": "## Долговая нагрузка: что это значит...",
  "metadata": {
    "title": "Долговая нагрузка: что это значит",
    "charCount": 4500,
    "keywords": ["долговая нагрузка", "коэффициент"],
    "faq": [
      {
        "question": "Что такое долговая нагрузка?",
        "answer": "Долговая нагрузка — это..."
      }
    ]
  },
  "timestamp": "2025-10-26T02:15:47.946Z"
}
```

## 📁 Управление материалами

### GET /api/user/materials
Получение списка материалов пользователя

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "materials": [
    {
      "id": "content_2025-10-26T02-15-47-946Z",
      "title": "Долговая нагрузка: что это значит",
      "charCount": "4500",
      "timestamp": "2025-10-26T02:15:47.946Z",
      "preview": "## Долговая нагрузка: что это значит..."
    }
  ]
}
```

### GET /api/user/materials/:id
Получение конкретного материала

**Parameters:**
- `id` (string): ID материала

**Response:**
```json
{
  "success": true,
  "content": "## Долговая нагрузка: что это значит...",
  "metadata": {
    "title": "Долговая нагрузка: что это значит",
    "charCount": 4500,
    "keywords": ["долговая нагрузка", "коэффициент"]
  },
  "timestamp": "2025-10-26T02:15:47.946Z"
}
```

### GET /api/user/materials/:id/seo
Получение SEO-версии материала

**Response:**
```html
<!DOCTYPE html>
<html>
<head>
  <title>Долговая нагрузка: что это значит</title>
  <meta name="description" content="...">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "Долговая нагрузка: что это значит"
  }
  </script>
</head>
<body>
  <!-- Контент с SEO-разметкой -->
</body>
</html>
```

### DELETE /api/user/materials/:id
Удаление материала

**Response:**
```json
{
  "success": true,
  "message": "Материал успешно удален"
}
```

## 👥 Управление профилями

### GET /api/profiles
Получение списка профилей

**Response:**
```json
{
  "success": true,
  "profiles": [
    {
      "id": "debt-load",
      "name": "Долговая нагрузка",
      "description": "Профиль для финансовых документов",
      "active": true
    }
  ]
}
```

### POST /api/profiles
Создание нового профиля

**Request Body:**
```json
{
  "name": "Новый профиль",
  "description": "Описание профиля",
  "rules": {
    "tone": "professional",
    "structure": "analytical"
  }
}
```

### PUT /api/profiles/:id
Обновление профиля

### DELETE /api/profiles/:id
Удаление профиля

## 🔍 Анализ контента

### POST /api/analyze
Анализ качества контента

**Request Body:**
```json
{
  "content": "Текст для анализа",
  "criteria": ["length", "keywords", "structure"]
}
```

**Response:**
```json
{
  "success": true,
  "analysis": {
    "оценка": {
      "соответствие_цели": 9,
      "качество_для_целевой_аудитории": 8,
      "структура_и_логика": 9,
      "язык_и_стиль": 8,
      "эмоциональное_воздействие": 7,
      "общая_эффективность": 8
    },
    "длина": {
      "слов": 580,
      "символов": 3300
    },
    "рекомендации_по_улучшению": [
      "Добавить конкретные примеры",
      "Улучшить структуру"
    ]
  }
}
```

## 🏥 Мониторинг системы

### GET /api/health
Проверка состояния системы

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-10-26T02:15:47.946Z",
  "uptime": 3600,
  "memory": {
    "used": "45MB",
    "free": "200MB"
  },
  "api": {
    "openai": "connected",
    "database": "connected"
  }
}
```

### GET /api/system/status
Детальный статус системы

**Response:**
```json
{
  "success": true,
  "status": {
    "recoverySystem": {
      "active": true,
      "strategies": ["Token Fallback", "Retry Strategy"],
      "lastError": null
    },
    "profiles": {
      "total": 1,
      "active": 1
    },
    "generation": {
      "totalRequests": 150,
      "successRate": 95.5,
      "averageTime": 2.3
    }
  }
}
```

### POST /api/system/reset
Сброс системы

**Response:**
```json
{
  "success": true,
  "message": "Система успешно сброшена"
}
```

## 📊 Коды ошибок

### HTTP Status Codes
- `200` - Успешный запрос
- `400` - Неверный запрос
- `401` - Не авторизован
- `403` - Доступ запрещен
- `404` - Ресурс не найден
- `500` - Внутренняя ошибка сервера

### Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Неверные параметры запроса",
    "details": {
      "field": "prompt",
      "issue": "Поле обязательно для заполнения"
    }
  }
}
```

## 🔧 Параметры конфигурации

### Параметры генерации
- `max_tokens`: Максимальное количество токенов (по умолчанию: 30000)
- `temperature`: Температура генерации (не используется для GPT-5)
- `model`: Модель LLM (по умолчанию: gpt-5-search-api-2025-10-14)

### Параметры валидации
- `min_chars`: Минимальная длина текста
- `max_chars`: Максимальная длина текста
- `required_keywords`: Обязательные ключевые слова
- `inclusion_mode`: Режим включения ключевых слов (strict/soft/anti-spam)

## 📝 Примеры использования

### JavaScript (Frontend)
```javascript
// Генерация контента
const response = await fetch('/api/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    prompt: "Создай текст о долговой нагрузке",
    topic: "debt-load",
    tone: "professional",
    charCount: "3500-6000"
  })
});

const data = await response.json();
console.log(data.content);
```

### cURL
```bash
# Генерация контента
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "prompt": "Создай текст о долговой нагрузке",
    "topic": "debt-load",
    "tone": "professional"
  }'
```

### Python
```python
import requests

# Генерация контента
response = requests.post(
    'http://localhost:3000/api/generate',
    headers={
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {token}'
    },
    json={
        'prompt': 'Создай текст о долговой нагрузке',
        'topic': 'debt-load',
        'tone': 'professional'
    }
)

data = response.json()
print(data['content'])
```
