// Central de Utilidades — Projeto Integrador / Programação Web I

function formatMoney(value) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}


function showMessage(element, html) {
  element.innerHTML = html;
}

// Calculadora de descontos
const discountForm = document.querySelector('#discountForm');
discountForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const price = Number(document.querySelector('#discountPrice').value);
  const percent = Number(document.querySelector('#discountPercent').value);
  const result = document.querySelector('#discountResult');

  if (!Number.isFinite(price) || price <= 0 ||
      !Number.isFinite(percent) || percent < 0 || percent > 100) {
    showMessage(result, 'Informe um preço válido e um desconto entre 0% e 100%.');
    return;
  }

  const saved = price * (percent / 100);
  const finalPrice = price - saved;

  showMessage(result,
    `Preço original: <strong>${formatMoney(price)}</strong><br>` +
    `Desconto (${percent}%): <strong>${formatMoney(saved)}</strong><br>` +
    `Preço final: <span class="result-big">${formatMoney(finalPrice)}</span>`
  );
});


// Calculadora de parcelas sem juros
const installmentForm = document.querySelector('#installmentForm');
installmentForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const total = Number(document.querySelector('#purchaseTotal').value);
  const count = Number(document.querySelector('#installments').value);
  const result = document.querySelector('#installmentResult');

  if (!Number.isFinite(total) || total <= 0 ||
      !Number.isInteger(count) || count < 1) {
    showMessage(result, 'Informe um valor total positivo e uma quantidade de parcelas válida.');
    return;
  }

  const installmentValue = total / count;
  showMessage(result,
    `Valor total: <strong>${formatMoney(total)}</strong><br>` +
    `Quantidade de parcelas: <strong>${count}</strong><br>` +
    `Valor por parcela: <span class="result-big">${formatMoney(installmentValue)}</span>`
  );
});


// Simulador de investimentos
const investmentForm = document.querySelector('#investmentForm');
investmentForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const initial = Number(document.querySelector('#initialInvestment').value);
  const monthly = Number(document.querySelector('#monthlyContribution').value);
  const rate = Number(document.querySelector('#monthlyRate').value);
  const months = Number(document.querySelector('#investmentMonths').value);
  const result = document.querySelector('#investmentResult');

  if (![initial, monthly, rate, months].every(Number.isFinite) ||
      initial < 0 || monthly < 0 || rate < 0 ||
      !Number.isInteger(months) || months < 1 || initial + monthly === 0) {
    showMessage(result, 'Confira os valores. Use valores não negativos, período de pelo menos 1 mês e informe algum investimento ou aporte.');
    return;
  }

  let balance = initial;
  for (let month = 1; month <= months; month++) {
    balance = balance * (1 + rate / 100);
    balance = balance + monthly;
  }

  const invested = initial + monthly * months;
  const earnings = balance - invested;

  showMessage(result,
    `Saldo final: <span class="result-big">${formatMoney(balance)}</span><br>` +
    `Total investido: <strong>${formatMoney(invested)}</strong><br>` +
    `Rendimento estimado: <strong>${formatMoney(earnings)}</strong><br>` +
    `<small>Taxa: ${rate}% ao mês • Período: ${months} meses</small>`
  );
});


// Divisor de despesas
const expenses = [];
const expenseForm = document.querySelector('#expenseForm');
const expenseList = document.querySelector('#expenseList');
const expenseResult = document.querySelector('#expenseResult');
const peopleInput = document.querySelector('#peopleCount');
const splitForm = document.querySelector('#splitForm');

// Calcula e retorna a soma das despesas cadastradas
function calculateExpenseTotal() {
  let total = 0;
  for (const expense of expenses) {
    total += expense.valor;
  }
  return total;
}


function renderExpenses() {
  expenseList.innerHTML = '';

  if (expenses.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'empty';
    emptyItem.textContent = 'Nenhuma despesa cadastrada.';
    expenseList.appendChild(emptyItem);
    showMessage(expenseResult, 'Adicione despesas para começar.');
    return;
  }

  expenses.forEach(function (expense, index) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.className = 'expense-name';
    name.textContent = expense.descricao;

    const right = document.createElement('span');
    right.className = 'expense-right';

    const amount = document.createElement('span');
    amount.className = 'expense-amount';
    amount.textContent = formatMoney(expense.valor);

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'remove-expense';
    removeButton.setAttribute('aria-label', 'Remover despesa ' + expense.descricao);
    removeButton.title = 'Remover despesa';
    removeButton.textContent = '×';
    removeButton.addEventListener('click', function () {
      expenses.splice(index, 1);
      renderExpenses();
    });

    right.append(amount, removeButton);
    li.append(name, right);
    expenseList.appendChild(li);
  });

  const total = calculateExpenseTotal();
  showMessage(expenseResult,
    `Total das despesas: <strong>${formatMoney(total)}</strong><br>` +
    `Despesas cadastradas: <strong>${expenses.length}</strong>. ` +
    'Informe a quantidade de pessoas e clique em “Dividir despesas”.'
  );
}


expenseForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const description = document.querySelector('#expenseDescription').value.trim();
  const value = Number(document.querySelector('#expenseValue').value);

  if (!description || !Number.isFinite(value) || value <= 0) {
    showMessage(expenseResult, 'Informe uma descrição e um valor maior que zero.');
    return;
  }

  const newExpense = {
    descricao: description,
    valor: value
  };
  expenses.push(newExpense);

  expenseForm.reset();
  renderExpenses();
});


splitForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const people = Number(peopleInput.value);

  if (expenses.length === 0) {
    showMessage(expenseResult, 'Adicione pelo menos uma despesa antes de dividir.');
    return;
  }

  if (!Number.isInteger(people) || people <= 0) {
    showMessage(expenseResult, 'Informe uma quantidade de pessoas maior que zero.');
    return;
  }

  const total = calculateExpenseTotal();
  const perPerson = total / people;
  const expenseDetails = expenses.map(function (expense) {
    return `<li>${expense.descricao}: ${formatMoney(expense.valor)}</li>`;
  }).join('');

  showMessage(expenseResult,
    `Total das despesas: <strong>${formatMoney(total)}</strong><br>` +
    `Participantes: <strong>${people}</strong><br>` +
    `Valor por pessoa: <span class="result-big">${formatMoney(perPerson)}</span><br>` +
    `<small>Detalhamento:</small><ul>${expenseDetails}</ul>`
  );
});

renderExpenses();
