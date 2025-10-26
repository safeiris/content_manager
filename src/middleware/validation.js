const Joi = require('joi');

/**
 * Схема валидации для запроса генерации контента
 */
const generateRequestSchema = Joi.object({
  prompt: Joi.string()
    .min(1)
    .max(2000)
    .required()
    .messages({
      'string.min': 'Промпт должен содержать минимум 1 символ',
      'string.max': 'Промпт не должен превышать 2000 символов',
      'any.required': 'Промпт обязателен для заполнения'
    }),
  topic: Joi.string().optional(),
  source: Joi.string().optional(),
  styleIntensity: Joi.string().optional(),
  title: Joi.string().optional(),
  goal: Joi.string().optional(),
  audience: Joi.string().optional(),
  tone: Joi.string().optional(),
  charCount: Joi.string().optional(),
  structurePreset: Joi.string().optional(),
  materialStructure: Joi.string().optional(),
  keywords: Joi.string().optional(),
  inclusionMode: Joi.string().optional(),
  includeFAQ: Joi.boolean().optional(),
  context: Joi.string().optional(),
  params: Joi.object().optional()
});

/**
 * Middleware для валидации запросов
 */
const validateRequest = (req, res, next) => {
  const { error, value } = generateRequestSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Ошибка валидации',
      details: error.details.map(detail => detail.message)
    });
  }
  
  req.body = value;
  next();
};

/**
 * Схема валидации для анализа контента
 */
const analyzeRequestSchema = Joi.object({
  content: Joi.string()
    .min(50)
    .max(50000)
    .required()
    .messages({
      'string.min': 'Контент для анализа должен содержать минимум 50 символов',
      'string.max': 'Контент не должен превышать 50000 символов',
      'any.required': 'Контент для анализа обязателен'
    })
});

/**
 * Middleware для валидации запросов анализа
 */
const validateAnalyzeRequest = (req, res, next) => {
  const { error, value } = analyzeRequestSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Ошибка валидации',
      details: error.details.map(detail => detail.message)
    });
  }
  
  req.body = value;
  next();
};

module.exports = {
  validateRequest,
  validateAnalyzeRequest
};
