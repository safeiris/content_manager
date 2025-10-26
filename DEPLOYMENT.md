# 🚀 Content Fabric - Развертывание на продакшн

## 📋 Быстрый старт

### 1. Установка зависимостей
```bash
# Сделать скрипты исполняемыми
chmod +x *.sh

# Установить все зависимости
./install.sh
```

### 2. Настройка конфигурации
```bash
# Скопировать пример конфигурации
cp .env.example .env

# Отредактировать настройки
nano .env
```

**Обязательно настройте в .env:**
- `OPENAI_API_KEY` - ваш API ключ OpenAI
- `PORT` - порт сервера (по умолчанию 3000)
- `JWT_SECRET` - секретный ключ для JWT токенов

### 3. Запуск сервера
```bash
# Запустить в фоне
./start.sh

# Проверить статус
./status.sh

# Посмотреть логи
tail -f logs/app.log
```

## 🛠️ Управление сервером

### Основные команды
```bash
./start.sh    # Запустить сервер
./stop.sh     # Остановить сервер
./restart.sh  # Перезапустить сервер
./status.sh   # Проверить статус
./update.sh   # Обновить зависимости
```

### Мониторинг
```bash
# Просмотр логов в реальном времени
tail -f logs/app.log

# Проверка статуса
./status.sh

# Проверка процессов
ps aux | grep "node server.js"
```

## 📁 Структура проекта

```
content_manager/
├── src/                    # Исходный код
├── public/                 # Статические файлы
├── generated_content/      # Сгенерированный контент
├── logs/                   # Логи приложения
├── backups/                # Резервные копии
├── requirements.txt        # Python зависимости
├── package.json           # Node.js зависимости
├── .env                   # Конфигурация (создать из .env.example)
├── install.sh             # Скрипт установки
├── start.sh               # Скрипт запуска
├── stop.sh                # Скрипт остановки
├── restart.sh             # Скрипт перезапуска
├── status.sh              # Скрипт проверки статуса
└── update.sh              # Скрипт обновления
```

## 🔧 Системные требования

### Минимальные требования
- **OS**: Ubuntu 18.04+ / CentOS 7+ / Debian 9+
- **RAM**: 1GB
- **CPU**: 1 core
- **Disk**: 2GB свободного места

### Рекомендуемые требования
- **OS**: Ubuntu 20.04+ / CentOS 8+
- **RAM**: 2GB+
- **CPU**: 2+ cores
- **Disk**: 5GB+ свободного места

### Зависимости
- **Node.js**: 18.x+
- **Python**: 3.7+
- **npm**: 8.x+
- **pip3**: 20.x+

## 🌐 Настройка веб-сервера (опционально)

### Nginx (рекомендуется)
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Apache
```apache
<VirtualHost *:80>
    ServerName your-domain.com
    ProxyPreserveHost On
    ProxyPass / http://localhost:3000/
    ProxyPassReverse / http://localhost:3000/
</VirtualHost>
```

## 🔒 Безопасность

### Настройка файрвола
```bash
# Ubuntu/Debian
sudo ufw allow 3000
sudo ufw enable

# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

### Настройка SSL (Let's Encrypt)
```bash
# Установка Certbot
sudo apt install certbot python3-certbot-nginx

# Получение сертификата
sudo certbot --nginx -d your-domain.com
```

## 📊 Мониторинг и логирование

### Логи приложения
- **Основной лог**: `logs/app.log`
- **PID файл**: `logs/app.pid`
- **Ротация логов**: настройте logrotate

### Мониторинг системы
```bash
# Использование памяти
free -h

# Использование CPU
top -p $(cat logs/app.pid)

# Использование диска
df -h
```

## 🚨 Устранение неполадок

### Сервер не запускается
1. Проверьте логи: `tail -f logs/app.log`
2. Проверьте порт: `netstat -tlnp | grep 3000`
3. Проверьте конфигурацию: `cat .env`

### Ошибки зависимостей
```bash
# Переустановка Node.js зависимостей
rm -rf node_modules package-lock.json
npm install

# Переустановка Python зависимостей
pip3 install -r requirements.txt --force-reinstall
```

### Проблемы с правами доступа
```bash
# Установка правильных прав
chmod +x *.sh
chown -R $USER:$USER .
```

## 📞 Поддержка

При возникновении проблем:
1. Проверьте логи: `tail -f logs/app.log`
2. Проверьте статус: `./status.sh`
3. Перезапустите: `./restart.sh`
4. Обратитесь к документации в папке `docs/`
