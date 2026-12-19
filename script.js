// Get HTML elements
const transactionForm = document.getElementById("transactionForm");
const typeInput = document.getElementById("type");
const descriptionInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("income");
const expensesDisplay = document.getElementById("expenses");
const transactionList = document.getElementById("transactionList");
const filterInput = document.getElementById("filter");

// Load saved transactions
let transactions = [];

try {
    transactions = JSON.parse(
        localStorage.getItem("transactions")
    ) || [];
} catch (error) {
    transactions = [];
}

// Set today's date automatically
dateInput.value = new Date().toISOString().split("T")[0];

// Format amount in Indian Rupees
function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}

// Save transactions in browser
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Add new transaction
transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const transaction = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        type: typeInput.value,
        description: descriptionInput.value.trim(),
        category: categoryInput.value,
        amount: Number(amountInput.value),
        date: dateInput.value
    };

    if (
        !transaction.description ||
        !transaction.date ||
        !Number.isFinite(transaction.amount) ||
        transaction.amount <= 0
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    transactions.push(transaction);

    saveTransactions();
    updateDashboard();

    transactionForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];
});

// Update dashboard
function updateDashboard() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function(item) {

        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpenses += item.amount;
        }

    });

    const balance = totalIncome - totalExpenses;

    balanceDisplay.textContent = formatMoney(balance);
    incomeDisplay.textContent = formatMoney(totalIncome);
    expensesDisplay.textContent = formatMoney(totalExpenses);

    displayTransactions();
}

// Display transaction history
function displayTransactions() {

    transactionList.replaceChildren();

    const selectedCategory = filterInput.value;

    const filteredTransactions = transactions.filter(function(item) {
        return selectedCategory === "All" ||
               item.category === selectedCategory;
    });

    if (filteredTransactions.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No transactions found.";
        transactionList.appendChild(message);
        return;
    }

    filteredTransactions.slice().reverse().forEach(function(item) {

        const row = document.createElement("div");
        row.className = "transaction";

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = item.description;

        const info = document.createElement("p");
        info.textContent = item.category + " | " + item.date;

        details.appendChild(title);
        details.appendChild(info);

        const amount = document.createElement("strong");
        amount.textContent =
            (item.type === "income" ? "+ " : "- ") +
            formatMoney(item.amount);

        amount.className =
            item.type === "income" ? "income-text" : "expense-text";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(item.id);
        });

        row.appendChild(details);
        row.appendChild(amount);
        row.appendChild(deleteButton);

        transactionList.appendChild(row);

    });
}

// Delete transaction
function deleteTransaction(id) {

    transactions = transactions.filter(function(item) {
        return item.id !== id;
    });

    saveTransactions();
    updateDashboard();
}

// Filter transactions
filterInput.addEventListener("change", function() {
    displayTransactions();
});

// Load dashboard when website opens
updateDashboard();