const invoiceId = MindLabAPI.getQueryParam('id').trim();

async function fetchInvoiceData(targetId = invoiceId) {
    const cleanId = String(targetId || '').trim();
    if (!cleanId) return;

    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = cleanId;

    try {
        const result = await MindLabAPI.get('getInvoiceDetail', { id: cleanId });

        if (result.status === 'success') {
            const data = result.data;

            // Fallback aman agar tidak tampil 'undefined'
            document.getElementById('inv-number').innerText = data.idInvoice || '-';
            document.getElementById('inv-date').innerText = data.tanggalTerbit || '-';
            document.getElementById('inv-period').innerText = data.periode || '-';
            document.getElementById('table-period').innerText = data.periode || '-';
            document.getElementById('student-name').innerText = data.namaSiswa || '-';

            const classTypeEl = document.getElementById('class-type');
            if (classTypeEl) classTypeEl.innerText = data.kelas || 'Privat / Group';

            document.getElementById('total-sessions').innerText = data.jumlahPertemuan || '0';

            // Keamanan konversi teks status
            const statusText = String(data.statusBayar || 'Menunggu');
            const statusElement = document.getElementById('inv-status');

            statusElement.innerText = statusText;
            statusElement.className = 'status-badge';

            if (statusText.toLowerCase().includes('lunas')) {
                statusElement.classList.add('lunas');
            } else {
                statusElement.classList.add('menunggu');
            }

            document.getElementById('fee-per-session').innerText = data.biayaPerSesi || 'Rp 0';
            document.getElementById('subtotal-amount').innerText = data.totalBiaya || 'Rp 0';
            document.getElementById('grand-total').innerText = data.totalBiaya || 'Rp 0';

            const paymentContainer = document.getElementById('payment-methods-container');
            if (paymentContainer) {
                paymentContainer.style.display = statusText.toLowerCase().includes('lunas') ? 'none' : 'block';
            }
        } else {
            alert(result.message || 'Data invoice tidak ditemukan di database.');
        }
    } catch (error) {
        console.error('Gagal mengambil data:', error);
        alert(error.message || 'Terjadi kesalahan koneksi ke server.');
    }
}

function searchInvoice() {
    const inputVal = document.getElementById('searchInput').value.trim();
    if (!inputVal) {
        alert('Mohon ketik nomor invoice terlebih dahulu!');
        return;
    }

    const nextUrl = `inv.html?id=${encodeURIComponent(inputVal)}`;
    window.history.replaceState({}, '', nextUrl);
    fetchInvoiceData(inputVal);
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') searchInvoice();
        });
    }
    fetchInvoiceData();
});