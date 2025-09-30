document.addEventListener('DOMContentLoaded', () => {
    // Bu dəyişən bütün funksiyalar üçün əlçatan olacaq qlobal şifrə dəyişənidir
    let ADMIN_PASSWORD = '';

    // Bütün HTML elementlərini əvvəlcədən seçirik
    const loginForm = document.getElementById('loginForm');
    const adminArea = document.getElementById('adminArea');
    const adminMsg = document.getElementById('adminMsg');
    const adminPassInput = document.getElementById('adminPass');

    const views = {
        tourForm: document.getElementById('tourForm'),
        carForm: document.getElementById('carForm'),
        destinationForm: document.getElementById('destinationForm'),
        submissionsView: document.getElementById('submissionsView'),
        contactsView: document.getElementById('contactsView')
    };
    
    const buttons = {
        tourForm: document.getElementById('showTourFormBtn'),
        carForm: document.getElementById('showCarFormBtn'),
        destinationForm: document.getElementById('showDestinationFormBtn'),
        submissionsView: document.getElementById('showSubmissionsBtn'),
        contactsView: document.getElementById('showContactsBtn')
    };

    const bookingList = document.getElementById('booking-list');
    const contactList = document.getElementById('contact-list');

    // Admin Girişi
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const passValue = adminPassInput.value.trim();
        if (passValue) {
            ADMIN_PASSWORD = passValue; // Qlobal şifrəni burada təyin edirik
            adminArea.style.display = 'block';
            loginForm.style.display = 'none';
        }
    });

    // Bölmələr arasında keçid
    Object.keys(buttons).forEach(key => {
        if (buttons[key]) {
            buttons[key].addEventListener('click', () => switchView(key));
        }
    });

    function switchView(activeViewKey) {
        Object.keys(views).forEach(key => {
            if (views[key]) {
                views[key].style.display = 'none';
            }
            if (buttons[key]) {
                buttons[key].classList.remove('btn-primary');
                buttons[key].classList.add('btn-secondary');
            }
        });

        const activeView = views[activeViewKey];
        const activeButton = buttons[activeViewKey];
        
        if (activeView) {
            activeView.style.display = activeViewKey.includes('Form') ? 'flex' : 'block';
        }
        if (activeButton) {
            activeButton.classList.add('btn-primary');
            activeButton.classList.remove('btn-secondary');
        }

        if (activeViewKey === 'submissionsView') fetchBookings();
        if (activeViewKey === 'contactsView') fetchContacts();
    }

    // Məlumatları yükləyən funksiyalar
    async function fetchBookings() {
        await fetchData('/api/bookings', bookingList, renderBookingItem);
    }
    async function fetchContacts() {
        await fetchData('/api/contacts', contactList, renderContactItem);
    }

    // Ümumi məlumat yükləmə funksiyası
    async function fetchData(url, container, renderFunc) {
        if (!ADMIN_PASSWORD) {
            container.innerHTML = '<p class="text-danger">Giriş edilməyib! Zəhmət olmasa şifrəni daxil edin.</p>';
            return;
        }
        container.innerHTML = '<p>Yüklənir...</p>';
        try {
            const res = await fetch(url, { headers: { 'x-admin-pass': ADMIN_PASSWORD } });
            if (res.status === 401) throw new Error('Şifrə yanlışdır və ya sessiyanız bitib.');
            if (!res.ok) throw new Error('Server xətası.');
            
            const data = await res.json();
            container.innerHTML = '';
            if (data.length === 0) {
                container.innerHTML = '<p>Heç bir məlumat tapılmadı.</p>';
            } else {
                data.forEach(item => container.appendChild(renderFunc(item)));
            }
        } catch (err) {
            container.innerHTML = `<p class="text-danger">${err.message}</p>`;
        }
    }

    // Müraciət elementini yaratmaq
    function renderBookingItem(b) {
        const item = document.createElement('div');
        item.className = 'list-group-item';
        item.innerHTML = `
            <div class="d-flex w-100 justify-content-between">
                <h5 class="mb-1">${b.avtomobil_modeli || 'Model qeyd edilməyib'}</h5>
                <small>Tarix: ${new Date(b.receivedAt).toLocaleString()}</small>
            </div>
            <p class="mb-1"><strong>Müştəri:</strong> ${b.ad || ''} ${b.soyad || ''} | <strong>Telefon:</strong> ${b.telefon || 'Yoxdur'} | <strong>Email:</strong> ${b.email || 'Yoxdur'}</p>
            <p class="mb-1"><strong>Tarixlər:</strong> ${b.tehvil_tarixi || '?'} - ${b.qaytarma_tarixi || '?'}</p>
            <small><strong>Qeydlər:</strong> ${b.qeydler || 'Yoxdur'}</small>
        `;
        return item;
    }

    // Əlaqə mesajı elementini yaratmaq
    function renderContactItem(c) {
        const item = document.createElement('div');
        item.className = 'list-group-item';
        item.innerHTML = `
            <div class="d-flex w-100 justify-content-between">
                <h5 class="mb-1">${c.name || 'Adsız'} (${c.email || 'Email yoxdur'})</h5>
                <small>${new Date(c.receivedAt).toLocaleString()}</small>
            </div>
            <p class="mb-1"><strong>Mövzu:</strong> ${c.subject || 'Yoxdur'}</p>
            <small><strong>Mesaj:</strong> ${c.message || 'Yoxdur'}</small>
        `;
        return item;
    }

    // Formları göndərmək
    Object.keys(views).forEach(key => {
        if (key.includes('Form') && views[key]) {
            views[key].addEventListener('submit', (e) => {
                e.preventDefault();
                const itemType = key.replace('Form', '');
                let apiEndpoint = `/api/${itemType.toLowerCase()}s`;
                if (itemType === 'submission') apiEndpoint = '/api/bookings'; // Endpoint adını düzəldirik

                const typeName = itemType.charAt(0).toUpperCase() + itemType.slice(1);
                submitForm(apiEndpoint, views[key], typeName);
            });
        }
    });

    async function submitForm(url, formElement, itemType) {
        if (!ADMIN_PASSWORD) {
            adminMsg.innerHTML = '<div class="alert alert-danger">Giriş edilməyib!</div>';
            return;
        }
        const body = new FormData(formElement);
        adminMsg.innerHTML = '<div class="alert alert-info">Göndərilir...</div>';
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'x-admin-pass': ADMIN_PASSWORD },
                body: body
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error || 'Xəta baş verdi');
            adminMsg.innerHTML = `<div class="alert alert-success">${itemType} uğurla əlavə edildi!</div>`;
            formElement.reset();
        } catch (err) {
            adminMsg.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
        }
    }
});