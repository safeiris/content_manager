# 🏭 Content Fabric - Продакшн развертывание

## 📋 Что включено

### 🐍 Python зависимости (`requirements.txt`)
- `python-docx` - для конвертации .docx файлов
- `pathlib2` - для работы с путями
- `chardet` - для определения кодировки

### 🚀 Скрипты управления
- `install.sh` - установка всех зависимостей
- `start.sh` - запуск сервера через nohup
- `stop.sh` - остановка сервера
- `restart.sh` - перезапуск сервера
- `status.sh` - проверка статуса
- `update.sh` - обновление зависимостей
- `check.sh` - проверка системы

### 📚 Документация
- `DEPLOYMENT.md` - подробная инструкция по развертыванию
- `QUICK_START.md` - быстрый старт
- `README_PRODUCTION.md` - этот файл

## 🎯 Быстрый старт на сервере

### 1. Загрузка и подготовка
```bash
# Загрузить проект на сервер
# Распаковать архив
tar -xzf content_manager.tar.gz
cd content_manager

# Сделать скрипты исполняемыми
chmod +x *.sh
```

### 2. Проверка системы
```bash
# Проверить готовность системы
./check.sh
```

### 3. Установка
```bash
# Установить все зависимости
./install.sh
```

### 4. Настройка
```bash
# Скопировать конфигурацию
cp .env.example .env

# Отредактировать настройки
nano .env
```

**Обязательные настройки в .env:**
```bash
OPENAI_API_KEY=sk-proj-your-actual-key-here
JWT_SECRET=your-secret-key-here
PORT=3000
```

### 5. Запуск
```bash
# Запустить сервер
./start.sh

# Проверить статус
./status.sh
```

## 🔧 Управление сервером

### Основные команды
```bash
./start.sh    # Запустить сервер в фоне
./stop.sh     # Остановить сервер
./restart.sh  # Перезапустить сервер
./status.sh   # Проверить статус и логи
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

## 📁 Структура после установки

```
content_manager/
├── src/                    # Исходный код
├── public/                 # Статические файлы
├── generated_content/      # Сгенерированный контент
├── logs/                   # Логи приложения
│   ├── app.log            # Основной лог
│   └── app.pid            # PID файл
├── backups/                # Резервные копии
├── node_modules/           # Node.js зависимости
├── requirements.txt        # Python зависимости
├── package.json           # Node.js конфигурация
├── .env                   # Конфигурация приложения
├── *.sh                   # Скрипты управления
└── *.md                   # Документация
```

## 🌐 Настройка веб-сервера (опционально)

### Nginx конфигурация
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

## 🔒 Безопасность

### Файрвол
```bash
# Ubuntu/Debian
sudo ufw allow 3000
sudo ufw enable

# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

### SSL сертификат
```bash
# Установка Certbot
sudo apt install certbot python3-certbot-nginx

# Получение сертификата
sudo certbot --nginx -d your-domain.com
```

## 🚨 Устранение неполадок

### Сервер не запускается
1. **Проверить логи**: `tail -f logs/app.log`
2. **Проверить порт**: `netstat -tlnp | grep 3000`
3. **Проверить конфигурацию**: `cat .env`
4. **Проверить зависимости**: `./check.sh`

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

## 📊 Мониторинг

### Логи
- **Основной лог**: `logs/app.log`
- **PID файл**: `logs/app.pid`
- **Ротация логов**: настройте logrotate

### Системные ресурсы
```bash
# Использование памяти
free -h

# Использование CPU
top -p $(cat logs/app.pid)

# Использование диска
df -h
```

## 🔄 Обновление

### Автоматическое обновление
```bash
# Обновить зависимости
./update.sh
```

### Ручное обновление
```bash
# Остановить сервер
./stop.sh

# Обновить код
git pull  # или загрузить новую версию

# Обновить зависимости
npm install
pip3 install -r requirements.txt --upgrade

# Запустить сервер
./start.sh
```

## 📞 Поддержка

- **Документация**: папка `docs/`
- **Логи**: `logs/app.log`
- **Конфигурация**: `.env`
- **Статус**: `./status.sh`

## ✅ Готово!

После выполнения всех шагов у вас будет:
- ✅ Работающий Content Fabric сервер
- ✅ Автоматическое управление через скрипты
- ✅ Логирование и мониторинг
- ✅ Резервное копирование
- ✅ Документация по развертыванию

**URL для доступа**: `http://your-server:3000`
