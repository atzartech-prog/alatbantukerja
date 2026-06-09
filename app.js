// Global States
let currentSection = 'dashboard';
let todos = [];
let notes = [];
let activeNoteId = null;
let transactions = [];

// Pomodoro States
let pomodoroTimer = null;
let timerTimeLeft = 25 * 60; // 25 minutes
let timerDuration = 25 * 60;
let timerMode = 'work'; // work, short, long
let timerIsRunning = false;
let pomodoroSessionsCompleted = 0;

// Category Configs for Financial Tracker
const categories = {
    expense: ['Logistik Kantor', 'Konsumsi Rapat', 'Perjalanan Dinas', 'Periferal & IT', 'Pemeliharaan', 'Lainnya'],
    income: ['Anggaran APBN', 'Dana Masyarakat (PNBP)', 'Jasa Layanan', 'Lainnya']
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // 1. Navigation setup
    setupNavigation();
    
    // 2. Initial Data Loading
    loadLocalStorageData();
    
    // 3. Update Dates
    updateLiveDate();
    
    // 4. Initial Renderings
    renderTodos();
    renderNotesList();
    renderTransactions();
    toggleTxCategories(); // populate finance form select
    
    // 5. Initialize Timer UI
    updateTimerDisplay();
    
    // 6. Update Stats
    updateStatsAndDashboard();
    
    // 7. Notulensi Initial Preview
    updateNotulenPreview();
});

// Navigation logic
function setupNavigation() {
    const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all
            menuItems.forEach(i => i.classList.remove('active'));
            
            // Add to clicked
            item.classList.add('active');
            
            // Switch Section
            const targetSection = item.getAttribute('data-section');
            switchSection(targetSection);
        });
    });
}

