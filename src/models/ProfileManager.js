/**
 * ProfileManager - Система управления профилями контента
 * 
 * Профили содержат культурную матрицу системы:
 * - Темы и их контекст
 * - Тональности и стили
 * - Цели и аудитории
 * - Шаблоны и паттерны
 */

class ProfileManager {
  constructor() {
    this.profiles = new Map();
    this.contexts = new Map();
    this.initializeDefaultProfiles();
  }

  /**
   * Инициализация стандартных профилей
   */
  initializeDefaultProfiles() {
    // Бизнес-профиль
    this.addProfile('business', {
      name: 'Бизнес-контент',
      description: 'Для деловых текстов, презентаций, отчетов',
      tone: 'формальный',
      audience: 'профессионалы',
      themes: ['стратегия', 'управление', 'финансы', 'маркетинг'],
      language: {
        style: 'академический',
        complexity: 'высокий',
        formality: 'высокая'
      },
      structure: {
        preferredFormat: 'статья',
        sections: ['введение', 'анализ', 'рекомендации', 'заключение'],
        depth: 'подробный'
      },
      goals: ['информировать', 'убеждать', 'анализировать']
    });

    // Маркетинговый профиль
    this.addProfile('marketing', {
      name: 'Маркетинговый контент',
      description: 'Для продаж, рекламы, привлечения клиентов',
      tone: 'убедительный',
      audience: 'потенциальные клиенты',
      themes: ['продукты', 'услуги', 'преимущества', 'решения'],
      language: {
        style: 'продающий',
        complexity: 'средний',
        formality: 'средняя'
      },
      structure: {
        preferredFormat: 'продающий текст',
        sections: ['проблема', 'решение', 'преимущества', 'призыв к действию'],
        depth: 'средний'
      },
      goals: ['продавать', 'привлекать', 'конвертировать']
    });

    // Образовательный профиль
    this.addProfile('educational', {
      name: 'Образовательный контент',
      description: 'Для обучения, объяснения сложных тем',
      tone: 'понятный',
      audience: 'студенты, изучающие',
      themes: ['концепции', 'методы', 'примеры', 'практика'],
      language: {
        style: 'объясняющий',
        complexity: 'адаптивный',
        formality: 'средняя'
      },
      structure: {
        preferredFormat: 'учебный материал',
        sections: ['теория', 'примеры', 'упражнения', 'резюме'],
        depth: 'подробный'
      },
      goals: ['обучать', 'объяснять', 'развивать']
    });

    // Креативный профиль
    this.addProfile('creative', {
      name: 'Креативный контент',
      description: 'Для блогов, историй, развлекательного контента',
      tone: 'живой',
      audience: 'широкая аудитория',
      themes: ['истории', 'тренды', 'мнения', 'развлечения'],
      language: {
        style: 'разговорный',
        complexity: 'низкий',
        formality: 'низкая'
      },
      structure: {
        preferredFormat: 'блог-пост',
        sections: ['зацепка', 'развитие', 'кульминация', 'развязка'],
        depth: 'средний'
      },
      goals: ['развлекать', 'вдохновлять', 'вовлекать']
    });
  }

  /**
   * Добавление нового профиля
   */
  addProfile(id, profile) {
    this.profiles.set(id, {
      id,
      ...profile,
      createdAt: new Date().toISOString(),
      version: '1.0.0'
    });
  }

  /**
   * Получение профиля по ID
   */
  getProfile(id) {
    return this.profiles.get(id);
  }

  /**
   * Получение всех профилей
   */
  getAllProfiles() {
    return Array.from(this.profiles.values());
  }

  /**
   * Анализ запроса и выбор подходящего профиля
   */
  analyzeRequestForProfile(request) {
    const { prompt, params = {} } = request;
    
    // Анализ ключевых слов в промпте
    const keywords = this.extractKeywords(prompt);
    
    // Анализ параметров
    const audience = params.audience;
    const tone = params.tone;
    const style = params.style;
    
    // Подбор профиля на основе анализа
    let bestProfile = null;
    let bestScore = 0;
    
    for (const [id, profile] of this.profiles) {
      let score = 0;
      
      // Проверка соответствия аудитории
      if (audience && this.matchesAudience(audience, profile.audience)) {
        score += 3;
      }
      
      // Проверка соответствия тона
      if (tone && this.matchesTone(tone, profile.tone)) {
        score += 3;
      }
      
      // Проверка соответствия тем
      const themeMatches = this.countThemeMatches(keywords, profile.themes);
      score += themeMatches * 2;
      
      // Проверка соответствия целей
      const goalMatches = this.countGoalMatches(keywords, profile.goals);
      score += goalMatches * 1.5;
      
      if (score > bestScore) {
        bestScore = score;
        bestProfile = profile;
      }
    }
    
    return {
      profile: bestProfile,
      score: bestScore,
      confidence: Math.min(bestScore / 10, 1)
    };
  }

