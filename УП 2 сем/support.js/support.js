(function() {
      const supportForm = document.getElementById('supportForm');
      const formAlert = document.getElementById('formAlert');
      const nameInput = document.getElementById('nameInput');
      const emailInput = document.getElementById('emailInput');
      const topicSelect = document.getElementById('topicSelect');
      const messageInput = document.getElementById('messageInput');

      function prefillUserData() {
        const sessionStr = localStorage.getItem('stol_session');
        if (!sessionStr) return;
        try {
          const session = JSON.parse(sessionStr);
          const users = JSON.parse(localStorage.getItem('stol_users') || '[]');
          const user = users.find(u => u.email.toLowerCase() === session.email.toLowerCase());
          if (user) {
            nameInput.value = user.name || '';
            emailInput.value = user.email || '';
          }
        } catch (e) {}
      }

      supportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        formAlert.className = 'alert';

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const topic = topicSelect.value;
        const message = messageInput.value.trim();

        if (!name) {
          formAlert.textContent = 'Пожалуйста, укажите имя.';
          formAlert.className = 'alert error';
          return;
        }

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          formAlert.textContent = 'Введите корректный email.';
          formAlert.className = 'alert error';
          return;
        }

        if (!topic) {
          formAlert.textContent = 'Выберите тему обращения.';
          formAlert.className = 'alert error';
          return;
        }

        if (message.length < 10) {
          formAlert.textContent = 'Опишите вопрос подробнее (минимум 10 символов).';
          formAlert.className = 'alert error';
          return;
        }

        const tickets = JSON.parse(localStorage.getItem('stol_support_tickets') || '[]');
        tickets.push({
          id: 'ticket_' + Date.now(),
          name,
          email,
          topic,
          message,
          createdAt: new Date().toISOString(),
          status: 'new'
        });
        localStorage.setItem('stol_support_tickets', JSON.stringify(tickets));

        formAlert.textContent = 'Заявка отправлена! Мы ответим на указанный email в течение 24 часов.';
        formAlert.className = 'alert success';

        supportForm.reset();
        prefillUserData();

        setTimeout(() => {
          if (formAlert.classList.contains('success')) {
            formAlert.className = 'alert';
          }
        }, 5000);
      });

      prefillUserData();
    })();