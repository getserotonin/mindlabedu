/**
 * MindLab Form Handler - OOP Version
 * Terintegrasi dengan MindLabAPI (js/main.js) tanpa mengubah struktur UI formulir.
 */

// 1. CLASS SERVICE (Menggunakan endpoint terpusat dari MindLabAPI)
class RegistrationService {
    async getFullSessions() {
        try {
            const result = await MindLabAPI.get('getSlotPenuh');
            const rawList = Array.isArray(result)
                ? result
                : (Array.isArray(result?.data) ? result.data : []);

            const fullSessions = [];
            rawList.forEach(item => {
                if (typeof item === 'string') {
                    fullSessions.push(item.trim());
                } else if (item && typeof item === 'object') {
                    const hari = String(item.hari || item.jadwalHari || item.Hari || '').trim();
                    const sesi = String(item.sesi || item.sesiWaktu || item.Sesi || '').trim();
                    const status = String(item.status || item.statusSlot || item.Status || 'Penuh').trim().toLowerCase();

                    if (hari && sesi && (status.includes('penuh') || status.includes('full') || status.includes('tutup'))) {
                        fullSessions.push(`${hari}-${sesi}`);
                    }
                }
            });

            return fullSessions;
        } catch (error) {
            console.error('Gagal memuat kuota slot:', error);
            return [];
        }
    }

    async submitRegistration(formData) {
        try {
            const payload = { action: 'submitPendaftaran', ...formData };

            if (typeof MindLabAPI.post === 'function') {
                const res = await MindLabAPI.post(payload);
                return res !== false;
            }

            await fetch(MindLabAPI.WEB_APP_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload)
            });
            return true;
        } catch (error) {
            console.error('Gagal mengirimkan data pendaftaran:', error);
            return false;
        }
    }
}

// 2. CLASS UI
class FormUI {
    constructor() {
        this.form = document.getElementById('formMindLab');
        this.sessionSelect = document.getElementById('pilihanSesi');
        this.submitBtn = document.getElementById('btnSubmit');
        this.loadingSesi = document.getElementById('loadingSesi');
        this.loadingSubmit = document.getElementById('loadingSubmit');

        this.masterSessions = [
            'Siang (14.30 - 15.30)',
            'Sore (16.00 - 17.00)'
        ];
    }

    toggleSessionLoading(isLoading) {
        if (this.loadingSesi) {
            this.loadingSesi.style.display = isLoading ? 'block' : 'none';
        }

        const dayCheckboxes = document.querySelectorAll('input[name="pilihanHari[]"]');
        dayCheckboxes.forEach(cb => cb.disabled = isLoading);

        const isAnyChecked = Array.from(dayCheckboxes).some(cb => cb.checked);
        if (this.sessionSelect) {
            this.sessionSelect.disabled = isLoading || !isAnyChecked;
        }
    }

    toggleSubmitLoading(isLoading) {
        if (this.loadingSubmit) {
            this.loadingSubmit.style.display = isLoading ? 'block' : 'none';
        }
        if (this.submitBtn) {
            this.submitBtn.disabled = isLoading;
            this.submitBtn.innerText = isLoading ? 'Sedang Mengirim...' : 'Kirim Data Pendaftaran';
        }
    }

    renderSessionOptions(selectedDays, fullSessionsList) {
        if (!this.sessionSelect) return;
        this.sessionSelect.innerHTML = '';

        if (!selectedDays || selectedDays.length === 0) {
            this.sessionSelect.innerHTML = '<option value="">Pilih Hari Terlebih Dahulu...</option>';
            this.sessionSelect.disabled = true;
            return;
        }

        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.innerText = 'Pilih Jam Sesi...';
        this.sessionSelect.appendChild(defaultOption);

        let availableSlotsCount = 0;

        this.masterSessions.forEach(sesi => {
            const isAvailableOnAllSelectedDays = selectedDays.every(day => {
                const identifier = `${day}-${sesi}`;
                return !fullSessionsList.includes(identifier);
            });

            if (isAvailableOnAllSelectedDays) {
                const option = document.createElement('option');
                option.value = sesi;
                option.innerText = sesi;
                this.sessionSelect.appendChild(option);
                availableSlotsCount++;
            }
        });

        if (availableSlotsCount === 0) {
            this.sessionSelect.innerHTML = '<option value="">❌ Maaf, seluruh sesi di hari pilihan Anda telah penuh</option>';
            this.sessionSelect.disabled = true;
        } else {
            this.sessionSelect.disabled = false;
        }
    }

