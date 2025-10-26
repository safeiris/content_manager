const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');
const OpenAI = require('openai');
const { ContentFabric } = require('./src/models/ContentFabric');
const { validateRequest } = require('./src/middleware/validation');
const { errorHandler } = require('./src/middleware/errorHandler');
const { requireAuth, login, verifyToken } = require('./src/middleware/auth');

// Загрузка переменных окружения
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://185.175.56.199:3000', 'http://185.175.56.199'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Инициализация OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Инициализация Content Fabric
const contentFabric = new ContentFabric(openai);

// Создаем папку для сохранения контента
const contentDir = path.join(__dirname, 'generated_content');
if (!fs.existsSync(contentDir)) {
  fs.mkdirSync(contentDir, { recursive: true });
}

// Функция для сохранения сгенерированного контента в персональную папку пользователя
const saveGeneratedContent = (content, metadata = {}, username = 'default') => {
  // Создаем персональную папку пользователя
  const userDir = path.join(contentDir, username);
  if (!fs.existsSync(userDir)) {
    fs.mkdirSync(userDir, { recursive: true });
  }
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `content_${timestamp}.txt`;
  const filepath = path.join(userDir, filename);
  
  const contentData = {
    id: `content_${timestamp}`,
    timestamp: new Date().toISOString(),
    username: username,
    content: content,
    metadata: metadata
  };
  
  fs.writeFileSync(filepath, JSON.stringify(contentData, null, 2), 'utf8');
  return { filename, userDir };
};

// Маршруты API

/**
 * POST /api/auth/login
 * Авторизация пользователя
 */
app.post('/api/auth/login', login);

/**
 * GET /api/auth/verify
 * Проверка токена
 */
app.get('/api/auth/verify', requireAuth, verifyToken);

/**
 * POST /api/auth/logout
 * Выход из системы
 */
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('authToken');
  res.json({
    success: true,
    message: 'Выход выполнен успешно'
  });
});

/**
 * GET /api/user/materials
 * Получение списка материалов пользователя
 */
app.get('/api/user/materials', requireAuth, (req, res) => {
  try {
    const username = req.user.username;
    const userDir = path.join(contentDir, username);
    
    if (!fs.existsSync(userDir)) {
      return res.json({ success: true, materials: [] });
    }
    
    const files = fs.readdirSync(userDir)
      .filter(file => file.endsWith('.txt'))
      .map(file => {
        const filepath = path.join(userDir, file);
        const content = JSON.parse(fs.readFileSync(filepath, 'utf8'));
        return {
          id: content.id,
          filename: file,
          timestamp: content.timestamp,
          title: content.metadata?.title || 'Без названия',
          charCount: content.metadata?.charCount || 'N/A',
          wordCount: content.metadata?.wordCount || 'N/A',
          preview: content.content.substring(0, 200) + '...'
        };
      })
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    res.json({ success: true, materials: files });
  } catch (error) {
    console.error('Ошибка получения материалов:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения материалов' });
  }
});

/**
 * GET /api/user/materials/:id/seo
 * Получение SEO HTML версии материала
 */
app.get('/api/user/materials/:id/seo', requireAuth, (req, res) => {
  try {
    const username = req.user.username;
    const materialId = req.params.id;
    const userDir = path.join(contentDir, username);
    
    if (!fs.existsSync(userDir)) {
      return res.status(404).json({ success: false, error: 'Материал не найден' });
    }
    
    const files = fs.readdirSync(userDir)
      .filter(file => file.endsWith('.txt'));
    
    for (const file of files) {
      const filepath = path.join(userDir, file);
      const content = JSON.parse(fs.readFileSync(filepath, 'utf8'));
      
      if (content.id === materialId) {
        // Генерируем SEO HTML
        const seoGenerator = require('./src/models/SEOGenerator');
        const seoGen = new seoGenerator();
        
        const structuredData = seoGen.generateStructuredData(content.content, content.metadata);
        const seoHtml = seoGen.generateSEOHTML(content.content, structuredData);
        
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(seoHtml);
      }
    }
    
    res.status(404).json({ success: false, error: 'Материал не найден' });
  } catch (error) {
    console.error('Ошибка получения SEO материала:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения SEO материала' });
  }
});

/**
 * GET /api/user/materials/:id
 * Получение конкретного материала пользователя
 */
