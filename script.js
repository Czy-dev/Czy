let transactions = [];

// DOM Elements
const amountInput = document.getElementById('amount');
const descriptionInput = document.getElementById('description');
const btnAddIncome = document.getElementById('btn-add-income');
const btnAddExpense = document.getElementById('btn-add-expense');
const btnClear = document.getElementById('btn-clear');
const transactionList = document.getElementById('transaction-list');
const emptyState = document.getElementById('empty-state');
const balanceEl = document.getElementById('balance');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const categoryPanel = document.getElementById('category-panel');
const categoryList = document.getElementById('category-list');

// Initialize
function init() {
    const saved = localStorage.getItem('record_sheet_transactions_vanilla');
    if (saved) {
        transactions = JSON.parse(saved);
    }
    updateUI();
}

function updateUI() {
    // Save to local storage
    localStorage.setItem('record_sheet_transactions_vanilla', JSON.stringify(transactions));

    // Calculate stats
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + t.amount, 0);

    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);

    const balance = totalIncome - totalExpense;

    // Update stats DOM
    totalIncomeEl.textContent = `₱${totalIncome.toFixed(2)}`;
    totalExpenseEl.textContent = `₱${totalExpense.toFixed(2)}`;
    balanceEl.textContent = `₱${balance.toFixed(2)}`;

    // Update balance color
    balanceEl.className = `stat-value ${balance >= 0 ? 'success' : 'danger'}`;

    // Render list
    transactionList.innerHTML = '';
    if (transactions.length === 0) {
        emptyState.style.display = 'block';
        btnClear.style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        btnClear.style.display = 'block';
        
        transactions.forEach(t => {
            const li = document.createElement('li');
            li.className = 'transaction-item';
            
            const isIncome = t.type === 'income';
            const sign = isIncome ? '+' : '-';
            const amountClass = isIncome ? 'amount-income' : 'amount-expense';
            
            li.innerHTML = `
                <div class="t-info">
                    <span class="t-title">${t.description}</span>
                    <span class="t-date">${formatDate(t.date)}</span>
                </div>
                <div class="t-amount">
                    <span class="${amountClass}">${sign}₱${t.amount.toFixed(2)}</span>
                    <button class="delete-btn" onclick="deleteTransaction('${t.id}')" title="Delete">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            `;
            transactionList.appendChild(li);
        });
    }

    // Render Categories
    const expensesByCategory = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => {
            const cat = t.description.toLowerCase();
            acc[cat] = (acc[cat] || 0) + t.amount;
            return acc;
        }, {});

    const sortedCategories = Object.entries(expensesByCategory)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    if (sortedCategories.length > 0) {
        categoryPanel.style.display = 'block';
        categoryList.innerHTML = '';
        sortedCategories.forEach(([cat, amount]) => {
            const div = document.createElement('div');
            div.className = 'category-item';
            div.innerHTML = `
                <span class="category-name">${cat}</span>
                <span class="category-amount danger">₱${amount.toFixed(2)}</span>
            `;
            categoryList.appendChild(div);
        });
    } else {
        categoryPanel.style.display = 'none';
    }
}

function addTransaction(type) {
    const amount = parseFloat(amountInput.value);
    const description = descriptionInput.value.trim();

    if (isNaN(amount) || amount <= 0 || !description) {
        return;
    }

    const newTransaction = {
        id: generateId(),
        amount: amount,
        description: description,
        type: type,
        date: new Date().toISOString()
    };

    transactions.unshift(newTransaction);
    
    amountInput.value = '';
    descriptionInput.value = '';
    
    updateUI();
}

window.deleteTransaction = function(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateUI();
}

btnClear.addEventListener('click', () => {
    if (confirm("Are you sure you want to clear all history?")) {
        transactions = [];
        updateUI();
    }
});

btnAddIncome.addEventListener('click', () => addTransaction('income'));
btnAddExpense.addEventListener('click', () => addTransaction('expense'));

descriptionInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        addTransaction('expense');
    }
});

function generateId() {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function formatDate(dateString) {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Start
init();