    getFormData() {
        const formDataObj = new FormData(this.form);
        const data = {};

        for (let [key, value] of formDataObj.entries()) {
            if (data[key]) {
                if (!Array.isArray(data[key])) {
                    data[key] = [data[key]];
                }
                data[key].push(value);
            } else {
                data[key] = value;
            }
        }

        // Otomatis format nomor WhatsApp ke awalan 62
        if (data['whatsapp']) {
            let wa = data['whatsapp'].trim();
            if (wa.startsWith('0')) {
                wa = wa.substring(1);
            }
            data['whatsapp'] = wa.startsWith('62') ? wa : '62' + wa;
        }

        if (data['pilihanHari[]']) {
            data['pilihanHari'] = Array.isArray(data['pilihanHari[]'])
                ? data['pilihanHari[]'].join(', ')
                : data['pilihanHari[]'];
            delete data['pilihanHari[]'];
        }

        return data;
    }

    resetForm() {
        if (this.form) this.form.reset();
        if (this.sessionSelect) {
            this.sessionSelect.innerHTML = '<option value="">Pilih Hari Terlebih Dahulu...</option>';
            this.sessionSelect.disabled = true;
        }
    }
}

// 3. CLASS CONTROLLER
class FormController {
    constructor(serviceInstance, uiInstance) {
        this.service = serviceInstance;
        this.ui = uiInstance;
        this.fullSessionsCache = [];
    }

    init() {
        // Berhenti aman jika halaman saat ini tidak memiliki form pendaftaran
        if (!this.ui.form) return;

        const dayCheckboxes = document.querySelectorAll('input[name="pilihanHari[]"]');
        dayCheckboxes.forEach(cb => {
            cb.addEventListener('change', (e) => this.handleDayChange(e));
        });

        this.ui.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.preloadQuotaData();
    }

    async preloadQuotaData() {
        this.ui.toggleSessionLoading(true);
        this.fullSessionsCache = await this.service.getFullSessions();
        this.ui.toggleSessionLoading(false);
    }

    handleDayChange(event) {
        const checkedBoxes = document.querySelectorAll('input[name="pilihanHari[]"]:checked');

        if (checkedBoxes.length > 3) {
            event.target.checked = false;
            alert('Maksimal Anda hanya bisa memilih 3 hari dalam sepekan.');
            return;
        }

        const selectedDays = Array.from(checkedBoxes).map(cb => cb.value);
        this.ui.renderSessionOptions(selectedDays, this.fullSessionsCache);
    }

    async handleFormSubmit(event) {
        event.preventDefault();

        const checkedBoxes = document.querySelectorAll('input[name="pilihanHari[]"]:checked');
        if (checkedBoxes.length === 0) {
            alert('Mohon pilih minimal 1 hari jadwal pembelajaran.');
            return;
        }
        if (checkedBoxes.length > 3) {
            alert('Maksimal hanya 3 hari jadwal pembelajaran.');
            return;
        }

        this.ui.toggleSubmitLoading(true);
        const payload = this.ui.getFormData();

        const isSuccess = await this.service.submitRegistration(payload);
        this.ui.toggleSubmitLoading(false);

        if (isSuccess) {
            alert('Selamat! Data Calon Siswa MindLab berhasil terkirim. Tim kami akan segera menghubungi Anda via WhatsApp.');
            this.ui.resetForm();
            this.preloadQuotaData();
        } else {
            alert('Terjadi kendala teknis saat mengirim data. Mohon coba beberapa saat lagi atau langsung hubungi Kak Andin.');
        }
    }
}

// --- INSTANSIASI SAAT DOM SIAP ---
document.addEventListener('DOMContentLoaded', () => {
    const serviceInstance = new RegistrationService();
    const uiInstance = new FormUI();
    const app = new FormController(serviceInstance, uiInstance);
    app.init();
});