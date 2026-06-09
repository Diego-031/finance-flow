/* ==========================================================================
   FinanceFlow - Core Business Logic & DOM Manipulation
   ========================================================================== */

// 1. Estado Global da Aplicação
let transactions = [];
let currentFilter = 'all'; // 'all' | 'income' | 'expense'
let searchQuery = '';
let selectedCategoryFilter = 'all';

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
  },
  {
    id: '4',
    description: 'Cinema e Jantar Shopping',
    amount: 180.00,
    type: 'expense',
    category: 'Lazer',
    date: getTodayDateString(-3)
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

// Elementos da Barra de Orçamento
const budgetContainer = document.getElementById('budget-container');
const budgetPercentageEl = document.getElementById('budget-percentage');
const budgetProgressFill = document.getElementById('budget-progress-fill');
const budgetMessageText = document.getElementById('budget-message-text');

// Filtros
const searchInput = document.getElementById('search-input');
const filterCategorySelect = document.getElementById('filter-category');
const filterBtns = document.querySelectorAll('.filter-btn');

// Outros
const transactionsList = document.getElementById('transactions-list');
const emptyState = document.getElementById('empty-state');
const toastContainer = document.getElementById('toast-container');
const themeToggleBtn = document.getElementById('theme-toggle');

// 3. Inicialização do App
document.addEventListener('DOMContentLoaded', () => {
  // Configura a data padrão para o input como "hoje"
  inputDate.value = getTodayDateString(0);
  
  // Inicializa o tema do navegador (Salvo no localStorage)
  initTheme();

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

// 4. Configuração de Temas (Claro / Escuro)
function initTheme() {
  const savedTheme = localStorage.getItem('financeflow_theme');
  
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  } else {
    document.body.classList.remove('light-theme');
  }
}

function toggleTheme() {
  const body = document.body;
  body.classList.toggle('light-theme');
  
  if (body.classList.contains('light-theme')) {
    localStorage.setItem('financeflow_theme', 'light');
    showToast('Modo Claro ativado!', 'info');
  } else {
    localStorage.setItem('financeflow_theme', 'dark');
    showToast('Modo Escuro ativado!', 'info');
  }
}

// 5. Configuração de Eventos
function setupEventListeners() {
  // Submissão do Formulário
  form.addEventListener('submit', handleAddTransaction);

  // Alternador de Tema
  themeToggleBtn.addEventListener('click', toggleTheme);

  // Ouvintes de Busca e Filtros
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderList();
  });

  filterCategorySelect.addEventListener('change', (e) => {
    selectedCategoryFilter = e.target.value;
    renderList();
  });

  // Botões de Filtro Rápido (Tabs)
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove classe ativa de todos
      filterBtns.forEach(b => b.classList.remove('active'));
      // Adiciona classe ativa no clicado
      btn.classList.add('active');
      
      currentFilter = btn.dataset.filter;
      renderList();
    });
  });
}

// 6. Funções Controladoras (Handlers)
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
  transactions.unshift(newTransaction);
  saveToLocalStorage();
  
  // Atualiza a interface
  updateUI();

  // Reseta formulário e redefine a data padrão
  form.reset();
  inputDate.value = getTodayDateString(0);
  inputType.value = 'income';
  inputCategory.value = 'Salário';

  showToast('Transação adicionada!', 'success');
}

// Tornamos global para que o clique inline no HTML (onclick) consiga acessar
window.handleDeleteTransaction = function(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveToLocalStorage();
  
  updateUI();
  showToast('Transação excluída!', 'info');
};

// 7. Atualização da Interface (UI)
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
  if (balanceTotal < 0) {
    totalBalanceEl.style.color = 'var(--color-expense)';
  } else {
    totalBalanceEl.style.color = ''; // Mantém cor padrão do tema
  }

  // Lógica da Barra de Orçamento (Gastos vs Receitas)
  updateBudgetProgressBar(incomeTotal, expenseTotal);
}

function updateBudgetProgressBar(income, expenses) {
  if (income <= 0) {
    // Esconde o container se não houver receitas (não há orçamento)
    budgetContainer.style.display = 'none';
    return;
  }

  budgetContainer.style.display = 'flex';
  
  // Calcula porcentagem gasta (limita em no máximo 100% para evitar bug visual na barra)
  const percent = (expenses / income) * 100;
  const displayPercent = Math.round(percent);
  
  budgetPercentageEl.innerText = `${displayPercent}%`;
  
  // Atualiza largura da barra
  const barWidth = Math.min(displayPercent, 100);
  budgetProgressFill.style.width = `${barWidth}%`;

  // Altera cor da barra e mensagem com base nos gastos
  if (displayPercent <= 50) {
    budgetProgressFill.style.backgroundColor = 'var(--color-income)'; // Verde
    budgetMessageText.innerText = `Excelente! Você gastou ${formatCurrency(expenses)} de suas receitas. Suas finanças estão saudáveis.`;
    budgetMessageText.style.color = 'var(--text-secondary)';
  } else if (displayPercent <= 85) {
    budgetProgressFill.style.backgroundColor = 'var(--color-warning)'; // Laranja
    budgetMessageText.innerText = `Atenção: Você consumiu ${displayPercent}% do seu orçamento. Tente moderar novos gastos.`;
    budgetMessageText.style.color = 'var(--color-warning)';
  } else {
    budgetProgressFill.style.backgroundColor = 'var(--color-expense)'; // Vermelho
    if (percent > 100) {
      budgetMessageText.innerText = `Alerta Crítico: Seus gastos ultrapassaram suas receitas em ${formatCurrency(expenses - income)}!`;
    } else {
      budgetMessageText.innerText = `Alerta: Você consumiu ${displayPercent}% das suas receitas. Evite novos gastos!`;
    }
    budgetMessageText.style.color = 'var(--color-expense)';
  }
}

function renderList() {
  // Limpa a tabela
  transactionsList.innerHTML = '';

  // Filtra as transações com base nas abas, busca por texto e categoria
  const filtered = transactions.filter(t => {
    // 1. Filtro Rápido (Todas / Receitas / Despesas)
    const matchesTab = currentFilter === 'all' || t.type === currentFilter;
    
    // 2. Busca por Texto (Descrição)
    const matchesSearch = t.description.toLowerCase().includes(searchQuery);
    
    // 3. Filtro por Categoria
    const matchesCategory = selectedCategoryFilter === 'all' || t.category === selectedCategoryFilter;

    return matchesTab && matchesSearch && matchesCategory;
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

// 8. Funções Utilitárias (Helpers)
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

function escapeHTML(str) {
  return str.replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}

// 9. Sistema de Toast Notifications (Notificações)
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
