# 🚀 Руководство по развертыванию

## Системные требования

### Минимальные требования
- **OS**: Linux (Ubuntu 20.04+), macOS (10.15+), Windows 10+
- **Node.js**: версия 18.0.0 или выше
- **RAM**: 2 GB минимум, 4 GB рекомендуется
- **Дисковое пространство**: 10 GB свободного места
- **Сеть**: Стабильное интернет-соединение для OpenAI API

### Рекомендуемые требования
- **OS**: Ubuntu 22.04 LTS
- **Node.js**: версия 20.0.0 или выше
- **RAM**: 8 GB
- **CPU**: 4 ядра
- **Дисковое пространство**: 50 GB SSD
- **Сеть**: Высокоскоростное соединение

## Установка зависимостей

### 1. Установка Node.js

**Ubuntu/Debian:**
```bash
# Обновление пакетов
sudo apt update

# Установка Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Проверка версии
node --version
npm --version
```

**macOS (с Homebrew):**
```bash
# Установка Homebrew (если не установлен)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Установка Node.js
brew install node

# Проверка версии
node --version
npm --version
```

**Windows:**
1. Скачайте установщик с [nodejs.org](https://nodejs.org/)
2. Запустите установщик и следуйте инструкциям
3. Проверьте установку в командной строке

### 2. Установка зависимостей проекта

```bash
# Клонирование репозитория (если нужно)
git clone <repository-url>
cd content_manager

# Установка зависимостей
npm install

# Проверка установки
npm list
```

## Конфигурация

### 1. Настройка переменных окружения

Создайте файл `.env` в корне проекта:

```bash
# OpenAI Configuration
OPENAI_API_KEY=sk-proj-your-api-key-here
DEFAULT_MODEL=gpt-5-search-api-2025-10-14
MAX_TOKENS=30000

# Server Configuration
PORT=3000
NODE_ENV=production

# Security
JWT_SECRET=your-super-secret-jwt-key-here

# Database (если используется)
# DATABASE_URL=postgresql://user:password@localhost:5432/content_fabric

# Logging
LOG_LEVEL=info
LOG_FILE=logs/app.log
```

### 2. Настройка прав доступа

```bash
# Создание директории для логов
mkdir -p logs

# Создание директории для контента
mkdir -p generated_content

# Установка прав доступа
chmod 755 logs
chmod 755 generated_content
chmod +x start.sh
```

### 3. Настройка системы

**Создание пользователя системы (Linux):**
```bash
# Создание пользователя
sudo useradd -m -s /bin/bash contentfabric

# Переключение на пользователя
sudo su - contentfabric

# Копирование файлов проекта
cp -r /path/to/content_manager /home/contentfabric/
cd /home/contentfabric/content_manager
```

## Запуск приложения

### 1. Разработка (Development)

```bash
# Установка зависимостей
npm install

# Запуск в режиме разработки
npm run dev

# Или с помощью скрипта
./start.sh
```

### 2. Продакшн (Production)

```bash
# Установка зависимостей
npm install --production

# Запуск приложения
npm start

# Или с помощью PM2 (рекомендуется)
npm install -g pm2
pm2 start server.js --name "content-fabric"
pm2 save
pm2 startup
```

### 3. Запуск с PM2 (рекомендуется)

**Установка PM2:**
```bash
npm install -g pm2
```

**Создание конфигурации PM2:**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'content-fabric',
    script: 'server.js',
    instances: 1,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

**Запуск с PM2:**
```bash
# Запуск приложения
pm2 start ecosystem.config.js --env production

# Мониторинг
pm2 monit

# Логи
pm2 logs content-fabric

# Перезапуск
pm2 restart content-fabric

# Остановка
pm2 stop content-fabric
```

## Настройка веб-сервера

### 1. Nginx (рекомендуется)

**Установка Nginx:**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx

# macOS
brew install nginx
```

**Конфигурация Nginx:**
```nginx
# /etc/nginx/sites-available/content-fabric
server {
    listen 80;
    server_name your-domain.com;

    # Перенаправление на HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL сертификаты
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    # Безопасность
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;

    # Проксирование на Node.js приложение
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

    # Статические файлы
    location /static {
        alias /path/to/content_manager/public;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip сжатие
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

**Активация конфигурации:**
```bash
# Создание символической ссылки
sudo ln -s /etc/nginx/sites-available/content-fabric /etc/nginx/sites-enabled/

# Проверка конфигурации
sudo nginx -t

# Перезапуск Nginx
sudo systemctl restart nginx
```

### 2. Apache (альтернатива)

**Конфигурация Apache:**
```apache
# /etc/apache2/sites-available/content-fabric.conf
<VirtualHost *:80>
    ServerName your-domain.com
    Redirect permanent / https://your-domain.com/
</VirtualHost>

<VirtualHost *:443>
    ServerName your-domain.com
    
    SSLEngine on
    SSLCertificateFile /path/to/certificate.crt
    SSLCertificateKeyFile /path/to/private.key
    
    ProxyPreserveHost On
    ProxyPass / http://localhost:3000/
    ProxyPassReverse / http://localhost:3000/
    
    # Заголовки для проксирования
    ProxyPassReverse / http://localhost:3000/
    ProxyPreserveHost On
    ProxyAddHeaders On
</VirtualHost>
```

## SSL сертификаты

### 1. Let's Encrypt (бесплатно)

**Установка Certbot:**
```bash
# Ubuntu/Debian
sudo apt install certbot python3-certbot-nginx

# macOS
brew install certbot
```

**Получение сертификата:**
```bash
# Автоматическая настройка с Nginx
sudo certbot --nginx -d your-domain.com

# Ручная настройка
sudo certbot certonly --standalone -d your-domain.com
```

**Автоматическое обновление:**
```bash
# Добавление в crontab
sudo crontab -e

# Добавить строку:
0 12 * * * /usr/bin/certbot renew --quiet
```

### 2. Коммерческие сертификаты

Для корпоративного использования рекомендуется использовать сертификаты от доверенных CA (DigiCert, GlobalSign, etc.).

## Мониторинг и логирование

### 1. Настройка логирования

**Создание директории логов:**
```bash
mkdir -p /var/log/content-fabric
chown contentfabric:contentfabric /var/log/content-fabric
```

**Конфигурация ротации логов:**
```bash
# /etc/logrotate.d/content-fabric
/var/log/content-fabric/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 contentfabric contentfabric
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 2. Мониторинг системы

**Установка мониторинга:**
```bash
# Установка htop для мониторинга
sudo apt install htop

# Установка netstat для мониторинга сети
sudo apt install net-tools
```

**Скрипт мониторинга:**
```bash
#!/bin/bash
# monitor.sh

# Проверка статуса приложения
pm2 status

# Проверка использования ресурсов
htop -n 1

# Проверка логов
tail -n 50 /var/log/content-fabric/combined.log
```

### 3. Автоматический перезапуск

**Настройка systemd (Linux):**
```ini
# /etc/systemd/system/content-fabric.service
[Unit]
Description=Content Fabric Application
After=network.target

[Service]
Type=simple
User=contentfabric
WorkingDirectory=/home/contentfabric/content_manager
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

**Активация сервиса:**
```bash
sudo systemctl daemon-reload
sudo systemctl enable content-fabric
sudo systemctl start content-fabric
```

## Резервное копирование

### 1. Скрипт резервного копирования

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backup/content-fabric"
DATE=$(date +%Y%m%d_%H%M%S)
APP_DIR="/home/contentfabric/content_manager"

# Создание директории бэкапа
mkdir -p $BACKUP_DIR

# Создание архива
tar -czf $BACKUP_DIR/content-fabric_$DATE.tar.gz \
    -C $APP_DIR \
    --exclude=node_modules \
    --exclude=logs \
    --exclude=generated_content \
    .

# Удаление старых бэкапов (старше 30 дней)
find $BACKUP_DIR -name "content-fabric_*.tar.gz" -mtime +30 -delete

echo "Backup completed: content-fabric_$DATE.tar.gz"
```

### 2. Автоматическое резервное копирование

```bash
# Добавление в crontab
crontab -e

# Ежедневное резервное копирование в 2:00
0 2 * * * /path/to/backup.sh
```

## Обновление приложения

### 1. Процесс обновления

```bash
# Остановка приложения
pm2 stop content-fabric

# Создание бэкапа
./backup.sh

# Обновление кода
git pull origin main

# Установка новых зависимостей
npm install

# Запуск приложения
pm2 start content-fabric

# Проверка статуса
pm2 status
```

### 2. Откат изменений

```bash
# Остановка приложения
pm2 stop content-fabric

# Восстановление из бэкапа
tar -xzf /backup/content-fabric/content-fabric_YYYYMMDD_HHMMSS.tar.gz -C /home/contentfabric/content_manager

# Запуск приложения
pm2 start content-fabric
```

## Безопасность

### 1. Настройка файрвола

```bash
# Ubuntu/Debian с ufw
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw deny 3000  # Блокировка прямого доступа к приложению
```

### 2. Настройка SSH

```bash
# Отключение root логина
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config

# Отключение паролей (только ключи)
sudo sed -i 's/#PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config

# Перезапуск SSH
sudo systemctl restart ssh
```

### 3. Регулярные обновления

```bash
# Автоматические обновления безопасности
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

## Troubleshooting

### 1. Частые проблемы

**Приложение не запускается:**
```bash
# Проверка логов
pm2 logs content-fabric

# Проверка портов
netstat -tlnp | grep :3000

# Проверка переменных окружения
pm2 env 0
```

**Ошибки OpenAI API:**
```bash
# Проверка API ключа
curl -H "Authorization: Bearer $OPENAI_API_KEY" https://api.openai.com/v1/models

# Проверка баланса
# (через веб-интерфейс OpenAI)
```

**Проблемы с памятью:**
```bash
# Мониторинг памяти
free -h
htop

# Очистка кэша
sudo sync && echo 3 | sudo tee /proc/sys/vm/drop_caches
```

### 2. Логи и диагностика

**Просмотр логов:**
```bash
# Логи приложения
pm2 logs content-fabric

# Логи Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Системные логи
sudo journalctl -u content-fabric -f
```

**Диагностика производительности:**
```bash
# Мониторинг в реальном времени
pm2 monit

# Анализ использования ресурсов
iostat -x 1
```

## Масштабирование

### 1. Горизонтальное масштабирование

**Настройка кластера:**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'content-fabric',
    script: 'server.js',
    instances: 'max', // Использовать все CPU ядра
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

### 2. Load Balancer

**Настройка HAProxy:**
```haproxy
# /etc/haproxy/haproxy.cfg
global
    daemon

defaults
    mode http
    timeout connect 5000ms
    timeout client 50000ms
    timeout server 50000ms

frontend web_frontend
    bind *:80
    bind *:443 ssl crt /path/to/certificate.pem
    redirect scheme https if !{ ssl_fc }
    default_backend web_servers

backend web_servers
    balance roundrobin
    server web1 127.0.0.1:3000 check
    server web2 127.0.0.1:3001 check
```

Это руководство покрывает все аспекты развертывания Content Fabric от установки до масштабирования в продакшн среде.
