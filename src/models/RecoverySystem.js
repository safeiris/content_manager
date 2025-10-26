/**
 * RecoverySystem - Система восстановления и fallback
 * 
 * Обеспечивает устойчивость системы к ошибкам:
 * - Автоматическое восстановление при сбоях
 * - Fallback стратегии
 * - Мониторинг состояния
 * - Логирование ошибок
 */

class RecoverySystem {
  constructor() {
    this.maxRetries = 3;
    this.retryDelay = 1000; // 1 секунда
    this.fallbackStrategies = new Map();
    this.errorLog = [];
    this.healthStatus = 'healthy';
    this.initializeFallbackStrategies();
  }

  /**
   * Инициализация стратегий fallback
   */
  initializeFallbackStrategies() {
    // Стратегия для ошибок OpenAI API
    this.fallbackStrategies.set('openai_error', {
      name: 'OpenAI Fallback',
      description: 'Переключение на более простую модель при ошибках API',
      action: async (error, context) => {
        console.log('🔄 Активация OpenAI fallback стратегии');
        
        // Переключение на GPT-3.5-turbo
        const fallbackModel = 'gpt-3.5-turbo';
        const simplifiedPrompt = this.simplifyPrompt(context.originalPrompt);
        
        return {
          model: fallbackModel,
          prompt: simplifiedPrompt,
          temperature: 0.7,
          max_tokens: 2000
        };
      }
    });

    // Стратегия для ошибок таймаута
    this.fallbackStrategies.set('timeout_error', {
      name: 'Timeout Fallback',
      description: 'Сокращение запроса при таймауте',
      action: async (error, context) => {
        console.log('🔄 Активация Timeout fallback стратегии');
        
        return {
          model: 'gpt-3.5-turbo',
          prompt: this.createMinimalPrompt(context.originalPrompt),
          temperature: 0.5,
          max_tokens: 1000
        };
      }
    });

    // Стратегия для ошибок токенов
    this.fallbackStrategies.set('token_error', {
      name: 'Token Fallback',
      description: 'Сокращение контекста при превышении лимита токенов',
      action: async (error, context) => {
        console.log('🔄 Активация Token fallback стратегии');
        
        return {
          model: 'gpt-3.5-turbo',
          prompt: this.truncatePrompt(context.originalPrompt, 1000),
          temperature: 0.5,
          max_tokens: 1500
        };
      }
    });

    // Стратегия для общих ошибок
    this.fallbackStrategies.set('general_error', {
      name: 'General Fallback',
      description: 'Базовая стратегия для любых ошибок',
      action: async (error, context) => {
        console.log('🔄 Активация General fallback стратегии');
        
        return {
          model: 'gpt-3.5-turbo',
          prompt: `Создай краткий, качественный текст на тему: ${context.originalPrompt}`,
          temperature: 0.7,
          max_tokens: 1000
        };
      }
    });
  }

  /**
   * Основной метод восстановления
   */
  async recover(error, context, openaiClient) {
    this.logError(error, context);
    
    // Определение типа ошибки
    const errorType = this.classifyError(error);
    
    // Получение стратегии восстановления
    const strategy = this.fallbackStrategies.get(errorType) || 
                    this.fallbackStrategies.get('general_error');
    
    try {
      console.log(`🔄 Применение стратегии: ${strategy.name}`);
      
      // Применение стратегии
      const fallbackConfig = await strategy.action(error, context);
      
      // Выполнение fallback запроса
      const result = await this.executeFallback(fallbackConfig, openaiClient);
      
      // Обновление статуса здоровья
      this.healthStatus = 'recovered';
      
      return {
        success: true,
        content: result,
        fallback: true,
        strategy: strategy.name,
        originalError: error.message
      };
      
    } catch (fallbackError) {
      console.error('❌ Fallback также не удался:', fallbackError);
      
      this.healthStatus = 'critical';
      
      return {
        success: false,
        error: 'Все стратегии восстановления исчерпаны',
        originalError: error.message,
        fallbackError: fallbackError.message
      };
    }
  }

  /**
   * Классификация ошибок
   */
  classifyError(error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('timeout') || message.includes('etimedout')) {
      return 'timeout_error';
    }
    
    if (message.includes('token') || message.includes('context_length')) {
      return 'token_error';
    }
    
    if (message.includes('openai') || message.includes('api')) {
      return 'openai_error';
    }
    
