/* ==========================================================================
   FinanceFlow - Core Business Logic & DOM Manipulation
   ========================================================================== */

// 1. Estado Global da Aplicação
let transactions = [];
let currentFilter = 'all'; // 'all' | 'income' | 'expense'

// Dados iniciais de exemplo (caso o usuário não tenha nada salvo no navegador)
const initialTransactions = [
  {
    id: '1',
    description: 'Salário Mensal',
    amount: 4500.00,
    type: 'income',
    category: 'Salário',
    date: getTodayDateString(0)
  },
  {
    id: '2',
    description: 'Supermercado Compre Bem',
    amount: 320.50,
    type: 'expense',
    category: 'Alimentação',
    date: getTodayDateString(-1)
  },
  {
    id: '3',
    description: 'Combustível Posto Ipiranga',
    amount: 120.00,
    type: 'expense',
    category: 'Transporte',
    date: getTodayDateString(-2)
  }
];

// 2. Elementos do DOM
const form = document.getElementById('transaction-form');
const inputDescription = document.getElementById('description');
const inputAmount = document.getElementById('amount');
const inputType = document.getElementById('type');
const inputCategory = document.getElementById('category');
const inputDate = document.getElementById('date');

const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const totalBalanceEl = document.getElementById('total-balance');
const balanceCardBox = document.getElementById('card-balance-box');

const transactionsList = document.getElementById('transactions-list');
const emptyState = document.getElementById('empty-state');
const filterBtns = document.querySelectorAll('.filter-btn');
const toastContainer = document.getElementById('toast-container');

// 3. Inicialização do App
document.addEventListener('DOMContentLoaded', () => {
  // Configura a data padrão para o input como "hoje"
  inputDate.value = getTodayDateString(0);
  
  // Carrega transações salvas ou carrega os exemplos iniciais
  const savedTransactions = localStorage.getItem('financeflow_transactions');
  if (savedTransactions) {
    transactions = JSON.parse(savedTransactions);
  } else {
    transactions = [...initialTransactions];
    saveToLocalStorage();
  }

  // Registra os ouvintes de eventos (Listeners)
  setupEventListeners();

  // Atualiza a tela
  updateUI();
});

// 4. Configuração de Eventos
function setupEventListeners() {
  // Submissão do Formulário
  form.addEventListener('submit', handleAddTransaction);

  // Botões de Filtro
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Remove classe ativa de todos
      filterBtns.forEach(b => b.classList.remove('active'));
      // Adiciona classe ativa no clicado
      btn.classList.add('active');
      
      currentFilter = btn.dataset.filter;
      renderList();
    });
  });
}

// 5. Funções Controladoras (Handlers)
function handleAddTransaction(e) {
  e.preventDefault();

  const description = inputDescription.value.trim();
  const amount = parseFloat(inputAmount.value);
  const type = inputType.value;
  const category = inputCategory.value;
  const date = inputDate.value;

  // Validações básicas adicionais
  if (!description || isNaN(amount) || amount <= 0 || !date) {
    showToast('Por favor, preencha todos os campos corretamente!', 'error');
    return;
  }

  // Cria nova transação
  const newTransaction = {
    id: Date.now().toString(),
    description,
    amount,
    type,
    category,
    date
  };

  // Atualiza estado e salva
  transactions.unshift(newTransaction); // Adiciona no início da lista
  saveToLocalStorage();
  
  // Atualiza a interface
  updateUI();

  // Reseta formulário e redefine a data padrão
  form.reset();
  inputDate.value = getTodayDateString(0);
  inputType.value = 'income';
  inputCategory.value = 'Salário';

  showToast('Transação adicionada com sucesso!', 'success');
}

function handleDeleteTransaction(id) {
  // Filtra as transações removendo a correspondente ao id
  transactions = transactions.filter(t => t.id !== id);
  saveToLocalStorage();
  
  // Atualiza interface
  updateUI();
  
  showToast('Transação excluída!', 'info');
}

// 6. Atualização da Interface (UI)
function updateUI() {
  updateSummary();
  renderList();
}

function updateSummary() {
  let incomeTotal = 0;
  let expenseTotal = 0;

  transactions.forEach(t => {
    if (t.type === 'income') {
      incomeTotal += t.amount;
    } else if (t.type === 'expense') {
      expenseTotal += t.amount;
    }
  });

  const balanceTotal = incomeTotal - expenseTotal;

  // Atualiza os valores na tela
  totalIncomeEl.innerText = formatCurrency(incomeTotal);
  totalExpenseEl.innerText = formatCurrency(expenseTotal);
  totalBalanceEl.innerText = formatCurrency(balanceTotal);

  // Efeito estético dinâmico no card do Saldo
  // Se o saldo for negativo, deixa o texto vermelho e adiciona uma borda sutil de aviso
  if (balanceTotal < 0) {
    totalBalanceEl.style.color = 'var(--color-expense)';
  } else {
    totalBalanceEl.style.color = 'var(--text-primary)';
  }
}

function renderList() {
  // Limpa a tabela
  transactionsList.innerHTML = '';

  // Filtra a lista com base na tab selecionada
  const filtered = transactions.filter(t => {
    if (currentFilter === 'all') return true;
    return t.type === currentFilter;
  });

  // Controla o estado vazio
  if (filtered.length === 0) {
    emptyState.style.display = 'flex';
  } else {
    emptyState.style.display = 'none';

    // Cria as linhas da tabela dinamicamente
    filtered.forEach(t => {
      const tr = document.createElement('tr');
      tr.className = 'row-fade-in';

      // Define se o valor será positivo (+) ou negativo (-)
      const signal = t.type === 'income' ? '+' : '-';
      const amountClass = t.type === 'income' ? 'amount-income' : 'amount-expense';

      tr.innerHTML = `
        <td>${escapeHTML(t.description)}</td>
        <td><span class="badge-category">${escapeHTML(t.category)}</span></td>
        <td>${formatDate(t.date)}</td>
        <td class="text-right td-amount ${amountClass}">${signal} ${formatCurrency(t.amount)}</td>
        <td class="text-center">
          <button class="btn-delete" title="Excluir transação" onclick="handleDeleteTransaction('${t.id}')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </td>
      `;

      transactionsList.appendChild(tr);
    });
  }
}

// 7. Funções Utilitárias (Helpers)
function saveToLocalStorage() {
  localStorage.setItem('financeflow_transactions', JSON.stringify(transactions));
}

function formatCurrency(value) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function formatDate(dateString) {
  // Ajusta a data para evitar o problema de fuso horário local ao converter strings YYYY-MM-DD
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    return `${day}/${month}/${year}`;
  }
  return dateString;
}

function getTodayDateString(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
}

// Função para prevenir ataques de Scripting (XSS) ao inserir dados inseridos pelo usuário no HTML
function escapeHTML(str) {
  return str.replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}

// 8. Sistema de Toast Notifications (Notificações)
function showToast(message, type = 'info') {
  // Cria elemento do toast
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close">&times;</button>
  `;

  // Ouvinte para fechar o toast ao clicar no X
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => {
      toast.remove();
    }, 200);
  });

  // Adiciona ao container
  toastContainer.appendChild(toast);

  // Auto-remove depois de 3.5 segundos
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => {
        toast.remove();
      }, 200);
    }
  }, 3500);
}
