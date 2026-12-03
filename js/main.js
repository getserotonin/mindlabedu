/**
 * =====================================================================
 * 1. MINDLAB CORE API & SHARED HELPERS
 * =====================================================================
 */
window.MindLabAPI = (() => {
    const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxhhM3K0en9YlWcuG79KBG8eahtGEvBUUEC7HFH2ZjSdeRHJOAujb9jOWg5fiFdgvAZjA/exec';
    const DEFAULT_TTL_MS = 5 * 60 * 1000; // Cache 5 menit

    function getCache(key) {
        if (!key) return null;
        try {
            const raw = sessionStorage.getItem(`mindlab_${key}`);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (Date.now() > parsed.expiry) {
                sessionStorage.removeItem(`mindlab_${key}`);
                return null;
            }
            return parsed.value;
        } catch {
            return null;
        }
    }

    function setCache(key, value, ttlMs = DEFAULT_TTL_MS) {
        if (!key) return;
        try {
            sessionStorage.setItem(`mindlab_${key}`, JSON.stringify({
                value,
                expiry: Date.now() + ttlMs
            }));
        } catch {}
    }

    function clearCache(key = '') {
        if (key) {
            sessionStorage.removeItem(`mindlab_${key}`);
            return;
        }
        Object.keys(sessionStorage)
            .filter(k => k.startsWith('mindlab_'))
            .forEach(k => sessionStorage.removeItem(k));
    }

    async function get(action, params = {}, options = {}) {
        const {
            cacheKey = null,
            ttlMs = DEFAULT_TTL_MS,
            timeoutMs = 15000,
            forceRefresh = false
        } = options;

        if (cacheKey && !forceRefresh) {
            const cachedData = getCache(cacheKey);
            if (cachedData) return cachedData;
        }

        const url = new URL(WEB_APP_URL);
        url.searchParams.set('action', action);
        Object.entries(params).forEach(([k, v]) => {
            if (v !== undefined && v !== null && String(v).trim() !== '') {
                url.searchParams.set(k, String(v).trim());
            }
        });

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const res = await fetch(url.toString(), { signal: controller.signal });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();

            const isValid = data?.status === 'success' || Array.isArray(data);
            if (cacheKey && isValid) {
                setCache(cacheKey, data, ttlMs);
            }
            return data;
        } catch (err) {
            if (err.name === 'AbortError') {
                throw new Error('Koneksi ke server terlalu lama. Silakan coba lagi.');
            }
            throw err;
        } finally {
            clearTimeout(timer);
        }
    }

    async function post(payload, options = {}) {
        const { timeoutMs = 20000 } = options;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const res = await fetch(WEB_APP_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload),
                signal: controller.signal
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } catch (err) {
            if (err.name === 'AbortError') {
                throw new Error('Pengiriman data melebihi batas waktu. Periksa koneksi internet.');
            }
            throw err;
        } finally {
            clearTimeout(timer);
        }
    }

    async function fillPeriodeDropdown(selectId, defaultOptionText = 'Semua Periode') {
        const selectEl = document.getElementById(selectId);
        if (!selectEl) return;

        try {
            const res = await get('getDropdownPeriode', {}, { cacheKey: 'dropdown_periode' });
            selectEl.innerHTML = `<option value="">${defaultOptionText}</option>`;

            if (res.status === 'success' && Array.isArray(res.data)) {
                res.data.forEach(periode => {
                    const opt = document.createElement('option');
                    opt.value = periode;
                    opt.textContent = periode;
                    selectEl.appendChild(opt);
                });
            }
        } catch (err) {
            console.error('Gagal memuat daftar periode:', err);
            selectEl.innerHTML = `<option value="">${defaultOptionText}</option>`;
        }
    }

    function formatRupiah(angka) {
        return 'Rp ' + (Number(angka) || 0).toLocaleString('id-ID');
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getQueryParam(key) {
        return new URLSearchParams(window.location.search).get(key) || '';
    }

    return {
        url: WEB_APP_URL,
        get,
        post,
        clearCache,
        fillPeriodeDropdown,
        formatRupiah,
        escapeHtml,
        getQueryParam
    };
})();


