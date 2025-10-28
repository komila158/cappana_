function qs(id) { return document.getElementById(id); }
document.getElementById('year').textContent = new Date().getFullYear();


async function sendToTelegram(data) {
    const botToken = "7580063898:AAHlf9B3KOvBA1yMo4l9f-eT3I-2EetgLXM";
    const chatId = "1571070022";

    const message = `
🧾 *Yangi rezervatsiya!*
👤 Ism: ${data.firstName2}
👥 Familya: ${data.lastName2}
📅 Sana: ${data.date2}
🕒 Soat: ${data.time2}
👫 Odamlar soni: ${data.guests2}
☎️ Telefon: ${data.phone2}
📝 Izoh: ${data.notes2 || "—"}
`;

    try {
        const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: "Markdown"
            })
        });
        const result = await response.json();
        console.log("✅ Telegram javobi:", result);
    } catch (err) {
        console.error("❌ Telegramga yuborishda xato:", err);
    }
}


function setupForm(formId, messageId) {
    const form = qs(formId);
    const message = qs(messageId);

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        message.textContent = '';


        const data = {};
        const valid = Array.from(form.querySelectorAll('[required]')).every(input => {
            if (!input.value || input.value.trim() === '') {
                input.style.borderColor = '#f6c6c6';
                return false;
            }
            input.style.borderColor = '#e6e6e6';
            data[input.name] = input.value.trim();
            return true;
        });

        if (!valid) {
            message.textContent = 'Iltimos, kerakli maydonlarni to‘ldiring.';
            return;
        }


        const dateVal = form.querySelector('[type=date]').value;
        const timeVal = form.querySelector('[type=time]').value;
        if (dateVal) {
            const selected = new Date(dateVal + 'T' + (timeVal || '00:00'));
            const now = new Date();
            if (selected < now) {
                message.textContent = 'Iltimos, o‘tgan sana va vaqtni tanlamang.';
                return;
            }
        }


        const id = 'CAP-' + Math.random().toString(36).slice(2, 9).toUpperCase();
        data.bookingId = id;
        data.created = new Date().toISOString();


        const store = JSON.parse(localStorage.getItem('capanna_bookings') || '[]');
        store.push(data);
        localStorage.setItem('capanna_bookings', JSON.stringify(store));


        sendToTelegram(data);


        const modal = qs('modal');
        const modalContent = qs('modalContent');
        modalContent.innerHTML = `
        <div class="success-icon">✓</div>
        <h3 style="text-align:center;margin:6px 0">Rezervatsiya tasdiqlandi</h3>
        <p class="muted" style="text-align:center">Booking ID: <strong>${id}</strong></p>
        <div style="margin-top:10px;padding:10px;background:var(--bg);border-radius:10px;font-size:14px">
          <strong>${data.firstName2} ${data.lastName2}</strong><br>
          Sana: <strong>${dateVal}</strong> • Soat: <strong>${timeVal}</strong><br>
          Odamlar: <strong>${data.guests2}</strong>
        </div>
        <p class="muted" style="margin-top:10px;font-size:13px">Biz sizga tasdiq xabarini SMS yoki Telegram orqali yuboramiz.</p>
      `;
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');


        form.reset();
    });
}


setupForm('reservationForm2', 'formMessage2');


qs('modalClose').addEventListener('click', function () {
    const modal = qs('modal');
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
});


document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});


const today = new Date().toISOString().split('T')[0];
document.querySelectorAll('input[type=date]').forEach(i => {
    i.setAttribute('min', today);
    if (!i.value) i.value = today;
});
