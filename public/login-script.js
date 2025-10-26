// Login Script

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Сохраняем токен в localStorage
                localStorage.setItem('authToken', result.token);
                localStorage.setItem('username', username);
                
                // Устанавливаем cookie для сервера
                document.cookie = `authToken=${result.token}; path=/; max-age=86400`;
                
                // Перенаправляем на страницу приложения
                window.location.href = '/app';
            } else {
                alert('Неверные учетные данные');
            }
        } catch (error) {
            console.error('Ошибка авторизации:', error);
            alert('Ошибка соединения с сервером');
        }
    });
});