  /**
   * Извлечение ключевых слов из текста
   */
  extractKeywords(text) {
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3);
    
    // Простая фильтрация стоп-слов
    const stopWords = ['это', 'что', 'как', 'для', 'или', 'но', 'если', 'когда', 'где', 'почему'];
    return words.filter(word => !stopWords.includes(word));
  }

  /**
   * Проверка соответствия аудитории
   */
  matchesAudience(requestAudience, profileAudience) {
    const audienceMap = {
      'professionals': ['профессионалы', 'эксперты', 'специалисты'],
      'students': ['студенты', 'изучающие', 'обучающиеся'],
      'general': ['широкая аудитория', 'все', 'люди'],
      'experts': ['эксперты', 'профессионалы', 'специалисты']
    };
    
    const requestTerms = audienceMap[requestAudience] || [];
    return requestTerms.some(term => 
      profileAudience.toLowerCase().includes(term)
    );
  }

  /**
   * Проверка соответствия тона
   */
  matchesTone(requestTone, profileTone) {
    const toneMap = {
      'formal': ['формальный', 'деловой', 'академический'],
      'informal': ['неформальный', 'разговорный', 'живой'],
      'persuasive': ['убедительный', 'продающий', 'мотивирующий'],
      'creative': ['креативный', 'творческий', 'оригинальный']
    };
    
    const requestTerms = toneMap[requestTone] || [];
    return requestTerms.some(term => 
      profileTone.toLowerCase().includes(term)
    );
  }

  /**
   * Подсчет совпадений тем
   */
  countThemeMatches(keywords, profileThemes) {
    return keywords.filter(keyword => 
      profileThemes.some(theme => 
        theme.toLowerCase().includes(keyword) || 
        keyword.includes(theme.toLowerCase())
      )
    ).length;
  }

  /**
   * Подсчет совпадений целей
   */
  countGoalMatches(keywords, profileGoals) {
    return keywords.filter(keyword => 
      profileGoals.some(goal => 
        goal.toLowerCase().includes(keyword) || 
        keyword.includes(goal.toLowerCase())
      )
    ).length;
  }

  /**
   * Создание контекста на основе профиля
   */
  createContext(profile, request) {
    if (!profile) {
      // Возвращаем дефолтный контекст если профиль не найден
      return {
        profile: 'default',
        audience: 'general',
        tone: 'professional',
        themes: ['finance'],
        goals: ['inform'],
        language: {
          style: 'professional',
          complexity: 'medium',
          formality: 'medium'
        },
        structure: {
          preferredFormat: 'article',
          sections: ['introduction', 'main', 'conclusion'],
          depth: 'medium'
        },
        request: {
          prompt: request.prompt,
          params: request.params
        },
        createdAt: new Date().toISOString()
      };
    }
    
    return {
      profile: profile.id,
      audience: profile.audience,
      tone: profile.tone,
      themes: profile.themes,
      goals: profile.goals,
      language: profile.language,
      structure: profile.structure,
      request: {
        prompt: request.prompt,
        params: request.params
      },
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Обновление профиля
   */
  updateProfile(id, updates) {
    const profile = this.profiles.get(id);
    if (!profile) {
      throw new Error(`Профиль с ID ${id} не найден`);
    }
    
    const updatedProfile = {
      ...profile,
      ...updates,
      updatedAt: new Date().toISOString(),
      version: this.incrementVersion(profile.version)
    };
    
    this.profiles.set(id, updatedProfile);
    return updatedProfile;
  }

  /**
   * Удаление профиля
   */
  deleteProfile(id) {
    if (!this.profiles.has(id)) {
      throw new Error(`Профиль с ID ${id} не найден`);
    }
    
    this.profiles.delete(id);
    return true;
  }

  /**
   * Инкремент версии
   */
  incrementVersion(version) {
    const [major, minor, patch] = version.split('.').map(Number);
    return `${major}.${minor}.${patch + 1}`;
  }

  /**
   * Экспорт профилей
   */
  exportProfiles() {
    return Array.from(this.profiles.entries()).map(([id, profile]) => ({
      id,
      ...profile
    }));
  }

  /**
   * Импорт профилей
   */
  importProfiles(profilesData) {
    profilesData.forEach(profileData => {
      const { id, ...profile } = profileData;
      this.addProfile(id, profile);
    });
  }
}

module.exports = ProfileManager;
