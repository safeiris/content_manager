/**
 * Middleware для авторизации
 */

const jwt = require('jsonwebtoken');

// Простая база пользователей (в реальном проекте использовать БД)
const users = {
    'dmitriy': {
        username: 'dmitriy',
        password: 'Dmitriy_2025',
        role: 'admin'
    }
};

const JWT_SECRET = process.env.JWT_SECRET || 'content-fabric-secret-key';

/**
 * Middleware для проверки авторизации
 */
const requireAuth = (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '') || 
                  req.cookies?.authToken;
    
    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Требуется авторизация'
        });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            error: 'Недействительный токен'
        });
    }
};

/**
 * Авторизация пользователя
 */
const login = (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({
            success: false,
            error: 'Имя пользователя и пароль обязательны'
        });
    }
    
    const user = users[username];
    
    if (!user || user.password !== password) {
        return res.status(401).json({
            success: false,
            error: 'Неверные учетные данные'
        });
    }
    
    // Создаем JWT токен
    const token = jwt.sign(
        { 
            username: user.username, 
            role: user.role 
        },
        JWT_SECRET,
        { expiresIn: '24h' }
    );
    
    res.json({
        success: true,
        token,
        user: {
            username: user.username,
            role: user.role
        }
    });
};

/**
 * Проверка токена
 */
const verifyToken = (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
};

module.exports = {
    requireAuth,
    login,
    verifyToken
};
