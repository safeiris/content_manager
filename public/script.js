// Content Factory - Frontend JavaScript

class ContentFactory {
    constructor() {
        this.apiBase = '/api';
        this.currentResult = null;
        this.lastGenerated = null;
        this.userMaterials = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTabs();
        this.loadUserInfo();
    }

    setupEventListeners() {
        // Form submission
        const form = document.querySelector('.parameters-section');
        form.addEventListener('submit', (e) => this.handleGenerate(e));

        // Generate button
        const generateBtn = document.getElementById('generateBtn');
        generateBtn.addEventListener('click', (e) => this.handleGenerate(e));

        // Topic change handler
        const topicSelect = document.getElementById('topic');
        topicSelect.addEventListener('change', (e) => this.handleTopicChange(e));

        // Source change handler
        const sourceSelect = document.getElementById('source');
        sourceSelect.addEventListener('change', (e) => this.handleSourceChange(e));

        // Style intensity slider handler
        const styleSlider = document.getElementById('style-intensity');
        styleSlider.addEventListener('input', (e) => this.handleStyleIntensityChange(e));

        // Logout button - альтернативный обработчик
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Logout button clicked via addEventListener');
                logout(); // Вызываем глобальную функцию
            });
        }
    }

    setupTabs() {
        const tabButtons = document.querySelectorAll('.nav-tab');
        
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabId = button.dataset.tab;
                
                // Remove active class from all buttons
                tabButtons.forEach(btn => btn.classList.remove('active'));
                
                // Add active class to clicked button
                button.classList.add('active');
                
                // Handle tab content
                this.handleTabChange(tabId);
            });
        });
    }

    handleTabChange(tabId) {
        console.log('Switching to tab:', tabId);
        
        // Hide all tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.style.display = 'none';
        });
        
        // Hide main content
        document.querySelector('.main-content').style.display = 'none';
        
        switch(tabId) {
            case 'new-request':
                document.querySelector('.main-content').style.display = 'grid';
                break;
            case 'generated':
                this.showGeneratedMaterials();
                break;
        }
    }

    handleTopicChange(e) {
        const selectedTopic = e.target.value;
        console.log('Selected topic:', selectedTopic);
        
        // При выборе Probankir.ru - используем текущие настройки (ничего не меняем)
        if (selectedTopic === 'probankir') {
            console.log('Probankir.ru selected - using current settings');
            return;
        }
        
        // Для Стиль2 и Стиль3 - пока используем те же настройки (заглушки)
        if (selectedTopic === 'style2' || selectedTopic === 'style3') {
            console.log(`${selectedTopic} selected - using same settings as Probankir.ru (placeholder)`);
            // Пока ничего не меняем - используем те же настройки
            return;
        }
    }

    handleSourceChange(e) {
        const selectedSource = e.target.value;
        console.log('Selected source:', selectedSource);
        
        // Пока это заглушка - просто логируем выбор
        const sourceNames = {
            'sravni': 'Sravni.ru',
            'tinkoff': 'Tinkoff.ru', 
            'sberbank': 'Sberbank.ru',
            'alfabank': 'Alfabank.ru',
            'vtb': 'VTB.ru'
        };
        
        console.log(`Source ${sourceNames[selectedSource]} selected - using as style reference (placeholder)`);
    }

    handleStyleIntensityChange(e) {
        const intensity = e.target.value;
        const valueDisplay = document.getElementById('style-intensity-value');
        valueDisplay.textContent = `${intensity}%`;
        
        console.log(`Style intensity changed to: ${intensity}%`);
    }

    async handleGenerate(e) {
        e.preventDefault();
        
        const formData = this.getFormData();
        
        if (!formData.goal.trim()) {
            alert('Пожалуйста, заполните поле "Цель"');
            return;
        }
        
        this.setLoading(true);
        
        try {
            // Создаем промпт в стиле финансовых документов
            const prompt = this.createFinancialPrompt(formData);
            
            const response = await fetch(`${this.apiBase}/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    prompt,
                    topic: formData.topic,
                    title: formData.title,
                    goal: formData.goal,
                    audience: formData.audience,
                    tone: formData.tone,
                    charCount: formData.charCount,
                    structurePreset: formData.structurePreset,
                    materialStructure: formData.materialStructure,
                    keywords: formData.keywords,
                    inclusionMode: formData.inclusionMode,
                    includeFAQ: formData.includeFAQ
                })
            });

            const result = await response.json();
            
            if (result.success) {
                this.displayResult(result.content);
                // Результат отображается в правой колонке, переключение не нужно
            } else {
                this.showError(result.error || 'Ошибка генерации контента');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            this.showError('Ошибка соединения с сервером');
        } finally {
            this.setLoading(false);
        }
    }

    createFinancialPrompt(formData) {
        // Создаем промпт в стиле финансовых документов
        let prompt = `Создай профессиональный финансовый документ на тему: "${formData.goal}"`;
        
        if (formData.audience) {
            prompt += `\n\nЦелевая аудитория: ${formData.audience}`;
        }
        
        if (formData.tone) {
            const toneMap = {
                'expert': 'экспертный, аналитический',
                'friendly': 'дружелюбный, понятный',
                'strict': 'строгий, формальный',
                'professional': 'профессиональный, деловой'
            };
            prompt += `\n\nТон: ${toneMap[formData.tone] || 'профессиональный'}`;
        }
        
        prompt += `\n\nТребования к документу:
- Профессиональный стиль изложения
- Использование финансовой терминологии
- Структурированная подача информации
- Конкретные данные и примеры
- Практические рекомендации
- Объективный анализ`;

        if (formData.keywords) {
            prompt += `\n\nКлючевые слова для включения: ${formData.keywords}`;
        }

        return prompt;
    }

    getFormData() {
        return {
            topic: document.getElementById('topic').value,
            source: document.getElementById('source').value,
            styleIntensity: document.getElementById('style-intensity').value,
            title: document.getElementById('title').value,
            goal: document.getElementById('goal').value,
            audience: document.getElementById('audience').value,
            tone: document.getElementById('tone').value,
            charCount: document.getElementById('char-count').value,
            structurePreset: document.getElementById('structure-preset').value,
            materialStructure: document.getElementById('material-structure').value,
            keywords: document.getElementById('keywords').value,
            inclusionMode: document.querySelector('input[name="inclusion-mode"]:checked').value,
            includeFAQ: document.getElementById('include-faq').checked,
        };
    }

    setLoading(loading) {
        const button = document.getElementById('generateBtn');
        const btnText = button.querySelector('.btn-text');
        const btnLoading = button.querySelector('.btn-loading');
        
        if (loading) {
            button.disabled = true;
            btnText.style.display = 'none';
            btnLoading.style.display = 'flex';
        } else {
            button.disabled = false;
            btnText.style.display = 'block';
            btnLoading.style.display = 'none';
        }
    }

    displayResult(content) {
        this.currentResult = content;
        this.lastGenerated = content; // Сохраняем последний результат
        
        const resultContent = document.getElementById('result-content');
        
        if (content.expression) {
            resultContent.innerHTML = `
                <div class="generated-content">
                    <div class="content-header">
                        <div class="content-title">Сгенерированный документ</div>
                        <div class="content-meta">
                            <span>Слов: ${content.metadata?.wordCount || 'N/A'}</span>
                            <span>Символов: ${content.metadata?.charCount || 'N/A'}</span>
                            <span>Время чтения: ${content.metadata?.estimatedReadTime || 'N/A'} мин</span>
                        </div>
                    </div>
                    <div class="content-body generated-text">${content.expression}</div>
                    <div class="content-actions">
                        <button class="action-btn" onclick="contentFactory.copyContent()">📋 Копировать</button>
                        <button class="action-btn" onclick="contentFactory.downloadContent()">💾 Скачать</button>
                    </div>
                </div>
            `;
        } else {
            resultContent.innerHTML = '<p class="placeholder">Ошибка генерации контента</p>';
        }
    }




    async showGeneratedMaterials() {
        console.log('Показ сгенерированных материалов');
        
        const generatedTab = document.getElementById('generated-tab');
        generatedTab.style.display = 'block';
        
        // Загружаем материалы пользователя с сервера
        try {
            const response = await fetch('/api/user/materials', {
                credentials: 'include' // Включаем cookies
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.success && data.materials.length > 0) {
                    this.displayUserMaterials(data.materials);
                } else {
                    this.showNoMaterials();
                }
            } else {
                this.showNoMaterials();
            }
        } catch (error) {
            console.error('Ошибка загрузки материалов:', error);
            this.showNoMaterials();
        }
    }
    
    
    displayUserMaterials(materials) {
        const lastPreview = document.getElementById('last-preview');
        
        if (materials.length > 0) {
            // Создаем HTML для всех материалов
            let materialsHTML = '<div class="materials-list">';
            
            materials.forEach((material, index) => {
                const date = new Date(material.timestamp).toLocaleString('ru-RU');
                const isLatest = index === 0;
                
                materialsHTML += `
                    <div class="material-item ${isLatest ? 'latest' : ''}" data-material-id="${material.id}">
                        <div class="material-header">
                            <div class="material-title">
                                ${isLatest ? '🆕 ' : ''}${material.title || 'Финансовый документ'}
                                ${isLatest ? '<span class="latest-badge">Новый</span>' : ''}
                            </div>
                            <div class="material-meta">
                                <span class="material-date">📅 ${date}</span>
                                <span class="material-chars">📊 ${material.charCount} символов</span>
                            </div>
                        </div>
                        <div class="material-preview">
                            <div class="generated-text">${material.preview}</div>
                        </div>
                        <div class="material-actions">
                            <button class="action-btn" onclick="contentFactory.viewFullContent('${material.id}')">
                                👁️ Просмотр
                            </button>
                            <button class="action-btn" onclick="contentFactory.copyMaterial('${material.id}')">
                                📋 Копировать
                            </button>
                            <button class="action-btn" onclick="contentFactory.downloadMaterial('${material.id}')">
                                💾 Скачать
                            </button>
                            <button class="action-btn delete-btn" onclick="contentFactory.deleteMaterial('${material.id}')">
                                🗑️ Удалить
                            </button>
                        </div>
                    </div>
                `;
            });
            
            materialsHTML += '</div>';
            lastPreview.innerHTML = materialsHTML;
            
            // Сохраняем материалы для использования в других функциях
            this.userMaterials = materials;
        } else {
            this.showNoMaterials();
        }
    }
    
    showNoMaterials() {
        const lastPreview = document.getElementById('last-preview');
        lastPreview.innerHTML = '<p class="placeholder">Нет сгенерированных материалов</p>';
    }

    // Методы для работы с отдельными материалами
    async viewFullContent(materialId) {
        try {
            const response = await fetch(`/api/user/materials/${materialId}`, {
                credentials: 'include'
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    // Показываем полный контент в модальном окне или новой вкладке
                    this.showFullContentModal({
                        content: data.content,
                        metadata: data.metadata,
                        timestamp: data.timestamp
                    });
                } else {
                    alert('Ошибка загрузки материала');
                }
            } else {
                alert('Ошибка загрузки материала');
            }
        } catch (error) {
            console.error('Ошибка загрузки материала:', error);
            alert('Ошибка загрузки материала');
        }
    }

    showFullContentModal(material) {
        // Создаем модальное окно для просмотра полного контента
        const modal = document.createElement('div');
        modal.className = 'full-content-modal';
        
        const title = material.metadata?.params?.title || 'Финансовый документ';
        const charCount = material.metadata?.charCount || 'N/A';
        const timestamp = material.timestamp || new Date().toISOString();
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="close-btn" onclick="this.closest('.full-content-modal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="content-meta">
                        <span>📅 ${new Date(timestamp).toLocaleString('ru-RU')}</span>
                        <span>📊 ${charCount} символов</span>
                    </div>
                    <div class="full-content">
                        <div class="generated-text">${material.content}</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="action-btn" onclick="contentFactory.copyFullContent('${material.content.replace(/'/g, "\\'")}')">📋 Копировать</button>
                    <button class="action-btn" onclick="contentFactory.downloadFullContent('${material.content.replace(/'/g, "\\'")}', '${title.replace(/'/g, "\\'")}')">💾 Скачать</button>
                    <button class="action-btn" onclick="this.closest('.full-content-modal').remove()">❌ Закрыть</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    async copyMaterial(materialId) {
        try {
            const response = await fetch(`/api/user/materials/${materialId}`, {
                credentials: 'include'
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    navigator.clipboard.writeText(data.material.content)
                        .then(() => alert('Материал скопирован в буфер обмена'))
                        .catch(() => alert('Ошибка копирования'));
                } else {
                    alert('Ошибка загрузки материала');
                }
            } else {
                alert('Ошибка загрузки материала');
            }
        } catch (error) {
            console.error('Ошибка копирования материала:', error);
            alert('Ошибка копирования материала');
        }
    }

    async downloadMaterial(materialId) {
        try {
            const response = await fetch(`/api/user/materials/${materialId}`, {
                credentials: 'include'
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.downloadFullContent(data.material.content, data.material.title);
                } else {
                    alert('Ошибка загрузки материала');
                }
            } else {
                alert('Ошибка загрузки материала');
            }
        } catch (error) {
            console.error('Ошибка скачивания материала:', error);
            alert('Ошибка скачивания материала');
        }
    }

    async deleteMaterial(materialId) {
        if (confirm('Вы уверены, что хотите удалить этот материал? Это действие нельзя отменить.')) {
            try {
                const response = await fetch(`/api/user/materials/${materialId}`, {
                    method: 'DELETE',
                    credentials: 'include'
                });
                
                if (response.ok) {
                    const data = await response.json();
                    if (data.success) {
                        // Удаляем элемент из интерфейса
                        const materialElement = document.querySelector(`[data-material-id="${materialId}"]`);
                        if (materialElement) {
                            materialElement.remove();
                        }
                        
                        // Показываем уведомление
                        alert('Материал успешно удален');
                        
                        // Обновляем список материалов
                        this.showGeneratedMaterials();
                    } else {
                        alert('Ошибка при удалении материала: ' + data.message);
                    }
                } else {
                    alert('Ошибка при удалении материала');
                }
            } catch (error) {
                console.error('Ошибка удаления материала:', error);
                alert('Ошибка при удалении материала');
            }
        }
    }

    copyFullContent(content) {
        navigator.clipboard.writeText(content)
            .then(() => alert('Контент скопирован в буфер обмена'))
            .catch(() => alert('Ошибка копирования'));
    }

    downloadFullContent(content, title) {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title || 'financial-document'}-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }



    copyContent() {
        if (!this.currentResult?.expression) {
            alert('Нет контента для копирования');
            return;
        }
        
        navigator.clipboard.writeText(this.currentResult.expression)
            .then(() => alert('Контент скопирован в буфер обмена'))
            .catch(() => alert('Ошибка копирования'));
    }

    downloadContent() {
        if (!this.currentResult?.expression) {
            alert('Нет контента для скачивания');
            return;
        }
        
        const content = this.currentResult.expression;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `financial-document-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    showError(message) {
        alert(`Ошибка: ${message}`);
    }
    
    // Функции для работы с пользователем
    loadUserInfo() {
        const username = localStorage.getItem('username');
        if (username) {
            document.getElementById('current-user').textContent = username;
        }
    }

    
    
    logout() {
        console.log('Выход из системы...');
        
        // Очищаем localStorage
        localStorage.removeItem('authToken');
        localStorage.removeItem('username');
        
        // Очищаем cookie authToken
        document.cookie = 'authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        
        // Перенаправляем на страницу авторизации
        window.location.href = '/';
    }
    
    // Удалены старые методы - теперь используются новые методы для работы с материалами
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.contentFactory = new ContentFactory();
});

// Глобальная функция для вызова из HTML
function logout() {
    console.log('Глобальная функция logout вызвана');
    
    try {
        // Очищаем данные сразу
        localStorage.removeItem('authToken');
        localStorage.removeItem('username');
        
        // Очистка cookie
        document.cookie = 'authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        
        console.log('Данные очищены, перенаправляем...');
        
        // Немедленное перенаправление
        window.location.href = '/';
    } catch (error) {
        console.error('Ошибка при выходе:', error);
        // Принудительное перенаправление даже при ошибке
        window.location.href = '/';
    }
}
