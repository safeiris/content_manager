/**
 * Глобальный обработчик ошибок
 */
const errorHandler = (err, req, res, next) => {
  console.error('🚨 Глобальная ошибка:', err);
  
  // Ошибки валидации
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Ошибка валидации',
      details: err.message
    });
  }
  
  // Ошибки OpenAI API
  if (err.name === 'OpenAIError') {
    return res.status(502).json({
      success: false,
      error: 'Ошибка OpenAI API',
      details: 'Проблема с подключением к OpenAI. Проверьте API ключ и попробуйте снова.'
    });
  }
  
  // Ошибки таймаута
  if (err.code === 'ETIMEDOUT' || err.code === 'ECONNABORTED') {
    return res.status(504).json({
      success: false,
      error: 'Таймаут запроса',
      details: 'Запрос занял слишком много времени. Попробуйте снова с более коротким промптом.'
    });
  }
  
  // Ошибки памяти
  if (err.code === 'ENOMEM') {
    return res.status(507).json({
      success: false,
      error: 'Недостаточно памяти',
      details: 'Сервер перегружен. Попробуйте позже или сократите запрос.'
    });
  }
  
  // Общие ошибки сервера
  res.status(500).json({
    success: false,
    error: 'Внутренняя ошибка сервера',
    details: process.env.NODE_ENV === 'development' ? err.message : 'Что-то пошло не так'
  });
};

/**
 * Обработчик для несуществующих маршрутов
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Маршрут не найден',
    details: `Маршрут ${req.method} ${req.path} не существует`
  });
};

module.exports = {
  errorHandler,
  notFoundHandler
};
