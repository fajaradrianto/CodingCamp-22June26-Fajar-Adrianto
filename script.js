document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'expense_tracker_data';
  let transactions = [];
  let theme = 'light';
  let pieChart = null;

  function loadData() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      transactions = parsed.transactions || [];
      theme = parsed.theme || 'light';
    }
    document.documentElement.setAttribute('data-theme', theme);
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions, theme }));
  }

  function formatRupiah(number) {
    return 'Rp ' + number.toLocaleString('id-ID');
  }

  function renderSummary() {
    const totalSpent = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    const balance = -totalSpent;
    document.getElementById('totalBalance').textContent = formatRupiah(balance);

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const monthlySpent = transactions
      .filter(tx => {
        const d = new Date(tx.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
      
    document.getElementById('monthlySpent').textContent = formatRupiah(monthlySpent);
  }

  function renderList() {
    const list = document.getElementById('txList');
    const emptyState = document.getElementById('emptyState');
    const sortSelect = document.getElementById('sortSelect');
    
    list.innerHTML = '';
    
    let sortedTx = [...transactions];
    
    switch(sortSelect.value) {
      case 'oldest':
        sortedTx.sort((a, b) => a.date - b.date);
        break;
      case 'highest':
        sortedTx.sort((a, b) => b.amount - a.amount);
        break;
      case 'lowest':
        sortedTx.sort((a, b) => a.amount - b.amount);
        break;
      default:
        sortedTx.sort((a, b) => b.date - a.date);
    }
    
    if (sortedTx.length === 0) {
      emptyState.style.display = 'block';
      return;
    }
    
    emptyState.style.display = 'none';
    
    sortedTx.forEach(tx => {
      const item = document.createElement('div');
      item.className = 'tx-item';
      item.innerHTML = `
        <div class="tx-info">
          <span class="tx-name">${tx.name}</span>
          <span class="tx-meta">${tx.category} • ${new Date(tx.date).toLocaleDateString('id-ID')}</span>
        </div>
        <div class="tx-right">
          <span class="tx-amount">-${formatRupiah(tx.amount)}</span>
          <button class="btn-delete" data-id="${tx.id}">Hapus</button>
        </div>
      `;
      list.appendChild(item);
    });
    
    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        deleteTransaction(id);
      });
    });
  }

  // Render Grafik Pie
  function renderChart() {
    const ctx = document.getElementById('pieChart').getContext('2d');
    const categories = ['Food', 'Transport', 'Fun'];
    
    const totals = categories.map(cat => 
      transactions
        .filter(tx => tx.category === cat)
        .reduce((sum, tx) => sum + tx.amount, 0)
    );
    
    if (pieChart) {
      pieChart.data.datasets[0].data = totals;
      pieChart.update();
    } else {
      pieChart = new Chart(ctx, {
        type: 'pie',
        data: {
          labels: categories,
          datasets: [{
            data: totals,
            backgroundColor: ['#ff6384', '#36a2eb', '#ffce56']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      });
    }
  }

  // Validasi & Submit Form
  function handleSubmit(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('itemName');
    const amountInput = document.getElementById('amount');
    const categoryInput = document.getElementById('category');
    
    // Reset pesan error
    document.getElementById('nameError').textContent = '';
    document.getElementById('amountError').textContent = '';
    document.getElementById('categoryError').textContent = '';
    
    let isValid = true;
    
    if (!nameInput.value.trim()) {
      document.getElementById('nameError').textContent = 'Nama tidak boleh kosong';
      isValid = false;
    }
    if (!amountInput.value || amountInput.value <= 0) {
      document.getElementById('amountError').textContent = 'Nominal harus lebih dari 0';
      isValid = false;
    }
    if (!categoryInput.value) {
      document.getElementById('categoryError').textContent = 'Pilih kategori';
      isValid = false;
    }
    
    if (!isValid) return;
    
    // Simpan transaksi baru
    const newTx = {
      id: Date.now().toString(),
      name: nameInput.value.trim(),
      amount: parseInt(amountInput.value),
      category: categoryInput.value,
      date: Date.now()
    };
    
    transactions.push(newTx);
    saveData();
    renderAll();
    
    document.getElementById('txForm').reset();
  }

  // Hapus Transaksi
  function deleteTransaction(id) {
    transactions = transactions.filter(tx => tx.id !== id);
    saveData();
    renderAll();
  }

  // Fitur Dark/Light Mode
  document.getElementById('themeToggle').addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    saveData();
  });

  // Event Listener utama
  document.getElementById('txForm').addEventListener('submit', handleSubmit);
  document.getElementById('sortSelect').addEventListener('change', renderList);

  function renderAll() {
    renderSummary();
    renderList();
    renderChart();
  }

  // Inisialisasi Aplikasi
  loadData();
  renderAll();
});