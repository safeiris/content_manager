/**
 * Content Fabric - Система смыслового производства контента
 * 
 * Трёхуровневая модель:
 * 1. Intent (смысл) - понимание цели, аудитории, тематики
 * 2. Skeleton (форма) - структура контента по JSON Schema
 * 3. Expression (речь) - живой человеческий текст
 */

const ProfileManager = require('./ProfileManager');
const RecoverySystem = require('./RecoverySystem');
const DebtLoadProfile = require('./DebtLoadProfile');
const StyleExamples = require('./StyleExamples');
const SEOGenerator = require('./SEOGenerator');

class ContentFabric {
  constructor(openaiClient) {
    this.openai = openaiClient;
    this.profileManager = new ProfileManager();
    this.recoverySystem = new RecoverySystem();
    this.pipeline = new ContentPipeline();
    
    // Добавляем профиль долговой нагрузки как основной
    const debtProfile = new DebtLoadProfile();
    debtProfile.addToProfileManager(this.profileManager);
    
    // Инициализируем примеры стилей
    this.styleExamples = new StyleExamples();
    
    // Инициализируем SEO генератор
    this.seoGenerator = new SEOGenerator();
  }

  /**
   * Основной метод генерации контента
   * @param {Object} request - Запрос на генерацию
   * @returns {Promise<Object>} Результат генерации
   */
  async generateContent(request) {
    try {
      // Этап 1: Intent - анализ цели и контекста
      const intent = await this.analyzeIntent(request);
      
      // Этап 2: Skeleton - построение структуры
      const skeleton = await this.buildSkeleton(intent);
      
      // Этап 3: Expression - генерация текста
      let expression = await this.generateExpression(skeleton, intent);
      
      // Этап 3.5: Проверка и корректировка длины
      const charCount = intent.charCount || '3500-6000';
      const minChars = parseInt(charCount.split('-')[0]) || 3500;
      const maxChars = parseInt(charCount.split('-')[1]) || 6000;
      
      expression = await this.validateAndAdjustLength(expression, minChars, maxChars);
      
      // Этап 4: Refinement - шлифовка
      const refined = await this.refineContent(expression, intent);
      
      // Этап 5: Analysis - финальная проверка
      const analysis = await this.analyzeContent(refined, intent);
      
      return {
        success: true,
        content: {
          intent,
          skeleton,
          expression: refined,
          analysis,
          metadata: this.generateMetadata(refined, intent)
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return this.handleError(error, request);
    }
  }

  /**
   * Определение тематики долговой нагрузки
   */
  isDebtRelatedTopic(prompt) {
    const debtKeywords = [
      'долговая нагрузка', 'кредитные риски', 'долг', 'кредит', 'заем',
      'финансовая устойчивость', 'платежеспособность', 'ликвидность',
      'коэффициент покрытия', 'коэффициент долговой нагрузки',
      'кредитоспособность', 'долговые обязательства', 'рефинансирование',
      'структура капитала', 'финансовые риски', 'банковские риски',
      'анализ кредитного портфеля', 'оценка заемщика', 'кредитный анализ'
    ];
    
    const lowerPrompt = prompt.toLowerCase();
    return debtKeywords.some(keyword => lowerPrompt.includes(keyword.toLowerCase()));
  }

  /**
   * Уровень 1: Intent - анализ смысла и цели
   */
  async analyzeIntent(request) {
    const keywords = request.params?.keywords || '';
    const inclusionMode = request.params?.inclusionMode || 'strict';
    const tone = request.params?.tone || 'профессиональный';
    const audience = request.params?.audience || '';
    const goal = request.params?.goal || '';
    const topic = request.params?.topic || '';
    const source = request.params?.source || '';
    const styleIntensity = request.params?.styleIntensity || '70';
    
    // Проверяем тематику и определяем стратегию
    let isDebtRelated = false;
    let prompt;
    
    if (topic === 'probankir') {
      // Probankir.ru - используем текущие настройки (долговая нагрузка)
      isDebtRelated = true;
      const debtProfile = new DebtLoadProfile();
      prompt = debtProfile.createDebtAnalysisPrompt(request);
    } else if (topic === 'style2' || topic === 'style3') {
      // Стиль2 и Стиль3 - пока используем те же настройки (заглушки)
      isDebtRelated = true;
      const debtProfile = new DebtLoadProfile();
      prompt = debtProfile.createDebtAnalysisPrompt(request);
    } else {
      // Проверяем, относится ли запрос к долговой нагрузке по содержимому
      isDebtRelated = this.isDebtRelatedTopic(request.prompt);
      
      if (isDebtRelated) {
        // Используем специализированный профиль для долговой нагрузки
        const debtProfile = new DebtLoadProfile();
        prompt = debtProfile.createDebtAnalysisPrompt(request);
      } else {
        // Используем общий анализ
        prompt = `
Проанализируй запрос на создание финансового документа и определи:

ЦЕЛЬ: ${goal || 'Зачем создается документ?'}
АУДИТОРИЯ: ${audience || 'Кто будет читать?'}
ТЕМАТИКА: О чем писать?
СТИЛЬ: ${tone} (дружелюбный/экспертный/строгий/профессиональный)
ОБЪЕМ: Сколько нужно?
СТРУКТУРА: Как организовать?
КЛЮЧЕВЫЕ СЛОВА: ${keywords}
РЕЖИМ ВХОЖДЕНИЙ: ${inclusionMode}

Запрос: "${request.prompt}"
Дополнительные параметры: ${JSON.stringify(request.params || {})}

Верни результат в формате JSON с полями:
- goal, audience, theme, style, volume, structure, keywords, inclusionMode, charCount
        `;
      }
    }

    const response = await this.openai.chat.completions.create({
      model: process.env.DEFAULT_MODEL || 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 4000
    });

    try {
      const responseText = response.choices[0].message.content;
      console.log('Raw response from analyzeIntent:', responseText);
      
      // Улучшенный JSON парсинг
      let jsonText = responseText;
      
      // Убираем markdown блоки
      jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      // Убираем текст до первой { и после последней }
      const firstBrace = jsonText.indexOf('{');
      const lastBrace = jsonText.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonText = jsonText.substring(firstBrace, lastBrace + 1);
      }
      
      // Попробуем парсинг
      try {
        const result = JSON.parse(jsonText);
        console.log('Found JSON in analyzeIntent:', result);
        return result;
      } catch (parseError) {
        console.log('JSON parse error in analyzeIntent:', parseError.message);
        
        // Альтернативный поиск JSON
        const lines = responseText.split('\n');
        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine.startsWith('{') && trimmedLine.endsWith('}')) {
            try {
              const result = JSON.parse(trimmedLine);
              console.log('Alternative JSON parse successful');
              return result;
            } catch (e) {
              continue;
            }
          }
        }
        
        // Поиск JSON в многострочном формате
        const multiLineMatch = responseText.match(/\{[\s\S]*?\}/);
        if (multiLineMatch) {
          try {
            const result = JSON.parse(multiLineMatch[0]);
            console.log('Multi-line JSON parse successful');
            return result;
          } catch (e) {
            console.log('Multi-line JSON parse failed');
          }
        }
      }
      
      console.log('JSON не найден в analyzeIntent, используем fallback');
      // Fallback если JSON не найден
        return {
          goal: request.prompt,
          audience: request.params?.audience || '',
          theme: 'финансы',
          style: request.params?.tone || 'профессиональный',
          volume: 'детальный',
          structure: 'статья',
          keywords: request.params?.keywords || '',
          inclusionMode: request.params?.inclusionMode || 'strict',
          charCount: request.params?.charCount || '3500-6000',
          structurePreset: request.params?.structurePreset || 'seo-article',
          includeFAQ: request.params?.includeFAQ || false,
          topic: request.params?.topic || '',
          source: request.params?.source || '',
          styleIntensity: request.params?.styleIntensity || '70',
          title: request.params?.title || '',
          materialStructure: request.params?.materialStructure || ''
        };
    } catch (error) {
      console.error('Ошибка парсинга JSON в analyzeIntent:', error);
      // Возвращаем дефолтные значения
      return {
        goal: request.prompt,
        audience: request.params?.audience || '',
        theme: 'финансы',
        style: request.params?.tone || 'профессиональный',
        volume: 'детальный',
        structure: 'статья',
        keywords: request.params?.keywords || '',
        inclusionMode: request.params?.inclusionMode || 'strict',
        charCount: request.params?.charCount || '3500-6000',
        structurePreset: request.params?.structurePreset || 'seo-article',
        includeFAQ: request.params?.includeFAQ || false,
        topic: request.params?.topic || '',
        source: request.params?.source || '',
        styleIntensity: request.params?.styleIntensity || '70',
        title: request.params?.title || '',
        materialStructure: request.params?.materialStructure || ''
      };
    }
  }

  /**
   * Уровень 2: Skeleton - построение структуры
   */
  async buildSkeleton(intent) {
    // Проверяем, является ли это SEO-статьей
    const isSeoArticle = intent.structurePreset === 'seo-article';
    
    let prompt = `
На основе анализа intent создай детальную структуру финансового документа:

INTENT: ${JSON.stringify(intent)}

Создай JSON Schema структуры для финансового документа:

- title: заголовок документа
- introduction: введение (контекст и цели)
- sections: массив основных разделов
- conclusion: заключение
- recommendations: рекомендации (если нужны)

Каждая секция должна содержать:
- heading: подзаголовок
- keyPoints: массив ключевых идей
- depth: уровень детализации (1-5)
- tone: тон секции
`;

    if (isSeoArticle) {
      prompt += `

SEO ТРЕБОВАНИЯ:
- H1, H2, H3 заголовки для иерархии
- FAQ секция для вопросов и ответов
- Ключевые слова в заголовках
- Структурированные данные для поисковиков
- Мета-описание (150-160 символов)
- Внутренние ссылки и переходы
- Список ключевых терминов
- Практические примеры и кейсы

SEO СТРУКТУРА:
1. H1 - главный заголовок с ключевым словом
2. H2 - основные разделы с LSI ключевыми словами
3. H3 - подразделы с длинными хвостами
4. FAQ - часто задаваемые вопросы
5. Заключение с призывом к действию
      `;
    }

    // Добавляем FAQ если требуется
    if (intent.includeFAQ) {
      prompt += `

FAQ ТРЕБОВАНИЯ:
- ОБЯЗАТЕЛЬНО создай секцию "Часто задаваемые вопросы" в конце статьи
- Используй формат: Вопрос: ... Ответ: ...
- Включи 5-7 вопросов по теме
- Ответы должны быть развернутыми и полезными (минимум 100-150 слов каждый)
- Вопросы должны покрывать основные аспекты темы
- Используй ключевые слова в вопросах и ответах
- Сделай FAQ частью общего объема текста
- Примеры вопросов:
  * Что значит долговая нагрузка?
  * Как рассчитать коэффициент долговой нагрузки?
  * Какие ограничения центробанка по долговой нагрузке?
  * Как снизить долговую нагрузку?
  * Можно ли взять кредит с высокой долговой нагрузкой?
      `;
    } else {
      prompt += `

СТРУКТУРА ДОКУМЕНТА:
1. Введение и контекст
2. Основные разделы по теме
3. Анализ и выводы
4. Практические рекомендации
5. Заключение
`;
    }

    prompt += `

Верни только валидный JSON без дополнительного текста.
    `;

    const response = await this.openai.chat.completions.create({
      model: process.env.DEFAULT_MODEL || 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 3000
    });

    try {
      const responseText = response.choices[0].message.content;
      console.log('Raw response from buildSkeleton:', responseText);
      
      // Улучшенный JSON парсинг
      let jsonText = responseText;
      
      // Убираем markdown блоки
      jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      // Убираем текст до первой { и после последней }
      const firstBrace = jsonText.indexOf('{');
      const lastBrace = jsonText.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonText = jsonText.substring(firstBrace, lastBrace + 1);
      }
      
      // Попробуем парсинг
      try {
        const result = JSON.parse(jsonText);
        console.log('Found JSON in buildSkeleton:', result);
        return result;
      } catch (parseError) {
        console.log('JSON parse error in buildSkeleton:', parseError.message);
        
        // Альтернативный поиск JSON
        const lines = responseText.split('\n');
        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine.startsWith('{') && trimmedLine.endsWith('}')) {
            try {
              const result = JSON.parse(trimmedLine);
              console.log('Alternative JSON parse successful');
              return result;
            } catch (e) {
              continue;
            }
          }
        }
        
        // Поиск JSON в многострочном формате
        const multiLineMatch = responseText.match(/\{[\s\S]*?\}/);
        if (multiLineMatch) {
          try {
            const result = JSON.parse(multiLineMatch[0]);
            console.log('Multi-line JSON parse successful');
            return result;
          } catch (e) {
            console.log('Multi-line JSON parse failed');
          }
        }
      }
      
      console.log('JSON не найден в buildSkeleton, используем fallback');
      return {
        title: "Долговая нагрузка: что это значит и как её грамотно снизить",
        introduction: "Введение в тему долговой нагрузки",
        sections: [
          { title: "Что такое долговая нагрузка", content: "Определение и основные понятия" },
          { title: "Как рассчитать долговую нагрузку", content: "Методы расчета и формулы" },
          { title: "Нормативы и ограничения", content: "Регуляторные требования" },
          { title: "Способы снижения долговой нагрузки", content: "Практические рекомендации" }
        ],
        conclusion: "Заключение и выводы"
      };
    } catch (error) {
      console.log('Ошибка парсинга JSON в buildSkeleton:', error.message);
      return {
        title: "Долговая нагрузка: что это значит и как её грамотно снизить",
        introduction: "Введение в тему долговой нагрузки",
        sections: [
          { title: "Что такое долговая нагрузка", content: "Определение и основные понятия" },
          { title: "Как рассчитать долговую нагрузку", content: "Методы расчета и формулы" },
          { title: "Нормативы и ограничения", content: "Регуляторные требования" },
          { title: "Способы снижения долговой нагрузки", content: "Практические рекомендации" }
        ],
        conclusion: "Заключение и выводы"
      };
    }
  }

  /**
   * Уровень 3: Expression - генерация живого текста
   */
  async generateExpression(skeleton, intent) {
    const charCount = intent.charCount || '3500-6000';
    const minChars = parseInt(charCount.split('-')[0]) || 3500;
    const maxChars = parseInt(charCount.split('-')[1]) || 6000;
    const keywords = intent.keywords || '';
    const inclusionMode = intent.inclusionMode || 'strict';
    const tone = intent.style || 'профессиональный';
    const source = intent.source || '';
    const styleIntensity = intent.styleIntensity || '70';
    
    // Получаем образец стиля из StyleExamples
    const styleExample = this.styleExamples.getStyleExample(tone, 'долговая нагрузка');
    
    // Определяем тон с учетом образца стиля
    let toneInstructions = '';
    
    switch(tone.toLowerCase()) {
      case 'дружелюбный':
        toneInstructions = 'Дружелюбный, понятный тон, избегай сложной терминологии, используй примеры из жизни';
        break;
      case 'экспертный':
        toneInstructions = 'Экспертный тон с глубоким анализом, используй профессиональную терминологию, приводи статистику';
        break;
      case 'строгий':
        toneInstructions = 'Строгий, официальный тон, формальный стиль изложения, минимум эмоций';
        break;
      case 'профессиональный':
        toneInstructions = 'Профессиональный, сбалансированный тон, четкая структура, объективный анализ';
        break;
    }
    
    // Определяем режим вхождений ключевых слов
    let keywordInstructions = '';
    if (keywords) {
      switch(inclusionMode) {
        case 'strict':
          keywordInstructions = `ОБЯЗАТЕЛЬНО включи следующие ключевые слова точно как указано: ${keywords}`;
          break;
        case 'soft':
          keywordInstructions = `Включи ключевые слова и их синонимы: ${keywords}. Можно использовать словоформы и близкие по смыслу выражения`;
          break;
        case 'anti-spam':
          keywordInstructions = `Включи ключевые слова естественно: ${keywords}. Избегай переспама, используй ключевые слова в разных формах и контекстах`;
          break;
      }
    }
    
    // Проверяем, является ли это SEO-статьей
    const isSeoArticle = intent.structurePreset === 'seo-article';
    
    let prompt = `
Создай ДЕТАЛЬНУЮ SEO-статью на тему долговой нагрузки:

ОБЯЗАТЕЛЬНАЯ СТРУКТУРА:
H1: "Долговая нагрузка: что это значит и как её грамотно снизить"
H2: "Что такое долговая нагрузка"
H2: "Как рассчитать долговую нагрузку" 
H2: "Нормативы и ограничения центробанка"
H2: "Способы снижения долговой нагрузки"
H3: "Практические рекомендации"
H3: "Примеры расчетов"

SKELETON: ${JSON.stringify(skeleton)}
INTENT: ${JSON.stringify(intent)}

ОБРАЗЕЦ СТИЛЯ (${tone}):
"${styleExample.text}"

ИСТОЧНИК СТИЛЯ:
- Источник: ${source || 'Не указан'}
- Степень использования: ${styleIntensity}%
- ${source ? `Используй стиль ${source} как дополнительный ориентир` : 'Используй только базовый образец стиля'}

КРИТИЧЕСКИЕ ТРЕБОВАНИЯ:
- Документ должен содержать ТОЧНО от ${minChars} до ${maxChars} символов
- НЕ ДОПУСКАЕТСЯ создавать тексты короче указанного диапазона
- ОБЯЗАТЕЛЬНО включи ВСЕ ключевые слова из списка
- ОБЯЗАТЕЛЬНО добавь FAQ секцию с 5-7 вопросами
- Используй SEO-структуру с H1, H2, H3 заголовками
- Каждый раздел должен быть развернутым и информативным
- Добавляй статистику, данные, кейсы и реальные примеры
- Расширяй каждый абзац дополнительными деталями
- Включай конкретные цифры, проценты, формулы
- Добавляй реальные примеры расчетов
- Предоставляй практические советы и рекомендации
- Объясняй сложные концепции простым языком

ОБЯЗАТЕЛЬНЫЕ КЛЮЧЕВЫЕ СЛОВА ДЛЯ ВКЛЮЧЕНИЯ:
- большая долговая нагрузка
- коэффициент долговой нагрузки
- долговая нагрузка по кредитам
- уровень долговой нагрузки
- кредитная долговая нагрузка
- ограничения центробанка по долговой нагрузке
- займ с высокой долговой нагрузкой
- кредит с высокой долговой нагрузкой
- что значит долговая нагрузка
- снижение долговой нагрузки
- взять кредит с долговой нагрузкой

СТИЛЬ И СОДЕРЖАНИЕ:
- ${toneInstructions}
- Понятное изложение сложных концепций
- Структурированная подача информации
- Конкретные примеры и данные
- Практические рекомендации
- Объективный и информативный тон
- Дружелюбный и понятный тон

КЛЮЧЕВЫЕ СЛОВА: ${keywordInstructions}
`;

    if (isSeoArticle) {
      prompt += `

SEO ТРЕБОВАНИЯ:
- Используй H1, H2, H3 заголовки для иерархии
- Размести ключевые слова в заголовках естественно
- Добавь внутренние ссылки и переходы
- Создай список ключевых терминов
- Включи практические примеры и кейсы
- Добавь призыв к действию в заключении
- Используй LSI ключевые слова (синонимы и связанные термины)

SEO СТРУКТУРА:
1. H1 - главный заголовок с основным ключевым словом
2. H2 - основные разделы с LSI ключевыми словами
3. H3 - подразделы с длинными хвостами
4. FAQ - часто задаваемые вопросы (формат: Вопрос: ... Ответ: ...)
5. Заключение с призывом к действию

ВАЖНО ДЛЯ SEO:
- Заголовки должны содержать ключевые слова
- Каждый раздел должен быть информативным
- Используй нумерованные и маркированные списки
- Добавь переходы между разделами
- Включи практические советы и рекомендации
`;
    }

    prompt += `

СТИЛЬ ДОКУМЕНТА:
- Используй образец стиля выше как эталон для тона, семантики и структуры
- НЕ копируй готовые фразы, а создавай оригинальный контент в том же стиле
- Адаптируй манеру изложения под свою тему, сохраняя тон и подход
- Логичная структура изложения
- Четкие разделы и подразделы
- Примеры и кейсы для иллюстрации
- Практические советы и рекомендации
- ${toneInstructions}

ВАЖНО: 
1. Документ должен содержать ТОЧНО от ${minChars} до ${maxChars} символов
2. ${keywordInstructions}
3. Следуй тону: ${tone}
4. Используй образец стиля как эталон качества и манеры изложения
5. НЕ копируй готовые фразы, создавай оригинальный контент в том же стиле
6. Адаптируй семантику и структуру под свою тему

СОЗДАЙ ПОЛНЫЙ ФИНАНСОВЫЙ ДОКУМЕНТ, следуя структуре skeleton и включая:
1. Введение с контекстом и целями
2. Основные разделы с детальным раскрытием темы
3. Практические примеры и кейсы
4. Конкретные рекомендации
5. Заключение с ключевыми выводами

Документ должен быть полезен для целевой аудитории и содержать практическую ценность.
    `;

    const response = await this.openai.chat.completions.create({
      model: process.env.DEFAULT_MODEL || 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: parseInt(process.env.MAX_TOKENS) || 30000
    });

    return response.choices[0].message.content;
  }

  /**
   * Проверка и корректировка длины текста
   */
  async validateAndAdjustLength(text, targetMin, targetMax) {
    const currentLength = text.length;
    
    if (currentLength < targetMin) {
      // Текст слишком короткий - нужно расширить
      const expansionPrompt = `
КРИТИЧЕСКАЯ ПРОБЛЕМА: ТЕКСТ СЛИШКОМ КОРОТКИЙ!

Текущий текст содержит ${currentLength} символов, но требуется минимум ${targetMin} символов.

ОБЯЗАТЕЛЬНО РАСШИРЬ ТЕКСТ ДО ${targetMin}-${targetMax} СИМВОЛОВ:

1. СТРУКТУРА SEO-СТАТЬИ:
- H1: "Долговая нагрузка: что это значит и как её грамотно снизить"
- H2: "Что такое долговая нагрузка"
- H2: "Как рассчитать долговую нагрузку"
- H2: "Нормативы и ограничения"
- H2: "Способы снижения долговой нагрузки"
- H3: "Практические рекомендации"
- H3: "Примеры расчетов"

2. ОБЯЗАТЕЛЬНО ВКЛЮЧИ ВСЕ КЛЮЧЕВЫЕ СЛОВА:
- большая долговая нагрузка
- коэффициент долговой нагрузки
- долговая нагрузка по кредитам
- уровень долговой нагрузки
- кредитная долговая нагрузка
- ограничения центробанка по долговой нагрузке
- займ с высокой долговой нагрузкой
- кредит с высокой долговой нагрузкой
- что значит долговая нагрузка
- снижение долговой нагрузки
- взять кредит с долговой нагрузкой

3. ОБЯЗАТЕЛЬНО ДОБАВЬ FAQ СЕКЦИЮ:
- 5-7 вопросов и развернутых ответов
- Каждый ответ минимум 100-150 слов
- Используй ключевые слова в вопросах и ответах

4. РАСШИРЬ КАЖДЫЙ РАЗДЕЛ:
- Добавь статистику и данные
- Включи реальные примеры расчетов
- Добавь практические советы
- Расскажи о рисках и последствиях
- Включи информацию о регуляторах

ТЕКУЩИЙ ТЕКСТ:
${text}

НОВЫЙ ТЕКСТ ДОЛЖЕН СОДЕРЖАТЬ ОТ ${targetMin} ДО ${targetMax} СИМВОЛОВ!
      `;
      
      const response = await this.openai.chat.completions.create({
        model: process.env.DEFAULT_MODEL || 'gpt-4',
        messages: [{ role: 'user', content: expansionPrompt }],
        max_tokens: 4000
      });
      
      return response.choices[0].message.content;
    } else if (currentLength > targetMax) {
      // Текст слишком длинный - нужно сократить
      const reductionPrompt = `
Текст слишком длинный (${currentLength} символов). Нужно сократить до ${targetMin}-${targetMax} символов.

ТЕКУЩИЙ ТЕКСТ:
${text}

СОКРАТИ ТЕКСТ:
- Убери избыточные детали
- Сократи примеры, оставив самые важные
- Сделай изложение более лаконичным
- Сохрани структуру и ключевые моменты

Новый текст должен содержать от ${targetMin} до ${targetMax} символов.
      `;
      
      const response = await this.openai.chat.completions.create({
        model: process.env.DEFAULT_MODEL || 'gpt-4',
        messages: [{ role: 'user', content: reductionPrompt }],
        max_tokens: 4000
      });
      
      return response.choices[0].message.content;
    }
    
    return text; // Длина в норме
  }

  /**
   * Этап 4: Refinement - шлифовка контента
   */
  async refineContent(expression, intent) {
    const prompt = `
Отредактируй и улучши следующий текст:

ТЕКСТ: ${expression}
INTENT: ${JSON.stringify(intent)}

Улучшения:
- Проверь логику и связность
- Улучши ритм и читаемость
- Добавь эмоциональные акценты где нужно
- Убери повторы и лишние слова
- Сделай переходы более плавными
- Проверь соответствие целям из intent

Верни улучшенный текст.
    `;

    const response = await this.openai.chat.completions.create({
      model: process.env.DEFAULT_MODEL || 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: parseInt(process.env.MAX_TOKENS) || 30000
    });

    return response.choices[0].message.content;
  }

  /**
   * Этап 5: Analysis - финальная проверка
   */
  async analyzeContent(content, intent) {
    const prompt = `
Проанализируй качество созданного контента:

КОНТЕНТ: ${content}
INTENT: ${JSON.stringify(intent)}

Оцени по критериям (1-10):
- Соответствие цели
- Качество для целевой аудитории
- Структура и логика
- Язык и стиль
- Эмоциональное воздействие
- Общая эффективность

Также укажи:
- Длину в словах и символах
- Основные темы
- Рекомендации по улучшению

Верни результат в формате JSON.
    `;

    const response = await this.openai.chat.completions.create({
      model: process.env.DEFAULT_MODEL || 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 4000
    });

    try {
      const responseText = response.choices[0].message.content;
      console.log('Raw response from analyzeContent:', responseText);
      
      // Более агрессивный поиск JSON
      let jsonText = responseText;
      
      // Убираем markdown блоки и лишний текст
      jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      // Ищем JSON объект более точно
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        let cleanJson = jsonMatch[0].trim();
        
        // Дополнительная очистка
        cleanJson = cleanJson.replace(/^[^{]*/, ''); // Убираем текст до первой {
        cleanJson = cleanJson.replace(/[^}]*$/, ''); // Убираем текст после последней }
        
        try {
          console.log('Found JSON in analyzeContent:', cleanJson);
          return JSON.parse(cleanJson);
        } catch (parseError) {
          console.log('JSON parse error in analyzeContent:', parseError.message);
          // Попробуем найти JSON в другом месте
          const alternativeMatch = responseText.match(/\{[\s\S]*\}/);
          if (alternativeMatch) {
            try {
              return JSON.parse(alternativeMatch[0]);
            } catch (e) {
              console.log('Alternative JSON parse failed');
            }
          }
        }
      } else {
        console.log('JSON не найден в analyzeContent, используем fallback');
        return {
          quality: 7,
          length: content.length,
          wordCount: content.split(' ').length,
          charCount: content.length,
          themes: ['долговая нагрузка', 'финансы'],
          recommendations: ['Добавить больше примеров', 'Расширить практические советы']
        };
      }
    } catch (error) {
      console.log('Ошибка парсинга JSON в analyzeContent:', error.message);
      return {
        quality: 7,
        length: content.length,
        wordCount: content.split(' ').length,
        charCount: content.length,
        themes: ['долговая нагрузка', 'финансы'],
        recommendations: ['Добавить больше примеров', 'Расширить практические советы']
      };
    }
  }

  /**
   * Генерация метаданных
   */
  generateMetadata(content, intent) {
    const isSeoArticle = intent.structurePreset === 'seo-article';
    const keywords = intent.keywords ? intent.keywords.split('\n').filter(k => k.trim()) : [];
    
    const baseMetadata = {
      wordCount: content.split(' ').length,
      charCount: content.length,
      estimatedReadTime: Math.ceil(content.split(' ').length / 200),
      createdAt: new Date().toISOString(),
      intent: intent,
      version: '1.0.0'
    };

    if (isSeoArticle) {
      // Генерируем SEO метаданные
      const seoMetadata = {
        ...baseMetadata,
        title: this.extractTitle(content),
        metaDescription: this.generateMetaDescription(content, keywords),
        keywords: keywords,
        url: `https://content-fabric.com/article/${Date.now()}`,
        image: 'https://content-fabric.com/default-article-image.jpg',
        faq: this.extractFAQ(content),
        howTo: this.extractHowTo(content),
        structuredData: this.seoGenerator.generateStructuredData(content, {
          ...baseMetadata,
          title: this.extractTitle(content),
          metaDescription: this.generateMetaDescription(content, keywords),
          keywords: keywords
        })
      };

      return seoMetadata;
    }

    return baseMetadata;
  }

  /**
   * Извлечение заголовка из контента
   */
  extractTitle(content) {
    const lines = content.split('\n');
    const firstLine = lines.find(line => line.trim().length > 0);
    return firstLine?.trim().substring(0, 60) || 'Финансовая статья';
  }

  /**
   * Генерация мета-описания
   */
  generateMetaDescription(content, keywords) {
    // Ищем первое предложение длиной 150-160 символов
    const sentences = content.split(/[.!?]/);
    let description = '';
    
    for (const sentence of sentences) {
      if (description.length + sentence.length <= 160) {
        description += sentence + '.';
      } else {
        break;
      }
    }
    
    // Добавляем ключевые слова, если есть место
    if (keywords.length > 0 && description.length < 140) {
      const keyword = keywords[0];
      if (description.length + keyword.length < 160) {
        description += ` ${keyword}.`;
      }
    }
    
    return description.trim() || content.substring(0, 160) + '...';
  }

  /**
   * Извлечение FAQ из контента
   */
  extractFAQ(content) {
    const faqPattern = /(?:Вопрос:|Q:|В:)\s*(.+?)\s*(?:Ответ:|A:|О:)\s*(.+?)(?=\n\n|\nВопрос:|\nQ:|\nВ:|$)/gs;
    const matches = [...content.matchAll(faqPattern)];
    
    return matches.map(match => ({
      question: match[1].trim(),
      answer: match[2].trim()
    }));
  }

  /**
   * Извлечение пошагового руководства
   */
  extractHowTo(content) {
    const stepPattern = /(?:Шаг|Этап|Пункт)\s*\d+[.:]\s*(.+?)(?=\n(?:Шаг|Этап|Пункт)\s*\d+[.:]|$)/gs;
    const matches = [...content.matchAll(stepPattern)];
    
    return {
      steps: matches.map((match, index) => ({
        name: `Шаг ${index + 1}`,
        description: match[1].trim(),
        url: `#step-${index + 1}`
      }))
    };
  }

  /**
   * Обработка ошибок с fallback
   */
  async handleError(error, request) {
    console.error('Content Fabric Error:', error);
    
    // Использование системы восстановления
    const context = {
      originalPrompt: request.prompt,
      params: request.params,
      stage: 'generation'
    };
    
    const recoveryResult = await this.recoverySystem.recover(error, context, this.openai);
    
    if (recoveryResult.success) {
      return {
        success: true,
        content: {
          expression: recoveryResult.content,
          fallback: true,
          strategy: recoveryResult.strategy,
          metadata: {
            wordCount: recoveryResult.content.split(' ').length,
            createdAt: new Date().toISOString(),
            fallback: true
          }
        },
        timestamp: new Date().toISOString()
      };
    } else {
      return {
        success: false,
        error: error.message,
        fallbackError: recoveryResult.fallbackError,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Fallback генерация при ошибках
   */
  async generateFallbackContent(request) {
    const keywords = request.params?.keywords || '';
    const charCount = request.params?.charCount || '3500-6000';
    const includeFAQ = request.params?.includeFAQ || false;
    const tone = request.params?.tone || 'дружелюбный';
    const audience = request.params?.audience || 'Все, кто планирует брать кредиты или уже имеет долговые обязательства';
    
    // Извлекаем диапазон символов
    const [minChars, maxChars] = charCount.split('-').map(n => parseInt(n.trim()));
    
    // Получаем образец стиля
    const styleExample = this.styleExamples.getStyleExample(tone, 'долговая нагрузка');
    
    const enhancedPrompt = `
Создай ПОЛНОЦЕННУЮ SEO-статью на тему долговой нагрузки согласно ТЗ:

ОБЯЗАТЕЛЬНАЯ СТРУКТУРА:
H1: "Долговая нагрузка: что это значит и как её грамотно снизить"
H2: "Что такое долговая нагрузка и почему она важна"
H2: "Как банки рассчитывают коэффициент долговой нагрузки" 
H2: "Как самостоятельно рассчитать свой уровень долговой нагрузки"
H2: "Нормативы и ограничения Центробанка по долговой нагрузке"
H2: "Практические способы снижения долговой нагрузки"
H3: "Рефинансирование и консолидация долгов"
H3: "Оптимизация бюджета и увеличение доходов"
H3: "Переговоры с кредиторами"

КРИТИЧЕСКИЕ ТРЕБОВАНИЯ:
- Документ должен содержать ТОЧНО от ${minChars} до ${maxChars} символов
- НЕ ДОПУСКАЕТСЯ создавать тексты короче указанного диапазона
- ОБЯЗАТЕЛЬНО включи ВСЕ 11 ключевых слов из списка ниже
- ОБЯЗАТЕЛЬНО добавь FAQ секцию с 5-7 развернутыми вопросами
- Используй SEO-структуру с H1, H2, H3 заголовками
- Каждый раздел должен быть развернутым и информативным
- Добавляй статистику, данные, кейсы и реальные примеры
- Включай конкретные цифры, проценты, формулы
- Добавляй реальные примеры расчетов
- Предоставляй практические советы и рекомендации
- Объясняй сложные концепции простым языком

ОБЯЗАТЕЛЬНЫЕ КЛЮЧЕВЫЕ СЛОВА ДЛЯ ВКЛЮЧЕНИЯ (ВСЕ 11):
1. большая долговая нагрузка
2. коэффициент долговой нагрузки  
3. долговая нагрузка по кредитам
4. уровень долговой нагрузки
5. кредитная долговая нагрузка
6. ограничения центробанка по долговой нагрузке
7. займ с высокой долговой нагрузкой
8. кредит с высокой долговой нагрузкой
9. что значит долговая нагрузка
10. снижение долговой нагрузки
11. взять кредит с долговой нагрузкой

ДОПОЛНИТЕЛЬНЫЕ КЛЮЧЕВЫЕ СЛОВА: ${keywords}

ОБРАЗЕЦ СТИЛЯ (${tone}):
"${styleExample.text}"

СТИЛЬ И СОДЕРЖАНИЕ:
- ${tone} тон изложения
- Понятное изложение сложных концепций
- Структурированная подача информации
- Конкретные примеры и данные
- Практические рекомендации
- Объективный и информативный тон
- Используй образец стиля как эталон для тона, семантики и структуры
- НЕ копируй готовые фразы, создавай оригинальный контент в том же стиле
- Адаптируй манеру изложения под свою тему, сохраняя тон и подход

ДЕТАЛЬНЫЕ ТРЕБОВАНИЯ К СОДЕРЖАНИЮ:
- Включи конкретные нормативы Центробанка РФ с цифрами
- Добавь реальные примеры расчетов с формулами
- Предоставь статистику по долговой нагрузке в России
- Включи кейсы успешного снижения долговой нагрузки
- Добавь таблицы с пороговыми значениями
- Включи пошаговые инструкции
- Предоставь контакты и ресурсы для получения помощи

FAQ СЕКЦИЯ (обязательно):
1. "Что значит долговая нагрузка?" - развернутый ответ 100-150 слов
2. "Как рассчитать коэффициент долговой нагрузки?" - с формулой и примером
3. "Какие ограничения центробанка по долговой нагрузке?" - с актуальными нормативами
4. "Как снизить долговую нагрузку?" - практические советы
5. "Можно ли взять кредит с высокой долговой нагрузкой?" - риски и последствия
6. "Что делать, если долговая нагрузка критическая?" - план действий
7. "Как банки оценивают долговую нагрузку?" - критерии и требования

ВАЖНО: 
1. Документ должен содержать ТОЧНО от ${minChars} до ${maxChars} символов
2. Включи ВСЕ 11 обязательных ключевых слов
3. Следуй тону: ${tone}
4. Используй образец стиля как эталон качества
5. Создай полноценную SEO-статью с практической ценностью

FAQ ТРЕБОВАНИЯ:
${includeFAQ ? 'ОБЯЗАТЕЛЬНО добавь FAQ секцию с 5-7 вопросами и развернутыми ответами' : 'FAQ секция не требуется'}

РАСШИРЬ КАЖДЫЙ РАЗДЕЛ:
- Добавляй статистику и данные
- Включай реальные примеры расчетов
- Предоставляй практические советы
- Объясняй сложные концепции простым языком
- Добавляй предупреждения о рисках
    `;
    
    const response = await this.openai.chat.completions.create({
      model: process.env.DEFAULT_MODEL || 'gpt-4',
      messages: [{ role: 'user', content: enhancedPrompt }],
      max_tokens: 40000
    });

    return {
      expression: response.choices[0].message.content,
      fallback: true,
      metadata: {
        wordCount: response.choices[0].message.content.split(' ').length,
        charCount: response.choices[0].message.content.length,
        createdAt: new Date().toISOString()
      }
    };
  }
}

/**
 * Pipeline обработки контента
 */
class ContentPipeline {
  constructor() {
    this.stages = ['intent', 'skeleton', 'expression', 'refine', 'analysis'];
    this.status = 'idle';
  }

  async process(request, fabric) {
    this.status = 'processing';
    const results = {};
    
    for (const stage of this.stages) {
      try {
        results[stage] = await fabric[`${stage}Content`](request);
        this.status = `${stage}_completed`;
      } catch (error) {
        this.status = `error_at_${stage}`;
        throw error;
      }
    }
    
    this.status = 'completed';
    return results;
  }
}

module.exports = { ContentFabric, ContentPipeline };

