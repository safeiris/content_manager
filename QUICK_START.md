# 🚀 Content Fabric - Быстрый старт

## 📦 Установка на сервер

### 1. Загрузка проекта
```bash
# Клонировать или загрузить проект
git clone <repository-url>
cd content_manager

# Или загрузить архив и распаковать
# wget <archive-url>
# tar -xzf content_manager.tar.gz
# cd content_manager
```

### 2. Проверка системы
```bash
# Проверить готовность системы
./check.sh
```

### 3. Установка зависимостей
```bash
# Установить все зависимости
./install.sh
```

### 4. Настройка конфигурации
```bash
# Скопировать конфигурацию
cp .env.example .env

# Отредактировать настройки
nano .env
```

**Обязательно настройте:**
- `OPENAI_API_KEY=sk-proj-...` - ваш API ключ
- `JWT_SECRET=your_secret_key` - секретный ключ
- `PORT=3000` - порт сервера

### 5. Запуск
```bash
# Запустить сервер
./start.sh

# Проверить статус
./status.sh
```

## 🎯 Готово!

- **URL**: http://your-server:3000
- **Логи**: `tail -f logs/app.log`
- **Остановка**: `./stop.sh`

## 📋 Полезные команды

```bash
./start.sh    # Запуск
./stop.sh     # Остановка
./restart.sh  # Перезапуск
./status.sh   # Статус
./check.sh    # Проверка системы
./update.sh   # Обновление
```

## 🔧 Устранение проблем

**Сервер не запускается:**
```bash
# Проверить логи
tail -f logs/app.log

# Проверить порт
netstat -tlnp | grep 3000

# Перезапустить
./restart.sh
```

**Ошибки зависимостей:**
```bash
# Переустановить Node.js зависимости
rm -rf node_modules package-lock.json
npm install

# Переустановить Python зависимости
pip3 install -r requirements.txt --force-reinstall
```

## 📞 Поддержка

- Документация: `docs/`
- Логи: `logs/app.log`
- Конфигурация: `.env`
