(function() {
  const restaurantsData = [
    {
      name: 'Терраса',
      cuisine: 'Итальянская · винная карта',
      rating: 4.7,
      price: '₽₽₽',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop',
      slotsCount: 3
    },
    {
      name: 'Мидзу',
      cuisine: 'Азиатская · суши-бар',
      rating: 4.9,
      price: '₽₽₽₽',
      image: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?q=80&w=600&auto=format&fit=crop',
      slotsCount: 4
    },
    {
      name: 'Усадьба',
      cuisine: 'Русская · домашняя кухня',
      rating: 4.5,
      price: '₽₽',
      image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=600&auto=format&fit=crop',
      slotsCount: 2
    },
    {
      name: 'Генацвале',
      cuisine: 'Грузинская · вино',
      rating: 4.8,
      price: '₽₽₽',
      image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=600&auto=format&fit=crop',
      slotsCount: 5
    },
    {
      name: 'Остерия',
      cuisine: 'Итальянская · паста',
      rating: 4.6,
      price: '₽₽',
      image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=600&auto=format&fit=crop',
      slotsCount: 3
    }
  ];

  const authRequiredBlock = document.getElementById('authRequiredBlock');
  const mainBookingBlock = document.getElementById('mainBookingBlock');
  const formAlert = document.getElementById('formAlert');
  const bookingForm = document.getElementById('bookingForm');
  const restaurantsGrid = document.getElementById('restaurantsGrid');
  const restaurantSelect = document.getElementById('restaurantSelect');
  const dateInput = document.getElementById('dateInput');
  const timeSelect = document.getElementById('timeSelect');
  const guestsSelect = document.getElementById('guestsSelect');
  const tableMap = document.getElementById('tableMap');

  let selectedTable = null;

  // ----- Схема столиков -----
  // 8 столиков: некоторые "заняты" для реалистичности
  const tables = [
    { num: 1, seats: 2, busy: false },
    { num: 2, seats: 2, busy: true },
    { num: 3, seats: 4, busy: false },
    { num: 4, seats: 4, busy: false },
    { num: 5, seats: 6, busy: true },
    { num: 6, seats: 2, busy: false },
    { num: 7, seats: 4, busy: false },
    { num: 8, seats: 6, busy: false }
  ];

  function renderTables() {
    if (!tableMap) return;
    tableMap.innerHTML = tables.map(t => `
      <div class="table-item ${t.busy ? 'busy' : ''}" data-num="${t.num}" data-seats="${t.seats}">
        <span class="table-num">${t.num}</span>
        <span class="table-seats">${t.seats} мест</span>
      </div>
    `).join('');

    tableMap.querySelectorAll('.table-item').forEach(el => {
      el.addEventListener('click', () => {
        if (el.classList.contains('busy')) return;
        tableMap.querySelectorAll('.table-item').forEach(i => i.classList.remove('selected'));
        el.classList.add('selected');
        selectedTable = parseInt(el.dataset.num, 10);
      });
    });
  }

  // ----- Работа с данными -----
  function getUsers() {
    const data = localStorage.getItem('stol_users');
    return data ? JSON.parse(data) : [];
  }

  function saveUsers(users) {
    localStorage.setItem('stol_users', JSON.stringify(users));
  }

  function getSession() {
    const s = localStorage.getItem('stol_session');
    if (!s) return null;
    try { return JSON.parse(s); } catch (e) { return null; }
  }

  function checkAuth() {
    const session = getSession();
    if (!session || !session.email) {
      authRequiredBlock.classList.remove('hidden');
      mainBookingBlock.classList.add('hidden');
      return null;
    }

    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === session.email.toLowerCase());
    
    if (!user) {
      localStorage.removeItem('stol_session');
      authRequiredBlock.classList.remove('hidden');
      mainBookingBlock.classList.add('hidden');
      return null;
    }

    authRequiredBlock.classList.add('hidden');
    mainBookingBlock.classList.remove('hidden');
    return user;
  }

  function renderRestaurants() {
    restaurantsGrid.innerHTML = restaurantsData.map(r => `
      <div class="restaurant-card" data-name="${r.name}" data-cuisine="${r.cuisine}">
        <div class="card-img" style="background-image: url('${r.image}');">
          <div class="card-rating">
            <svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            ${r.rating}
          </div>
        </div>
        <div class="card-body">
          <div class="card-title">${r.name}</div>
          <div class="card-cuisine">${r.cuisine}</div>
          <div class="card-footer">
            <span class="price">${r.price}</span>
            <span class="slots-preview">${r.slotsCount} свободных слота</span>
          </div>
        </div>
      </div>
    `).join('');

    document.querySelectorAll('.restaurant-card').forEach(card => {
      card.addEventListener('click', () => {
        const name = card.dataset.name;
        
        document.querySelectorAll('.restaurant-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');

        restaurantSelect.value = name;

        document.querySelector('.booking-form-wrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  function fillSelect() {
    restaurantsData.forEach(r => {
      const option = document.createElement('option');
      option.value = r.name;
      option.textContent = `${r.name} (${r.cuisine.split('·')[0].trim()})`;
      restaurantSelect.appendChild(option);
    });
  }

  function setMinDate() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  // ----- Отправка формы -----
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    formAlert.className = 'alert';

    const restaurant = restaurantSelect.value;
    const date = dateInput.value;
    const time = timeSelect.value;
    const guests = guestsSelect.value;

    if (!restaurant) {
      formAlert.textContent = 'Выберите ресторан.';
      formAlert.className = 'alert error';
      return;
    }
    if (!date) {
      formAlert.textContent = 'Выберите дату.';
      formAlert.className = 'alert error';
      return;
    }
    if (!time) {
      formAlert.textContent = 'Выберите время.';
      formAlert.className = 'alert error';
      return;
    }
    if (!selectedTable) {
      formAlert.textContent = 'Пожалуйста, выберите столик на схеме.';
      formAlert.className = 'alert error';
      return;
    }

    const session = getSession();
    if (!session || !session.email) {
      formAlert.textContent = 'Сессия истекла. Пожалуйста, войдите заново.';
      formAlert.className = 'alert error';
      setTimeout(() => window.location.href = '/profile.html/profile.html', 1500);
      return;
    }

    const users = getUsers();
    const userIndex = users.findIndex(u => u.email.toLowerCase() === session.email.toLowerCase());

    if (userIndex === -1) {
      formAlert.textContent = 'Пользователь не найден.';
      formAlert.className = 'alert error';
      return;
    }

    const dateObj = new Date(date);
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const formattedDate = `${dateObj.getDate()} ${months[dateObj.getMonth()]}`;

    const restData = restaurantsData.find(r => r.name === restaurant);
    const cuisine = restData ? restData.cuisine : '';

    // Собираем пожелания
    const wishes = [];
    document.querySelectorAll('input[name="wish"]:checked').forEach(chk => {
      wishes.push(chk.value);
    });

    if (!users[userIndex].bookings) {
      users[userIndex].bookings = [];
    }

    users[userIndex].bookings.push({
      restaurant,
      cuisine,
      date: formattedDate,
      time,
      guests,
      table: selectedTable,
      wishes: wishes,
      status: 'active',
      createdAt: new Date().toISOString()
    });

    saveUsers(users);

    formAlert.textContent = `Столик №${selectedTable} в «${restaurant}» на ${formattedDate}, ${time} успешно забронирован!`;
    formAlert.className = 'alert success';

    bookingForm.reset();
    selectedTable = null;
    tableMap.querySelectorAll('.table-item').forEach(i => i.classList.remove('selected'));

    setTimeout(() => {
      window.location.href = '/profile.html/profile.html';
    }, 2000);
  });

  // ----- Инициализация -----
  renderTables();
  renderRestaurants();
  fillSelect();
  setMinDate();
  checkAuth();
})();