app.get('/api/user/materials/:id', requireAuth, (req, res) => {
  try {
    const username = req.user.username;
    const materialId = req.params.id;
    const userDir = path.join(contentDir, username);
    
    if (!fs.existsSync(userDir)) {
      return res.status(404).json({ success: false, error: 'Материал не найден' });
    }
    
    const files = fs.readdirSync(userDir)
      .filter(file => file.endsWith('.txt'));
    
    for (const file of files) {
      const filepath = path.join(userDir, file);
      const content = JSON.parse(fs.readFileSync(filepath, 'utf8'));
      
      if (content.id === materialId) {
        return res.json({
          success: true,
          content: content.content,
          metadata: content.metadata,
          timestamp: content.timestamp
        });
      }
    }
    
    res.status(404).json({ success: false, error: 'Материал не найден' });
  } catch (error) {
    console.error('Ошибка получения материала:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения материала' });
  }
});

/**
 * DELETE /api/user/materials/:id
 * Удаление конкретного материала пользователя
 */
app.delete('/api/user/materials/:id', requireAuth, (req, res) => {
  try {
    const username = req.user.username;
    const materialId = req.params.id;
    const userDir = path.join(contentDir, username);
    
    if (!fs.existsSync(userDir)) {
      return res.status(404).json({ success: false, message: 'Материал не найден' });
    }
    
    const files = fs.readdirSync(userDir)
      .filter(file => file.endsWith('.txt'));
    
    for (const file of files) {
      const filepath = path.join(userDir, file);
      const content = JSON.parse(fs.readFileSync(filepath, 'utf8'));
      
      if (content.id === materialId) {
        // Удаляем файл
        fs.unlinkSync(filepath);
        console.log(`📁 Материал ${materialId} удален для пользователя: ${username}`);
        return res.json({ success: true, message: 'Материал успешно удален' });
      }
    }
    
    res.status(404).json({ success: false, message: 'Материал не найден' });
  } catch (error) {
    console.error('Ошибка удаления материала:', error);
    res.status(500).json({ success: false, message: 'Ошибка при удалении материала' });
  }
});

/**
 * POST /api/generate
 * Основной endpoint для генерации контента
 */
app.post('/api/generate', requireAuth, validateRequest, async (req, res) => {
  try {
    const { prompt, params = {} } = req.body;
    
    console.log(`🚀 Запуск генерации контента: "${prompt}"`);
    
    const result = await contentFabric.generateContent({
      prompt,
      params: {
        ...params,
        topic: req.body.topic,
        source: req.body.source,
        styleIntensity: req.body.styleIntensity,
        title: req.body.title,
        goal: req.body.goal,
        audience: req.body.audience,
        tone: req.body.tone,
        charCount: req.body.charCount || '3500-6000',
        structurePreset: req.body.structurePreset,
        materialStructure: req.body.materialStructure,
        keywords: req.body.keywords,
        inclusionMode: req.body.inclusionMode,
        includeFAQ: req.body.includeFAQ
      }
    });
    
    // Сохраняем сгенерированный контент в файл
    if (result.success && result.content) {
      const username = req.user?.username || 'default';
      const { filename, userDir } = saveGeneratedContent(result.content.expression, {
        prompt: prompt,
        params: req.body,
        charCount: result.content.metadata?.charCount || 'N/A',
        wordCount: result.content.metadata?.wordCount || 'N/A'
      }, username);
      console.log(`📁 Контент сохранен в файл: ${filename} для пользователя: ${username}`);
      
      // Добавляем информацию о сохранении в ответ
      result.savedFile = {
        filename: filename,
        userDir: userDir,
        username: username
      };
    }
    
    console.log(`✅ Генерация завершена успешно`);
    res.json(result);
  } catch (error) {
    console.error('❌ Ошибка генерации:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка генерации контента',
      details: error.message
    });
  }
});

/**
 * GET /api/health
 * Проверка состояния системы
 */
app.get('/api/health', (req, res) => {
  const healthStatus = contentFabric.recoverySystem.getHealthStatus();
  
  res.json({
    status: healthStatus.status,
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      openai: 'connected',
      contentFabric: 'ready',
      recoverySystem: healthStatus.status
    },
    metrics: {
      recentErrors: healthStatus.recentErrors,
      totalErrors: healthStatus.totalErrors,
      lastError: healthStatus.lastError
    }
  });
});

/**
 * GET /api/profiles
 * Получение доступных профилей
 */
app.get('/api/profiles', (req, res) => {
  try {
    const profiles = contentFabric.profileManager.getAllProfiles();
    res.json(profiles);
  } catch (error) {
    console.error('❌ Ошибка получения профилей:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения профилей',
      details: error.message
    });
  }
});

