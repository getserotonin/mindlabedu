(function () {
    function renderFooter() {
        const target = document.getElementById('app-footer');
        if (!target) return;

        target.innerHTML = `
            <!-- FOOTER UTAMA -->
            <footer class="no-print bg-gray-900 text-gray-400 py-12 text-center text-sm mt-20">
                <div class="max-w-6xl mx-auto px-4">
                    <div class="mb-4">
                        <strong class="text-white text-base">MindLab Private Learning Studio</strong><br>
                        Email: mindlab.edulearn@gmail.com | Konsultasi: 0878-7961-3867 (Admin)
                    </div>
                    <p>&copy; 2026. Made with ❤️ by Mindlab</p>
                </div>
            </footer>
        `;
    }

    if (document.getElementById('app-footer')) {
        renderFooter();
    } else {
        document.addEventListener('DOMContentLoaded', renderFooter);
    }
})();