/**
 * =====================================================================
 * 2. INISIALISASI UI GLOBAL & TABEL JADWAL BERANDA
 * =====================================================================
 */
document.addEventListener("DOMContentLoaded", async function () {

    // A. Toggle Menu Burger Mobile
    const mobileMenu = document.getElementById("mobile-menu");
    const navMenu = document.querySelector("nav ul");

    if (mobileMenu && navMenu) {
        mobileMenu.addEventListener("click", function () {
            navMenu.classList.toggle("hidden");
            navMenu.classList.toggle("flex-col");
            navMenu.classList.toggle("absolute");
            navMenu.classList.toggle("top-20");
            navMenu.classList.toggle("left-0");
            navMenu.classList.toggle("w-full");
            navMenu.classList.toggle("bg-white/95");
            navMenu.classList.toggle("backdrop-blur-md");
            navMenu.classList.toggle("p-6");
            navMenu.classList.toggle("shadow-lg");
            navMenu.classList.toggle("space-y-4");
            navMenu.classList.toggle("space-x-8");

            const icon = mobileMenu.querySelector("i");
            if (icon) {
                if (navMenu.classList.contains("hidden")) {
                    icon.classList.remove("fa-xmark");
                    icon.classList.add("fa-bars");
                } else {
                    icon.classList.remove("fa-bars");
                    icon.classList.add("fa-xmark");
                }
            }
        });
    }

    // B. Render Tabel Slot Jadwal (#schedule-data-rows)
    const tableBody = document.getElementById("schedule-data-rows");
    if (tableBody) {
        try {
            const data = await MindLabAPI.get('getSlotPenuh', {}, { cacheKey: 'slot_penuh' });

            if (!Array.isArray(data) || data.length === 0 || data.error) {
                tableBody.innerHTML = `<tr><td colspan="3" class="px-8 py-10 text-center text-rose-500 font-semibold">❌ Gagal memuat jadwal. Hubungi Admin.</td></tr>`;
                return;
            }

            tableBody.innerHTML = "";

            data.forEach(row => {
                const statusText = String(row[1] || "Tersedia").trim();
                const hari = String(row[2] || "-").trim();
                const sesi = String(row[3] || "-").trim();
                const isFull = statusText.toLowerCase() === "penuh";

                // Badge Sesi (Siang / Sore / Default)
                let badgeSesi = '';
                if (sesi.toLowerCase().includes('siang')) {
                    badgeSesi = `
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200 shadow-sm">
                        <i class="fas fa-sun text-amber-500 text-sm"></i> ${sesi}
                    </span>`;
                } else if (sesi.toLowerCase().includes('sore')) {
                    badgeSesi = `
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200 shadow-sm">
                        <i class="fas fa-cloud-sun text-indigo-500 text-sm"></i> ${sesi}
                    </span>`;
                } else {
                    badgeSesi = `
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm">
                        <i class="far fa-clock text-slate-500 text-sm"></i> ${sesi}
                    </span>`;
                }

                // Badge Status (Tersedia / Penuh)
                const badgeStatus = !isFull
                    ? `<span class="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] uppercase font-extrabold border border-emerald-200 w-24"><i class="fas fa-check-circle"></i> ${statusText}</span>`
                    : `<span class="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] uppercase font-extrabold border border-rose-200 w-24"><i class="fas fa-lock"></i> ${statusText}</span>`;

                const tr = document.createElement("tr");
                tr.className = "hover:bg-slate-50 transition-colors duration-200 group";
                tr.innerHTML = `
                    <td class="px-8 py-5 font-extrabold text-slate-900 text-base group-hover:text-indigo-600 transition-colors whitespace-nowrap">${hari}</td>
                    <td class="px-8 py-5 whitespace-nowrap">${badgeSesi}</td>
                    <td class="px-8 py-5 text-center whitespace-nowrap">${badgeStatus}</td>
                `;
                tableBody.appendChild(tr);
            });
        } catch (error) {
            console.error("Error fetching sheet data:", error);
            tableBody.innerHTML = `<tr><td colspan="3" class="px-8 py-10 text-center text-rose-500 font-semibold">❌ Koneksi terputus. Coba refresh halaman.</td></tr>`;
        }
    }
});