    return 'general_error';
  }

  /**
   * Упрощение промпта для fallback
   */
  simplifyPrompt(originalPrompt) {
    // Удаление сложных инструкций
    let simplified = originalPrompt
      .replace(/создай.*статью/gi, 'напиши текст')
      .replace(/подробно.*описать/gi, 'расскажи')
      .replace(/структурированный.*контент/gi, 'текст');
    
    // Ограничение длины
    if (simplified.length > 500) {
      simplified = simplified.substring(0, 500) + '...';
    }
    
    return simplified;
  }

  /**
   * Создание минимального промпта
   */
  createMinimalPrompt(originalPrompt) {
    // Извлечение ключевых слов
    const words = originalPrompt.split(' ').filter(word => 
      word.length > 3 && !this.isStopWord(word)
    );
    
    const keyWords = words.slice(0, 10).join(' ');
    return `Напиши краткий текст о: ${keyWords}`;
  }

  /**
   * Обрезка промпта
   */
  truncatePrompt(prompt, maxLength) {
    if (prompt.length <= maxLength) {
      return prompt;
    }
    
    return prompt.substring(0, maxLength - 3) + '...';
  }

  /**
   * Проверка стоп-слов
   */
  isStopWord(word) {
    const stopWords = [
      'что', 'как', 'для', 'или', 'но', 'если', 'когда', 'где', 'почему',
      'это', 'тот', 'эта', 'эти', 'все', 'каждый', 'любой', 'некоторый'
    ];
    
    return stopWords.includes(word.toLowerCase());
  }

  /**
   * Выполнение fallback запроса
   */
  async executeFallback(config, openaiClient) {
    const response = await openaiClient.chat.completions.create({
      model: config.model,
      messages: [{ role: 'user', content: config.prompt }],
      temperature: config.temperature,
      max_tokens: config.max_tokens
    });

    return response.choices[0].message.content;
  }

  /**
   * Логирование ошибок
   */
  logError(error, context) {
    const errorEntry = {
      timestamp: new Date().toISOString(),
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name
      },
      context: {
        prompt: context.originalPrompt,
        params: context.params,
        stage: context.stage
      },
      severity: this.determineSeverity(error)
    };
    
    this.errorLog.push(errorEntry);
    
    // Ограничение размера лога
    if (this.errorLog.length > 100) {
      this.errorLog = this.errorLog.slice(-50);
    }
  }

  /**
   * Определение серьезности ошибки
   */
  determineSeverity(error) {
    if (error.message.includes('timeout')) return 'medium';
    if (error.message.includes('token')) return 'high';
    if (error.message.includes('api')) return 'high';
    return 'low';
  }

  /**
   * Получение статистики ошибок
   */
  getErrorStats() {
    const stats = {
      total: this.errorLog.length,
      bySeverity: {},
      byType: {},
      recent: this.errorLog.slice(-10)
    };
    
    // Подсчет по серьезности
    this.errorLog.forEach(entry => {
      const severity = entry.severity;
      stats.bySeverity[severity] = (stats.bySeverity[severity] || 0) + 1;
    });
    
    // Подсчет по типу
    this.errorLog.forEach(entry => {
      const errorType = this.classifyError(entry.error);
      stats.byType[errorType] = (stats.byType[errorType] || 0) + 1;
    });
    
    return stats;
  }

  /**
   * Проверка здоровья системы
   */
  getHealthStatus() {
    const recentErrors = this.errorLog.filter(entry => 
      new Date(entry.timestamp) > new Date(Date.now() - 5 * 60 * 1000) // Последние 5 минут
    );
    
    if (recentErrors.length > 10) {
      this.healthStatus = 'critical';
    } else if (recentErrors.length > 5) {
      this.healthStatus = 'degraded';
    } else {
      this.healthStatus = 'healthy';
    }
    
    return {
      status: this.healthStatus,
      recentErrors: recentErrors.length,
      totalErrors: this.errorLog.length,
      lastError: this.errorLog[this.errorLog.length - 1]?.timestamp
    };
  }

  /**
   * Сброс системы
   */
  reset() {
    this.errorLog = [];
    this.healthStatus = 'healthy';
    console.log('🔄 Система восстановления сброшена');
  }

  /**
   * Получение рекомендаций по улучшению
   */
  getRecommendations() {
    const stats = this.getErrorStats();
    const recommendations = [];
    
    if (stats.byType.timeout_error > 5) {
      recommendations.push({
        type: 'performance',
        message: 'Частые таймауты. Рекомендуется сократить размер запросов.',
        priority: 'high'
      });
    }
    
    if (stats.byType.token_error > 3) {
      recommendations.push({
        type: 'optimization',
        message: 'Превышение лимита токенов. Рекомендуется оптимизировать промпты.',
        priority: 'medium'
      });
    }
    
    if (stats.byType.openai_error > 10) {
      recommendations.push({
        type: 'configuration',
        message: 'Проблемы с OpenAI API. Проверьте API ключ и лимиты.',
        priority: 'high'
      });
    }
    
    return recommendations;
  }
}

module.exports = RecoverySystem;
