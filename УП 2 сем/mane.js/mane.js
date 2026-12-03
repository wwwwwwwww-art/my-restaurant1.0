function openModal(restId, preTime) {
        currentRestaurantId = restId;
        selectedSlot = null;
        const rest = restaurants.find(r => r.id === restId);
        if (!rest) return;

        modalSubtitle.textContent = `${rest.name} · ${rest.cuisine.split('·')[0].trim()}`;
        renderModalSlots(preTime);
        modalOverlay.classList.add('show');
        modalConfirmBtn.disabled = true;

        if (preTime) {
          const pre = modalSlots.querySelector(`.modal-slot.available[data-time="${preTime}"]`);
          if (pre) {
            pre.classList.add('selected');
            selectedSlot = preTime;
            modalConfirmBtn.disabled = false;
          }
        }
      }

      function renderModalSlots(preTime) {
        const rest = restaurants.find(r => r.id === currentRestaurantId);
        if (!rest) return;

        modalSlots.innerHTML = rest.slots.map(s => {
          const booked = s.booked;
          const cls = booked ? 'booked' : 'available';
          const sel = (s.time === preTime && !booked) ? ' selected' : '';
          return `<button class="modal-slot ${cls}${sel}" data-time="${s.time}" ${booked ? 'disabled' : ''}>${s.time}</button>`;
        }).join('');

        modalSlots.querySelectorAll('.modal-slot.available').forEach(btn => {
          btn.addEventListener('click', () => {
            modalSlots.querySelectorAll('.modal-slot').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedSlot = btn.dataset.time;
            modalConfirmBtn.disabled = false;
          });
        });
      }

      function closeModal() {
        modalOverlay.classList.remove('show');
        currentRestaurantId = null;
        selectedSlot = null;
        modalConfirmBtn.disabled = true;
      }

      function confirmBooking() {
        if (!currentRestaurantId || !selectedSlot) return;
        const rest = restaurants.find(r => r.id === currentRestaurantId);
        const slot = rest.slots.find(s => s.time === selectedSlot);
        
        if (!slot || slot.booked) {
          showToast('Этот слот уже занят, выберите другой.');
          closeModal();
          return;
        }

        slot.booked = true;
        renderCards();
        showToast(`Столик в «${rest.name}» на ${selectedSlot} подтверждён!`);
        closeModal();
      }

      renderCards();

      modalCloseBtn.addEventListener('click', closeModal);
      modalCancelBtn.addEventListener('click', closeModal);
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
      });
      modalConfirmBtn.addEventListener('click', confirmBooking);

      document.getElementById('burgerBtn').addEventListener('click', () => {
        showToast('Меню в разработке');
      });

const scrollBtn = document.getElementById('scrollToRestaurantsBtn');
if (scrollBtn) {
  scrollBtn.addEventListener('click', () => {
    const target = document.getElementById('restaurantsGrid');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}