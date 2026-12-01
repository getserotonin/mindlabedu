(function () {
    const MENU_ITEMS = [
        { label: 'Home', href: 'index.html' },
        { label: 'Modul & Worksheet', href: '#' }
    ];

    const CTA_BUTTON = {
        label: 'Daftar Sesi',
        href: 'pendaftaran.html'
    };

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // 1. Render Navbar & Menu Mobile
    function renderNavbar() {
        const target = document.getElementById('app-navbar');
        if (!target) return;

        // Kunci agar navbar tetap melayang (sticky) sepanjang scroll halaman
        target.className = 'no-print sticky top-0 z-50';

        const desktopMenuHtml = MENU_ITEMS.map(item => {
            const isActive = currentPage.toLowerCase() === item.href.toLowerCase();
            const linkClass = isActive
                ? 'text-indigo-600 font-semibold transition-colors duration-200'
                : 'text-slate-600 hover:text-indigo-600 transition-colors duration-200';
            return `<li><a href="${item.href}" class="${linkClass}">${item.label}</a></li>`;
        }).join('');

        const mobileMenuHtml = MENU_ITEMS.map(item => {
            const isActive = currentPage.toLowerCase() === item.href.toLowerCase();
            const linkClass = isActive
                ? 'block px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-600 font-semibold'
                : 'block px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-indigo-600 font-medium transition-colors';
            return `<li><a href="${item.href}" class="${linkClass}">${item.label}</a></li>`;
        }).join('');

        target.innerHTML = `
            <nav class="bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all duration-300">
                <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                    <a href="index.html" class="text-2xl font-extrabold text-slate-900 tracking-tight">Mind<span class="text-indigo-600">Lab</span></a>
                    
                    <!-- Tombol Burger Mobile -->
                    <button type="button" id="mobile-menu-btn" aria-label="Buka Menu"
                        class="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
                        <i class="fas fa-bars text-xl" id="mobile-menu-icon"></i>
                    </button>
                    
                    <!-- Menu Desktop -->
                    <ul class="hidden md:flex items-center space-x-8 font-medium text-slate-600">
                        ${desktopMenuHtml}
                        <li>
                            <a href="${CTA_BUTTON.href}" class="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-white font-semibold bg-indigo-600 hover:bg-indigo-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                                ${CTA_BUTTON.label}
                            </a>
                        </li>
                    </ul>
                </div>

                <!-- Dropdown Menu Mobile -->
                <div id="mobile-menu-panel" class="hidden md:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-5 shadow-lg">
                    <ul class="space-y-1.5 text-sm">
                        ${mobileMenuHtml}
                        <li class="pt-2">
                            <a href="${CTA_BUTTON.href}" class="w-full inline-flex items-center justify-center px-6 py-3 rounded-full text-white font-semibold bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all duration-300">
                                ${CTA_BUTTON.label}
                            </a>
                        </li>
                    </ul>
                </div>
            </nav>
        `;

        // Aktifkan interaksi tombol burger mobile
        const btn = document.getElementById('mobile-menu-btn');
        const panel = document.getElementById('mobile-menu-panel');
        const icon = document.getElementById('mobile-menu-icon');

        if (btn && panel && icon) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isHidden = panel.classList.toggle('hidden');
                icon.className = isHidden ? 'fas fa-bars text-xl' : 'fas fa-times text-xl';
            });

            document.addEventListener('click', (e) => {
                if (!target.contains(e.target) && !panel.classList.contains('hidden')) {
                    panel.classList.add('hidden');
                    icon.className = 'fas fa-bars text-xl';
                }
            });
        }
    }

    // 2. Render Footer
    function renderFooter() {
        const target = document.getElementById('app-footer');
        if (!target) return;

        target.innerHTML = `
            <footer class="no-print bg-gray-900 text-gray-400 py-12 text-center text-sm mt-20">
                <div class="max-w-6xl mx-auto px-4">
                    <div class="mb-4 leading-relaxed">
                        <strong class="text-white text-base">MindLab Private Learning Studio</strong><br>
                        Email: mindlab.edulearn@gmail.com | Konsultasi: 0878-7961-3867 (Admin)
                    </div>
                    <p>&copy; 2026. Made with ❤️ by MindLab</p>
                </div>
            </footer>
        `;
    }

    function initLayout() {
        renderNavbar();
        renderFooter();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLayout);
    } else {
        initLayout();
    }
})();