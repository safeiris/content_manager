# Content Fabric - Примеры использования

## 🎯 Базовые сценарии

### 1. Бизнес-статья

**Запрос:**
```json
{
  "prompt": "Напиши статью о важности цифровой трансформации для малого бизнеса",
  "params": {
    "audience": "professionals",
    "tone": "formal",
    "length": "medium"
  }
}
```

**Ожидаемый результат:**
- Структурированная статья с введением, основными разделами и заключением
- Формальный тон, подходящий для деловой аудитории
- Практические советы и рекомендации
- 800-1200 слов

### 2. Маркетинговый текст

**Запрос:**
```json
{
  "prompt": "Создай продающий текст для нового приложения управления задачами",
  "params": {
    "audience": "general",
    "tone": "persuasive",
    "style": "marketing"
  }
}
```

**Ожидаемый результат:**
- Убедительный текст с акцентом на преимущества
- Эмоциональные триггеры
- Четкий призыв к действию
- Фокус на решении проблем пользователя

### 3. Образовательный контент

**Запрос:**
```json
{
  "prompt": "Объясни принципы работы машинного обучения простыми словами",
  "params": {
    "audience": "students",
    "tone": "informal",
    "length": "long"
  }
}
```

**Ожидаемый результат:**
- Понятные объяснения сложных концепций
- Примеры из реальной жизни
- Пошаговые объяснения
- Визуальные аналогии

## 🔧 Продвинутые сценарии

### 1. Многоэтапная генерация

```javascript
// Этап 1: Анализ intent
const intent = await contentFabric.analyzeIntent({
  prompt: "Статья о блокчейне",
  params: { audience: "professionals" }
});

// Этап 2: Построение структуры
const skeleton = await contentFabric.buildSkeleton(intent);

// Этап 3: Генерация текста
const expression = await contentFabric.generateExpression(skeleton, intent);

// Этап 4: Шлифовка
const refined = await contentFabric.refineContent(expression, intent);
```

### 2. Работа с профилями

```javascript
// Создание кастомного профиля
contentFabric.profileManager.addProfile('technical', {
  name: 'Технический контент',
  description: 'Для технической документации',
  tone: 'точный',
  audience: 'разработчики',
  themes: ['программирование', 'архитектура', 'алгоритмы'],
  goals: ['объяснять', 'документировать', 'инструктировать']
});

// Использование профиля
const result = await contentFabric.generateContent({
  prompt: "Документация для API",
  params: { profile: 'technical' }
});
```

### 3. Анализ существующего контента

```javascript
const analysis = await fetch('/api/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    content: "Ваш существующий текст..."
  })
});

const result = await analysis.json();
console.log('Оценки качества:', result.analysis.scores);
console.log('Рекомендации:', result.analysis.recommendations);
```

## 📊 Мониторинг и диагностика

### 1. Проверка состояния системы

```bash
# Базовая проверка
curl http://localhost:3000/api/health

# Детальная диагностика
curl http://localhost:3000/api/system/status
```

### 2. Мониторинг ошибок

```javascript
const status = await fetch('/api/system/status');
const data = await status.json();

console.log('Статус системы:', data.system.health.status);
console.log('Количество ошибок:', data.system.errors.total);
console.log('Рекомендации:', data.system.recommendations);
```

### 3. Сброс системы

```bash
curl -X POST http://localhost:3000/api/system/reset
```

## 🎨 Кастомизация

### 1. Создание собственных профилей

```javascript
// Профиль для креативного контента
const creativeProfile = {
  name: 'Креативный контент',
  description: 'Для блогов и социальных сетей',
  tone: 'живой',
  audience: 'молодёжь',
  themes: ['тренды', 'лайфстайл', 'развлечения'],
  language: {
    style: 'разговорный',
    complexity: 'низкий',
    formality: 'низкая'
  },
  structure: {
    preferredFormat: 'блог-пост',
    sections: ['зацепка', 'развитие', 'кульминация'],
    depth: 'средний'
  },
  goals: ['развлекать', 'вдохновлять', 'вовлекать']
};

contentFabric.profileManager.addProfile('creative', creativeProfile);
```

### 2. Настройка fallback стратегий

```javascript
// Добавление кастомной стратегии
contentFabric.recoverySystem.fallbackStrategies.set('custom_error', {
  name: 'Custom Fallback',
  description: 'Специальная стратегия для кастомных ошибок',
  action: async (error, context) => {
    return {
      model: 'gpt-3.5-turbo',
      prompt: `Создай краткий ответ на: ${context.originalPrompt}`,
      temperature: 0.5,
      max_tokens: 500
    };
  }
});
```

## 🔄 Batch обработка

### 1. Массовая генерация

```javascript
const prompts = [
  "Статья о искусственном интеллекте",
  "Руководство по машинному обучению",
  "Обзор новых технологий"
];

const results = await Promise.all(
  prompts.map(prompt => 
    contentFabric.generateContent({ prompt })
  )
);

console.log('Сгенерировано статей:', results.length);
```

### 2. Анализ множественного контента

```javascript
const contents = [
  "Первый текст для анализа...",
  "Второй текст для анализа...",
  "Третий текст для анализа..."
];

const analyses = await Promise.all(
  contents.map(content => 
    fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    }).then(r => r.json())
  )
);

// Сравнение качества
analyses.forEach((analysis, index) => {
  console.log(`Текст ${index + 1}:`, analysis.analysis.scores);
});
```

## 🚀 Интеграция с внешними системами

### 1. Webhook интеграция

```javascript
// Endpoint для получения уведомлений
app.post('/webhook/content-ready', (req, res) => {
  const { contentId, content, metadata } = req.body;
  
  // Отправка в CMS
  sendToCMS(contentId, content, metadata);
  
  // Уведомление команды
  notifyTeam(contentId, 'ready');
  
  res.json({ success: true });
});
```

### 2. Интеграция с базами данных

```javascript
// Сохранение результатов
const saveResult = async (result) => {
  const db = await connectToDatabase();
  
  await db.collection('generated_content').insertOne({
    id: result.id,
    content: result.content.expression,
    metadata: result.content.metadata,
    createdAt: new Date(),
    status: 'completed'
  });
};
```

## 📈 Оптимизация производительности

### 1. Кэширование результатов

```javascript
const cache = new Map();

const getCachedResult = (prompt) => {
  const key = hashPrompt(prompt);
  return cache.get(key);
};

const setCachedResult = (prompt, result) => {
  const key = hashPrompt(prompt);
  cache.set(key, result);
};
```

### 2. Асинхронная обработка

```javascript
// Очередь задач
const taskQueue = [];

const processQueue = async () => {
  while (taskQueue.length > 0) {
    const task = taskQueue.shift();
    try {
      await processTask(task);
    } catch (error) {
      console.error('Ошибка обработки задачи:', error);
    }
  }
};
```

## 🧪 Тестирование

### 1. Unit тесты

```javascript
describe('ContentFabric', () => {
  test('должен генерировать контент', async () => {
    const result = await contentFabric.generateContent({
      prompt: 'Тестовая статья',
      params: { audience: 'general' }
    });
    
    expect(result.success).toBe(true);
    expect(result.content.expression).toBeDefined();
  });
});
```

### 2. Интеграционные тесты

```javascript
describe('API Endpoints', () => {
  test('POST /api/generate должен работать', async () => {
    const response = await request(app)
      .post('/api/generate')
      .send({
        prompt: 'Тестовая статья',
        params: { audience: 'general' }
      });
    
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
```

---

Эти примеры помогут вам максимально эффективно использовать Content Fabric для ваших задач генерации контента! 🎛️✨
