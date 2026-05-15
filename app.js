class BankAccount {
  #balance;

  constructor(id, owner, balance = 0) {
    this.id = id;
    this.owner = owner;
    this.#balance = balance;
  }

  get balance() {
    return this.#balance;
  }

  deposit(amount) {
    if (amount <= 0) return false;
    this.#balance += amount;
    return true;
  }

  withdraw(amount) {
    if (amount <= 0) return false;
    if (this.#balance < amount) return false;
    this.#balance -= amount;
    return true;
  }

  transfer(to, amount) {
    if (to === this) return false;
    if (this.withdraw(amount)) {
      to.deposit(amount);
      return true;
    }
    return false;
  }

  calculateInterest() {
    return 0;
  }
}

class SavingsAccount extends BankAccount {
  constructor(id, owner, balance, rate) {
    super(id, owner, balance);
    this.rate = rate;
  }

  calculateInterest() {
    return this.balance * this.rate;
  }
}

class CheckingAccount extends BankAccount {
  constructor(id, owner, balance, overdraft) {
    super(id, owner, balance);
    this.overdraft = overdraft;
  }

  withdraw(amount) {
    if (amount <= this.balance + this.overdraft) {
      return super.withdraw(amount) || true;
    }
    return false;
  }
}

class CreditCard extends BankAccount {
  constructor(id, owner, balance, limit) {
    super(id, owner, balance);
    this.limit = limit;
  }

  withdraw(amount) {
    return amount <= this.limit;
  }
}

class Bank {
  constructor() {
    this.accounts = [];
  }

  create(type, owner, balance) {
    const id = "A" + (this.accounts.length + 1);
    let acc;

    if (type === "savings") acc = new SavingsAccount(id, owner, balance, 0.05);
    else if (type === "checking") acc = new CheckingAccount(id, owner, balance, 200);
    else acc = new CreditCard(id, owner, balance, 1000);

    this.accounts.push(acc);
    return acc;
  }

  static find(accounts, owner) {
    let i = 0;
    const result = [];
    while (i < accounts.length) {
      if (accounts[i].owner === owner) result.push(accounts[i]);
      i++;
    }
    return result;
  }
}

const bank = new Bank();
const logBox = document.getElementById("log");

function log(msg, error = false) {
  const div = document.createElement("div");
  div.style.color = error ? "#f87171" : "#e5e7eb";
  div.textContent = msg;
  logBox.appendChild(div);
}

function render() {
  const list = document.getElementById("accounts-list");
  const from = document.getElementById("from");
  const to = document.getElementById("to");

  list.innerHTML = "";
  from.innerHTML = "";
  to.innerHTML = "";

  let i = 0;
  while (i < bank.accounts.length) {
    const acc = bank.accounts[i];

    list.innerHTML += `
      <div class="account-card">
        <strong>${acc.owner}</strong> — ${acc.id}<br>
        Balance: ${acc.balance}
      </div>
    `;

    from.innerHTML += `<option value="${i}">${acc.id}</option>`;
    to.innerHTML += `<option value="${i}">${acc.id}</option>`;

    i++;
  }
}

document.getElementById("create-form").addEventListener("submit", e => {
  e.preventDefault();

  const owner = document.getElementById("owner").value.trim();
  const type = document.getElementById("type").value;
  const balance = Number(document.getElementById("balance").value);

  if (!owner) {
    log("Owner name cannot be empty", true);
    return;
  }

  if (balance < 0) {
    log("Balance cannot be negative", true);
    return;
  }

  bank.create(type, owner, balance);
  log(`Created ${type} account for ${owner}`);
  render();
});

document.getElementById("deposit-btn").addEventListener("click", () => {
  const idx = document.getElementById("from").value;
  const acc = bank.accounts[idx];
  const amount = Number(document.getElementById("amount").value);

  if (!acc) return log("Select an account", true);
  if (amount <= 0) return log("Amount must be positive", true);

  acc.deposit(amount);
  log(`Deposited ${amount} to ${acc.id}`);
  render();
});

document.getElementById("withdraw-btn").addEventListener("click", () => {
  const idx = document.getElementById("from").value;
  const acc = bank.accounts[idx];
  const amount = Number(document.getElementById("amount").value);

  if (!acc) return log("Select an account", true);
  if (amount <= 0) return log("Amount must be positive", true);

  if (acc.withdraw(amount)) log(`Withdrew ${amount} from ${acc.id}`);
  else log("Withdraw failed", true);

  render();
});

document.getElementById("transfer-btn").addEventListener("click", () => {
  const fromIdx = document.getElementById("from").value;
  const toIdx = document.getElementById("to").value;
  const amount = Number(document.getElementById("amount").value);

  const from = bank.accounts[fromIdx];
  const to = bank.accounts[toIdx];

  if (!from || !to) return log("Select accounts", true);
  if (from === to) return log("Cannot transfer to the same account", true);
  if (amount <= 0) return log("Amount must be positive", true);

  if (from.transfer(to, amount)) log(`Transferred ${amount} from ${from.id} to ${to.id}`);
  else log("Transfer failed", true);

  render();
});