function switchSection(sectionId) {
    currentSection = sectionId;
    
    // Hide all sections
    const sections = document.querySelectorAll('.app-section');
    sections.forEach(sec => sec.classList.remove('active-section'));
    
    // Show active section
    const activeSec = document.getElementById(sectionId);
    if (activeSec) {
        activeSec.classList.add('active-section');
    }
    
    // Update active sidebar menu highlight (in case switched programmatically)
    const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
    menuItems.forEach(item => {
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Update Header titles
    const headerTitle = document.getElementById('section-title');
    const headerDesc = document.getElementById('section-desc');
    
    switch (sectionId) {
        case 'dashboard':
            headerTitle.textContent = 'Dashboard';
            headerDesc.textContent = 'Selamat datang kembali. Berikut ringkasan hari ini.';
            break;
        case 'pomodoro':
            headerTitle.textContent = 'Pomodoro Focus';
            headerDesc.textContent = 'Fokus pada pekerjaan Anda tanpa gangguan.';
            break;
        case 'todo':
            headerTitle.textContent = 'Task Manager';
            headerDesc.textContent = 'Kelola daftar tugas dan pekerjaan kantor.';
            break;
        case 'notes':
            headerTitle.textContent = 'Catatan';
            headerDesc.textContent = 'Tulis ide, notulen cepat, atau pengingat.';
            break;
        case 'notulensi':
            headerTitle.textContent = 'Notulensi Rapat';
            headerDesc.textContent = 'Buat risalah rapat secara instan dan rapi.';
            break;
        case 'finance':
            headerTitle.textContent = 'Tracker Keuangan';
            headerDesc.textContent = 'Catat pemasukan dan pengeluaran operasional kantor.';
            break;
    }
    
    // Update stats and dashboard content on switch
    updateStatsAndDashboard();
}

// Live Date
function updateLiveDate() {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    
    const now = new Date();
    const dayName = days[now.getDay()];
    const date = now.getDate();
    const monthName = months[now.getMonth()];
    const year = now.getFullYear();
    
    document.getElementById('live-date').textContent = `${dayName}, ${date} ${monthName} ${year}`;
}

// Local Storage Handlers
function loadLocalStorageData() {
    todos = JSON.parse(localStorage.getItem('tp_todos')) || [];
    notes = JSON.parse(localStorage.getItem('tp_notes')) || [];
    transactions = JSON.parse(localStorage.getItem('tp_transactions')) || [];
    pomodoroSessionsCompleted = parseInt(localStorage.getItem('tp_pomo_sessions')) || 0;
    
    // Auto-select first note if available
    if (notes.length > 0) {
        activeNoteId = notes[0].id;
        loadNoteIntoEditor(notes[0]);
    } else {
        createNewNote(false); // create empty draft note
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// --- STATS & DASHBOARD SYNC ---
function updateStatsAndDashboard() {
    // 1. Todo Stats
    const activeTodos = todos.filter(t => !t.completed);
    document.getElementById('stat-todo-count').textContent = activeTodos.length;
    
    // 2. Pomodoro Stats
    document.getElementById('stat-pomodoro-count').textContent = pomodoroSessionsCompleted;
    
    // 3. Finance Stats
    const summary = calculateFinancials();
    document.getElementById('stat-balance-display').textContent = formatRupiah(summary.balance);
    
    // Update Dashboard Todo List
    const dbTodosContainer = document.getElementById('dashboard-todos');
    dbTodosContainer.innerHTML = '';
    
    if (activeTodos.length === 0) {
        dbTodosContainer.innerHTML = '<p style="font-size: 0.85rem; color: var(--text-muted); padding: 0.5rem 0;">Tidak ada tugas aktif. Nikmati hari Anda!</p>';
    } else {
        // Render top 3 active todos
        activeTodos.slice(0, 3).forEach(todo => {
            const item = document.createElement('div');
            item.className = 'todo-item';
            item.innerHTML = `
                <div class="todo-item-left">
                    <div class="todo-checkbox" onclick="toggleTodoStatus('${todo.id}')">
                        <i class="fas fa-check"></i>
                    </div>
                    <div class="todo-info">
                        <h4>${escapeHTML(todo.title)}</h4>
                        <div class="todo-meta">
                            <span class="badge-meta category">${escapeHTML(todo.category)}</span>
                            <span class="badge-meta date"><i class="far fa-clock"></i> ${formatDateString(todo.dueDate)}</span>
                        </div>
                    </div>
                </div>
            `;
            dbTodosContainer.appendChild(item);
        });
    }
}

// --- POMODORO TIMER LOGIC ---
function setTimerMode(mode) {
    stopTimer();
    timerMode = mode;
    
    const modeButtons = document.querySelectorAll('.timer-modes .btn-mode');
    modeButtons.forEach(btn => btn.classList.remove('active'));
    
    if (mode === 'work') {
        timerDuration = 25 * 60;
        document.getElementById('timer-label').textContent = 'Fokus';
        modeButtons[0].classList.add('active');
    } else if (mode === 'short') {
        timerDuration = 5 * 60;
        document.getElementById('timer-label').textContent = 'Istirahat Pendek';
        modeButtons[1].classList.add('active');
    } else if (mode === 'long') {
        timerDuration = 15 * 60;
        document.getElementById('timer-label').textContent = 'Istirahat Panjang';
        modeButtons[2].classList.add('active');
    }
    
    timerTimeLeft = timerDuration;
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const minutes = Math.floor(timerTimeLeft / 60);
    const seconds = timerTimeLeft % 60;
    const displayStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    document.getElementById('time-display').textContent = displayStr;
    document.title = `(${displayStr}) TendikPress Productivity Hub`;
    
    // Update SVG progress bar
    const progress = 283 - (283 * (timerTimeLeft / timerDuration));
    document.getElementById('progress-bar').style.strokeDashoffset = progress;
}

function toggleTimer() {
    if (timerIsRunning) {
        stopTimer();
    } else {
        startTimer();
    }
}

function startTimer() {
    initAudio(); // Initialize audio context on user interaction
    timerIsRunning = true;
    document.getElementById('play-icon').className = 'fas fa-pause';
    document.getElementById('quick-pomo-status').textContent = timerMode === 'work' ? 'Fokus bekerja...' : 'Istirahat...';
    
    // Play selected background noise
    const noiseSelect = document.getElementById('ambient-sound');
    playAmbientSound(noiseSelect.value);

    pomodoroTimer = setInterval(() => {
        timerTimeLeft--;
        updateTimerDisplay();
        
        if (timerTimeLeft <= 0) {
            timerFinished();
        }
    }, 1000);
}

function stopTimer() {
    timerIsRunning = false;
    clearInterval(pomodoroTimer);
    document.getElementById('play-icon').className = 'fas fa-play';
    stopAmbientSound();
}

function resetTimer() {
    stopTimer();
    timerTimeLeft = timerDuration;
    updateTimerDisplay();
}

function skipTimer() {
    stopTimer();
    timerFinished();
}

function timerFinished() {
    stopTimer();
    
    // Play sound notification
    playBeepSound();

    if (timerMode === 'work') {
        pomodoroSessionsCompleted++;
        localStorage.setItem('tp_pomo_sessions', pomodoroSessionsCompleted);
        alert('Kerja bagus! Waktunya mengambil istirahat.');
        setTimerMode('short');
    } else {
        alert('Istirahat selesai! Waktunya kembali fokus.');
        setTimerMode('work');
    }
    
    updateStatsAndDashboard();
}

function playBeepSound() {
    try {
        initAudio();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
        console.error("Gagal mengeluarkan bunyi beep:", e);
    }
}

function changeAmbientSound() {
    if (timerIsRunning) {
        const noiseSelect = document.getElementById('ambient-sound');
        playAmbientSound(noiseSelect.value);
    }
}


// --- TO-DO LIST LOGIC ---
let activeTodoFilter = 'all';

function addTodo(e) {
    e.preventDefault();
    
    const titleInput = document.getElementById('todo-title');
    const categorySelect = document.getElementById('todo-category');
    const prioritySelect = document.getElementById('todo-priority');
    const dateInput = document.getElementById('todo-date');
    
    const newTodo = {
        id: Date.now().toString(),
        title: titleInput.value.trim(),
        category: categorySelect.value,
        priority: prioritySelect.value,
        dueDate: dateInput.value,
        completed: false
    };
    
    todos.push(newTodo);
    saveData('tp_todos', todos);
    
    // Reset Form
    titleInput.value = '';
    
    // Render and sync
    renderTodos();
    updateStatsAndDashboard();
}

function toggleTodoStatus(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveData('tp_todos', todos);
    
    renderTodos();
    updateStatsAndDashboard();
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveData('tp_todos', todos);
    
    renderTodos();
    updateStatsAndDashboard();
}

function filterTodos(filter) {
    activeTodoFilter = filter;
    
    // Highlight button
    const tabs = document.querySelectorAll('.filter-tabs .btn-tab');
    tabs.forEach(btn => btn.classList.remove('active'));
    
    // Set active button
    if (filter === 'all') tabs[0].classList.add('active');
    else if (filter === 'active') tabs[1].classList.add('active');
    else if (filter === 'completed') tabs[2].classList.add('active');
    
    renderTodos();
}

function renderTodos() {
    const listContainer = document.getElementById('todo-list');
    listContainer.innerHTML = '';
    
    let filtered = todos;
    if (activeTodoFilter === 'active') {
        filtered = todos.filter(t => !t.completed);
    } else if (activeTodoFilter === 'completed') {
        filtered = todos.filter(t => t.completed);
    }
    
    // Update statistics text
    const completedCount = todos.filter(t => t.completed).length;
    document.getElementById('todo-progress-text').textContent = `${completedCount} dari ${todos.length} tugas selesai`;
    
    if (filtered.length === 0) {
        listContainer.innerHTML = '<p style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 2rem 0;">Tidak ada tugas ditemukan.</p>';
        return;
    }
    
    // Sort todos (completed goes to bottom, then priority, then date)
    filtered.sort((a, b) => {
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        // high priority first
        const pMap = { 'Tinggi': 3, 'Sedang': 2, 'Rendah': 1 };
        if (a.priority !== b.priority) {
            return pMap[b.priority] - pMap[a.priority];
        }
        return new Date(a.dueDate) - new Date(b.dueDate);
    });
    
    filtered.forEach(todo => {
        const item = document.createElement('div');
        item.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        const priorityClass = todo.priority === 'Tinggi' ? 'priority-high' : (todo.priority === 'Sedang' ? 'priority-medium' : 'priority-low');
        
        item.innerHTML = `
            <div class="todo-item-left">
                <div class="todo-checkbox" onclick="toggleTodoStatus('${todo.id}')">
                    <i class="fas fa-check"></i>
                </div>
                <div class="todo-info">
                    <h4>${escapeHTML(todo.title)}</h4>
                    <div class="todo-meta">
                        <span class="badge-meta category">${escapeHTML(todo.category)}</span>
                        <span class="badge-meta ${priorityClass}">${todo.priority}</span>
                        <span class="badge-meta date"><i class="far fa-clock"></i> ${formatDateString(todo.dueDate)}</span>
                    </div>
                </div>
            </div>
            <button class="btn-delete" onclick="deleteTodo('${todo.id}')">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;
        listContainer.appendChild(item);
    });
}


// --- NOTES LOGIC ---
let saveTimeout = null;

function createNewNote(focus = true) {
    const newNote = {
        id: Date.now().toString(),
        title: 'Draft Catatan Baru',
        body: '',
        updatedAt: new Date().toISOString()
    };
    
    notes.unshift(newNote);
    saveData('tp_notes', notes);
    activeNoteId = newNote.id;
    
    renderNotesList();
    loadNoteIntoEditor(newNote);
    
    if (focus) {
        document.getElementById('note-title-input').focus();
    }
}

function loadNoteIntoEditor(note) {
    document.getElementById('note-title-input').value = note.title;
    document.getElementById('note-body-input').value = note.body;
    document.getElementById('save-status').textContent = 'Semua perubahan disimpan';
}

function renderNotesList(filterQuery = '') {
    const listContainer = document.getElementById('notes-list-container');
    listContainer.innerHTML = '';
    
    let filtered = notes;
    if (filterQuery) {
        const query = filterQuery.toLowerCase();
        filtered = notes.filter(note => 
            note.title.toLowerCase().includes(query) || 
            note.body.toLowerCase().includes(query)
        );
    }
    
    if (filtered.length === 0) {
        listContainer.innerHTML = '<p style="text-align: center; color: var(--text-dim); font-size: 0.75rem; padding: 1rem 0;">Catatan tidak ditemukan</p>';
        return;
    }
    
    filtered.forEach(note => {
        const item = document.createElement('div');
        item.className = `note-card-item ${note.id === activeNoteId ? 'active' : ''}`;
        item.onclick = () => selectNote(note.id);
        
        const dateStr = new Date(note.updatedAt).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
        
        const snippet = note.body ? note.body.substring(0, 50) + (note.body.length > 50 ? '...' : '') : 'Tidak ada konten...';
        
        item.innerHTML = `
            <h4>${escapeHTML(note.title)}</h4>
            <p>${escapeHTML(snippet)}</p>
            <span>${dateStr}</span>
        `;
        listContainer.appendChild(item);
    });
}

function selectNote(noteId) {
    activeNoteId = noteId;
    const note = notes.find(n => n.id === noteId);
    if (note) {
        loadNoteIntoEditor(note);
        renderNotesList();
    }
}

function saveCurrentNote() {
    if (!activeNoteId) return;
    
    const titleVal = document.getElementById('note-title-input').value.trim() || 'Draft Catatan Baru';
    const bodyVal = document.getElementById('note-body-input').value;
    const saveStatusSpan = document.getElementById('save-status');
    
    saveStatusSpan.innerHTML = '<i class="fas fa-sync fa-spin"></i> Menyimpan...';
    
    // Debounce save
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
        notes = notes.map(note => {
            if (note.id === activeNoteId) {
                return {
                    ...note,
                    title: titleVal,
                    body: bodyVal,
                    updatedAt: new Date().toISOString()
                };
            }
            return note;
        });
        
        // Put active note on top of list
        const activeIdx = notes.findIndex(n => n.id === activeNoteId);
        if (activeIdx > 0) {
            const activeNote = notes.splice(activeIdx, 1)[0];
            notes.unshift(activeNote);
        }
        
        saveData('tp_notes', notes);
        renderNotesList();
        
        saveStatusSpan.textContent = 'Perubahan disimpan';
    }, 800);
}

function deleteCurrentNote() {
    if (!activeNoteId) return;
    
    if (confirm('Apakah Anda yakin ingin menghapus catatan ini?')) {
        notes = notes.filter(n => n.id !== activeNoteId);
        saveData('tp_notes', notes);
        
        if (notes.length > 0) {
            activeNoteId = notes[0].id;
            loadNoteIntoEditor(notes[0]);
        } else {
            createNewNote(false);
        }
        renderNotesList();
    }
}

function searchNotes() {
    const searchVal = document.getElementById('note-search').value;
    renderNotesList(searchVal);
}


// --- NOTULENSI RAPAT LOGIC ---
function updateNotulenPreview() {
    const title = document.getElementById('notulen-title').value.trim() || '[Judul Rapat]';
    const date = document.getElementById('notulen-date').value;
    const time = document.getElementById('notulen-time').value.trim() || '[Waktu Rapat]';
    const leader = document.getElementById('notulen-leader').value.trim() || '[Pimpinan Rapat]';
    const attendees = document.getElementById('notulen-attendees').value.trim() || '[Daftar Hadir]';
    const discussion = document.getElementById('notulen-discussion').value.trim() || '1. [Pokok Bahasan 1]\n2. [Pokok Bahasan 2]';
    const decisions = document.getElementById('notulen-decisions').value.trim() || '1. [Keputusan/Tindak Lanjut 1]\n2. [Keputusan/Tindak Lanjut 2]';
    
    const dateFormatted = date ? new Date(date).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }) : '[Hari, Tanggal Rapat]';

    const output = `===========================================================
                      RISALAH RAPAT (NOTULENSI)
===========================================================

Agenda Rapat      : ${title}
Hari, Tanggal     : ${dateFormatted}
Waktu             : ${time}
Pimpinan Rapat    : ${leader}

Daftar Hadir      :
${attendees.split(',').map(a => `  - ${a.trim()}`).join('\n')}

-----------------------------------------------------------
I. POKOK PEMBAHASAN / DISKUSI
-----------------------------------------------------------
${discussion}

-----------------------------------------------------------
II. KEPUTUSAN & TINDAK LANJUT (ACTION PLAN)
-----------------------------------------------------------
${decisions}

-----------------------------------------------------------
Dicatat Oleh: Notulis Rapat
Dibuat Melalui: TendikPress Productivity Hub
Tanggal Pembuatan: ${new Date().toLocaleDateString('id-ID')}
===========================================================`;

    document.getElementById('notulen-preview').textContent = output;
}

function copyNotulen() {
    const text = document.getElementById('notulen-preview').textContent;
    navigator.clipboard.writeText(text)
        .then(() => alert('Notulensi berhasil disalin ke clipboard!'))
        .catch(() => alert('Gagal menyalin. Silakan salin manual dari kotak pratinjau.'));
}

function downloadNotulen() {
    const text = document.getElementById('notulen-preview').textContent;
    const agendaTitle = document.getElementById('notulen-title').value.trim() || 'notulensi-rapat';
    const filename = `${agendaTitle.toLowerCase().replace(/[^a-z0-9]/g, '-')}.txt`;
    
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}


// --- TRACKER KEUANGAN LOGIC ---
function toggleTxCategories() {
    const type = document.getElementById('tx-type').value;
    const categorySelect = document.getElementById('tx-category');
    categorySelect.innerHTML = '';
    
    categories[type].forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        categorySelect.appendChild(opt);
    });
}

function addTransaction(e) {
    e.preventDefault();
    
    const titleInput = document.getElementById('tx-title');
    const typeSelect = document.getElementById('tx-type');
    const categorySelect = document.getElementById('tx-category');
    const amountInput = document.getElementById('tx-amount');
    
    const newTx = {
        id: Date.now().toString(),
        title: titleInput.value.trim(),
        type: typeSelect.value,
        category: categorySelect.value,
        amount: parseFloat(amountInput.value),
        date: new Date().toISOString()
    };
    
    transactions.unshift(newTx);
    saveData('tp_transactions', transactions);
    
    // Reset inputs
    titleInput.value = '';
    amountInput.value = '';
    
    renderTransactions();
    updateStatsAndDashboard();
}

function deleteTransaction(id) {
    transactions = transactions.filter(tx => tx.id !== id);
    saveData('tp_transactions', transactions);
    
    renderTransactions();
    updateStatsAndDashboard();
}

function calculateFinancials() {
    let income = 0;
    let expense = 0;
    
    transactions.forEach(tx => {
        if (tx.type === 'income') {
            income += tx.amount;
        } else {
            expense += tx.amount;
        }
    });
    
    return {
        income,
        expense,
        balance: income - expense
    };
}

function renderTransactions() {
    const container = document.getElementById('transaction-items');
    container.innerHTML = '';
    
    const summary = calculateFinancials();
    
    // Update summary cards
    document.getElementById('finance-balance').textContent = formatRupiah(summary.balance);
    document.getElementById('finance-income').textContent = formatRupiah(summary.income);
    document.getElementById('finance-expense').textContent = formatRupiah(summary.expense);
    
    // Balance color indicator
    const balanceCardP = document.getElementById('finance-balance');
    if (summary.balance < 0) {
        balanceCardP.style.color = 'var(--color-accent)';
    } else {
        balanceCardP.style.color = 'var(--color-secondary)';
    }
    
    if (transactions.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-dim); font-size: 0.8rem; padding: 2rem 0;">Belum ada riwayat transaksi.</p>';
        return;
    }
    
    transactions.forEach(tx => {
        const item = document.createElement('div');
        item.className = 'transaction-item';
        
        const isIncome = tx.type === 'income';
        const iconClass = isIncome ? 'fas fa-arrow-down income-icon' : 'fas fa-arrow-up expense-icon';
        const amtClass = isIncome ? 'income' : 'expense';
        const sign = isIncome ? '+' : '-';
        
        const dateStr = new Date(tx.date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        item.innerHTML = `
            <div class="transaction-details">
                <i class="${iconClass}"></i>
                <div class="transaction-info">
                    <h4>${escapeHTML(tx.title)}</h4>
                    <p>${escapeHTML(tx.category)} • ${dateStr}</p>
                </div>
            </div>
            <div class="transaction-amount ${amtClass}">
                ${sign} ${formatRupiah(tx.amount)}
                <button class="btn-delete" style="margin-left: 0.5rem;" onclick="deleteTransaction('${tx.id}')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}


// --- UTILITY FUNCTIONS ---
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

function formatRupiah(number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(number);
}

function formatDateString(dateStr) {
    if (!dateStr) return '';
    const now = new Date(dateStr);
    return now.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short'
    });
}