/**
 * GET /api/profiles/:id
 * Получение конкретного профиля
 */
app.get('/api/profiles/:id', (req, res) => {
  try {
    const profile = contentFabric.profileManager.getProfile(req.params.id);
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Профиль не найден'
      });
    }
    
    res.json(profile);
  } catch (error) {
    console.error('❌ Ошибка получения профиля:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения профиля',
      details: error.message
    });
  }
});

/**
 * POST /api/profiles
 * Создание нового профиля
 */
app.post('/api/profiles', (req, res) => {
  try {
    const { id, ...profileData } = req.body;
    
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID профиля обязателен'
      });
    }
    
    contentFabric.profileManager.addProfile(id, profileData);
    
    res.status(201).json({
      success: true,
      message: 'Профиль создан успешно',
      profile: contentFabric.profileManager.getProfile(id)
    });
  } catch (error) {
    console.error('❌ Ошибка создания профиля:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка создания профиля',
      details: error.message
    });
  }
});

/**
 * PUT /api/profiles/:id
 * Обновление профиля
 */
app.put('/api/profiles/:id', (req, res) => {
  try {
    const updatedProfile = contentFabric.profileManager.updateProfile(req.params.id, req.body);
    
    res.json({
      success: true,
      message: 'Профиль обновлен успешно',
      profile: updatedProfile
    });
  } catch (error) {
    console.error('❌ Ошибка обновления профиля:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка обновления профиля',
      details: error.message
    });
  }
});

/**
 * DELETE /api/profiles/:id
 * Удаление профиля
 */
app.delete('/api/profiles/:id', (req, res) => {
  try {
    contentFabric.profileManager.deleteProfile(req.params.id);
    
    res.json({
      success: true,
      message: 'Профиль удален успешно'
    });
  } catch (error) {
    console.error('❌ Ошибка удаления профиля:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка удаления профиля',
      details: error.message
    });
  }
});

/**
 * POST /api/analyze
 * Анализ существующего контента
 */
app.post('/api/analyze', async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({
        success: false,
        error: 'Контент для анализа не предоставлен'
      });
    }
    
    const analysis = await contentFabric.analyzeContent(content, {});
    
    res.json({
      success: true,
      analysis,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Ошибка анализа:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка анализа контента',
      details: error.message
    });
  }
});

/**
 * GET /api/system/status
 * Детальный статус системы
 */
app.get('/api/system/status', (req, res) => {
  try {
    const healthStatus = contentFabric.recoverySystem.getHealthStatus();
    const errorStats = contentFabric.recoverySystem.getErrorStats();
    const recommendations = contentFabric.recoverySystem.getRecommendations();
    
    res.json({
      success: true,
      system: {
        health: healthStatus,
        errors: errorStats,
        recommendations
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Ошибка получения статуса:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения статуса системы',
      details: error.message
    });
  }
});

/**
 * POST /api/system/reset
 * Сброс системы восстановления
 */
app.post('/api/system/reset', (req, res) => {
  try {
    contentFabric.recoverySystem.reset();
    
    res.json({
      success: true,
      message: 'Система восстановления сброшена',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Ошибка сброса системы:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка сброса системы',
      details: error.message
    });
  }
});

// Главная страница - всегда страница авторизации
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/login.html');
});

// Защищенная страница приложения
app.get('/app', (req, res) => {
  const token = req.cookies?.authToken;
  
  if (!token) {
    return res.redirect('/');
  }
  
  try {
    const jwt = require('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'content-fabric-secret-key';
    jwt.verify(token, JWT_SECRET);
    res.sendFile(__dirname + '/public/index.html');
  } catch (error) {
    res.redirect('/');
  }
});

// Статические файлы для фронтенда
app.use(express.static('public'));

// Обработка ошибок
app.use(errorHandler);

// Запуск сервера
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🎛️  Content Fabric запущен на порту ${PORT}`);
  console.log(`🌐 Локальный доступ: http://localhost:${PORT}`);
  console.log(`🌍 Внешний доступ: http://185.175.56.199:${PORT}`);
  console.log(`📡 API доступно по адресу http://185.175.56.199:${PORT}/api`);
  
  if (!process.env.OPENAI_API_KEY) {
    console.warn('⚠️  OPENAI_API_KEY не установлен! Создайте файл .env с вашим API ключом');
  }
});

module.exports = app;
