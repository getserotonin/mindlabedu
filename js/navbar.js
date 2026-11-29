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

    function renderNavbar() {
        const target = document.getElementById('app-navbar');
        if (!target) return;

        const menuHtml = MENU_ITEMS.map(item => {
            const isActive = currentPage.toLowerCase() === item.href.toLowerCase();
            const linkClass = isActive
                ? 'text-indigo-600 font-semibold transition'
                : 'hover:text-indigo-600 transition';
            return `<li><a href="${item.href}" class="${linkClass}">${item.label}</a></li>`;
        }).join('');

        target.innerHTML = `
            <!-- NAVBAR (GLASSMORPHISM) -->
            <nav class="no-print sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
                <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                    <a href="index.html" class="text-2xl font-extrabold text-gray-900 tracking-tight">Mind<span class="text-indigo-600">Lab</span></a>
                    
                    <!-- Tombol Burger untuk Mobile -->
                    <div class="md:hidden text-2xl text-gray-700 cursor-pointer" id="mobile-menu">
                        <i class="fas fa-bars"></i>
                    </div>
                    
                    <ul class="hidden md:flex items-center space-x-8 font-medium text-gray-600">
                        ${menuHtml}
                        <li><a href="${CTA_BUTTON.href}" class="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-white font-semibold bg-indigo-600 hover:bg-indigo-700 shadow-sm hover:shadow-md transition-all duration-300">${CTA_BUTTON.label}</a></li>
                    </ul>
                </div>
            </nav>
        `;
    }

    if (document.getElementById('app-navbar')) {
        renderNavbar();
    } else {
        document.addEventListener('DOMContentLoaded', renderNavbar);
    }
})();