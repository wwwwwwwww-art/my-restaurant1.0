
(function () {
    const restaurantsData = [
        {
            id: 1,
            name: "Терраса",
            cuisine: "Европейская · Итальянская",
            price: "₽₽₽",
            rating: "4.9",
            image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop",
            slots: ["12:00", "13:00", "14:00", "18:00", "19:00", "20:00"]
        },
        {
            id: 2,
            name: "Мидзу",
            cuisine: "Японская · Азиатская",
            price: "₽₽",
            rating: "4.8",
            image: "https://images.unsplash.com/photo-1579027989536-b7b1f875659b?q=80&w=600&auto=format&fit=crop",
            slots: ["12:30", "13:30", "15:00", "18:30", "19:30", "21:00"]
        },
        {
            id: 3,
            name: "Усадьба",
            cuisine: "Русская · Авторская",
            price: "₽₽₽",
            rating: "4.7",
            image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=600&auto=format&fit=crop",
            slots: ["12:00", "14:00", "16:00", "18:00", "19:00", "20:00"]
        },
        {
            id: 4,
            name: "Генацвале",
            cuisine: "Грузинская · Кавказская",
            price: "₽₽",
            rating: "4.9",
            image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=600&auto=format&fit=crop",
            slots: ["13:00", "14:00", "16:00", "18:30", "19:30", "20:30"]
        },
        {
            id: 5,
            name: "Остерия",
            cuisine: "Итальянская · Средиземноморская",
            price: "₽₽",
            rating: "4.8",
            image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=600&auto=format&fit=crop",
            slots: ["12:00", "13:30", "15:00", "18:00", "19:30", "21:00"]
        }
    ];

    let restaurants = restaurantsData.map(restaurant => ({
        ...restaurant,
        slots: restaurant.slots.map(time => ({
            time,
            booked: false
        }))
    }));

    let currentRestaurantId = null;
    let selectedSlot = null;

    const restaurantsGrid = document.getElementById("restaurantsGrid");

    function renderRestaurants() {
        if (!restaurantsGrid) return;

        restaurantsGrid.innerHTML = restaurants.map(r => `
            <div class="restaurant-card">
                <div class="card-img">
                    <img
                        src="${r.image}"
                        alt="${r.name}"
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        onerror="this.style.display='none'; this.parentElement.classList.add('image-error');"
                    >
                    <div class="card-rating">★ ${r.rating}</div>
                </div>

                <div class="card-content">
                    <h3>${r.name}</h3>
                    <p class="card-cuisine">${r.cuisine}</p>
                    <div class="card-info">
                        <span>${r.price}</span>
                    </div>

                    <div class="card-slots">
                        ${r.slots
                            .filter(slot => !slot.booked)
                            .slice(0, 3)
                            .map(slot => `
                                <button
                                    class="slot-btn"
                                    onclick="openModal(${r.id}, '${slot.time}')"
                                >
                                    ${slot.time}
                                </button>
                            `).join("")}
                    </div>

                    <button
                        class="book-btn"
                        onclick="openModal(${r.id})"
                    >
                        Забронировать
                    </button>
                </div>
            </div>
        `).join("");
    }

    function renderModalSlots(preTime) {
        const modalSlots = document.getElementById("modalSlots");
        if (!modalSlots) return;

        const restaurant = restaurants.find(r => r.id === currentRestaurantId);
        if (!restaurant) return;

        modalSlots.innerHTML = restaurant.slots.map(slot => `
            <button
                class="modal-slot ${slot.booked ? "booked" : ""} ${slot.time === preTime ? "selected" : ""}"
                ${slot.booked ? "disabled" : ""}
                onclick="selectSlot('${slot.time}')"
            >
                ${slot.time}
            </button>
        `).join("");

        selectedSlot = null;

        if (preTime) {
            const availableSlot = restaurant.slots.find(
                slot => slot.time === preTime && !slot.booked
            );

            if (availableSlot) {
                selectedSlot = preTime;
                const button = [...modalSlots.querySelectorAll("button")]
                    .find(btn => btn.textContent.trim() === preTime);

                if (button) button.classList.add("selected");
            }
        }

        const confirmBtn = document.getElementById("modalConfirmBtn");
        if (confirmBtn) confirmBtn.disabled = !selectedSlot;
    }

    window.openModal = function (restId, preTime) {
        currentRestaurantId = restId;
        selectedSlot = null;

        const restaurant = restaurants.find(r => r.id === restId);
        if (!restaurant) return;

        const modalOverlay = document.getElementById("modalOverlay");
        const modalSubtitle = document.getElementById("modalSubtitle");
        const modalConfirmBtn = document.getElementById("modalConfirmBtn");

        if (modalSubtitle) {
            modalSubtitle.textContent =
                `${restaurant.name} · ${restaurant.cuisine.split("·")[0].trim()}`;
        }

        renderModalSlots(preTime);

        if (modalOverlay) modalOverlay.classList.add("show");
        if (modalConfirmBtn) modalConfirmBtn.disabled = !selectedSlot;
    };

    window.selectSlot = function (time) {
        const restaurant = restaurants.find(r => r.id === currentRestaurantId);
        if (!restaurant) return;

        const slot = restaurant.slots.find(s => s.time === time);
        if (!slot || slot.booked) return;

        selectedSlot = time;

        const modalSlots = document.getElementById("modalSlots");
        if (modalSlots) {
            modalSlots.querySelectorAll("button").forEach(button => {
                button.classList.toggle(
                    "selected",
                    button.textContent.trim() === time
                );
            });
        }

        const confirmBtn = document.getElementById("modalConfirmBtn");
        if (confirmBtn) confirmBtn.disabled = false;
    };

    window.confirmBooking = function () {
        if (!currentRestaurantId || !selectedSlot) return;

        const restaurant = restaurants.find(r => r.id === currentRestaurantId);
        if (!restaurant) return;

        const slot = restaurant.slots.find(s => s.time === selectedSlot);
        if (!slot || slot.booked) {
            showToast("Этот слот уже занят, выберите другой.");
            return;
        }

        slot.booked = true;

        renderRestaurants();

        showToast(
            `Столик в «${restaurant.name}» на ${selectedSlot} подтверждён!`
        );

        closeModal();
    };

    window.closeModal = function () {
        const modalOverlay = document.getElementById("modalOverlay");
        if (modalOverlay) modalOverlay.classList.remove("show");

        currentRestaurantId = null;
        selectedSlot = null;
    };

    function showToast(message) {
        let toast = document.getElementById("toast");

        if (!toast) {
            toast = document.createElement("div");
            toast.id = "toast";
            toast.className = "toast";
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.classList.add("show");

        setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    }

    renderRestaurants();
})();
