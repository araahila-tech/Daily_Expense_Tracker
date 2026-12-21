import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    getFirestore,
    collection,
    doc,
    setDoc,
    getDocs,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyD7WtLfL0HJmR6_IsRDNTcXoBdufECFHF8",
    authDomain: "daily-expense-tracker-4a949.firebaseapp.com",
    projectId: "daily-expense-tracker-4a949",
    storageBucket: "daily-expense-tracker-4a949.firebasestorage.app",
    messagingSenderId: "504971975767",
    appId: "1:504971975767:web:46f4e6ec9e3dd0325f5712",
    measurementId: "G-HVBECQGT1B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// HTML Elements
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const authMessage = document.getElementById("authMessage");

const loginForm = document.getElementById("loginForm");
const signupBtn = document.getElementById("signupBtn");
const logoutBtn = document.getElementById("logoutBtn");

const transactionForm = document.getElementById("transactionForm");
const transactionList = document.getElementById("transactionList");
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expensesElement = document.getElementById("expenses");
const filterSelect = document.getElementById("filter");
const dashboardMessage = document.getElementById("dashboardMessage");

const isDashboard = transactionForm !== null;

let transactions = [];

// Default date
const dateInput = document.getElementById("date");

if (dateInput) {
    dateInput.value = new Date().toISOString().split("T")[0];
}

// Money Format
function formatMoney(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Sign Up
if (signupBtn) {
    signupBtn.addEventListener("click", async () => {
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {
            authMessage.textContent = "Please enter email and password.";
            return;
        }

        if (password.length < 6) {
            authMessage.textContent = "Password must contain at least 6 characters.";
            return;
        }

        try {
            await createUserWithEmailAndPassword(auth, email, password);
            authMessage.textContent = "Account created successfully!";
        } catch (error) {
            authMessage.textContent = error.message;
        }
    });
}

// Login
if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        authMessage.textContent = "Logging in...";

        try {
            await signInWithEmailAndPassword(auth, email, password);

            authMessage.textContent = "Login successful!";

            window.location.assign("dashboard.html");

        } catch (error) {
            console.error("Login Error:", error);

            authMessage.textContent =
                error.code + ": " + error.message;
        }
    });
}
// Logout
if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        try {
            await signOut(auth);
        } catch (error) {
            if (dashboardMessage) {
                dashboardMessage.textContent = error.message;
            }
        }
    });
}

// Authentication State
onAuthStateChanged(auth, async (user) => {
    if (user) {
        if (isDashboard) {
            await loadTransactions();
        }
    } else {
        transactions = [];

        if (isDashboard) {
            window.location.href = "index.html";
        }
    }
});

// Load Transactions
async function loadTransactions() {
    if (!auth.currentUser) return;

    try {
        const transactionRef = collection(
            db,
            "users",
            auth.currentUser.uid,
            "transactions"
        );

        const snapshot = await getDocs(transactionRef);

        transactions = snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data()
        }));

        updateDashboard();

        if (dashboardMessage) {
            dashboardMessage.textContent = "Welcome to ExpenseFlow!";
        }
    } catch (error) {
        if (dashboardMessage) {
            dashboardMessage.textContent = "Error loading transactions: " + error.message;
        }
    }
}

// Add Transaction
if (transactionForm) {
    transactionForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!auth.currentUser) return;

        const type = document.getElementById("type").value;
        const description = document.getElementById("description").value.trim();
        const category = document.getElementById("category").value;
        const amount = Number(document.getElementById("amount").value);
        const date = dateInput.value;

        if (!description || amount <= 0 || !date) {
            alert("Please enter valid transaction details.");
            return;
        }

        const id = Date.now().toString();

        const transaction = {
            type,
            description,
            category,
            amount,
            date
        };

        try {
            const transactionRef = doc(
                db,
                "users",
                auth.currentUser.uid,
                "transactions",
                id
            );

            await setDoc(transactionRef, transaction);

            transactions.push({
                id,
                ...transaction
            });

            updateDashboard();

            transactionForm.reset();
            dateInput.value = new Date().toISOString().split("T")[0];

            if (dashboardMessage) {
                dashboardMessage.textContent = "Transaction added successfully!";
            }
        } catch (error) {
            alert("Error adding transaction: " + error.message);
        }
    });
}

// Update Dashboard
function updateDashboard() {
    if (!isDashboard) return;

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach((transaction) => {
        if (transaction.type === "income") {
            totalIncome += Number(transaction.amount);
        } else {
            totalExpenses += Number(transaction.amount);
        }
    });

    const balance = totalIncome - totalExpenses;

    balanceElement.textContent = formatMoney(balance);
    incomeElement.textContent = formatMoney(totalIncome);
    expensesElement.textContent = formatMoney(totalExpenses);

    displayTransactions();
}

// Display Transactions
function displayTransactions() {
    if (!transactionList) return;

    const selectedCategory = filterSelect.value;

    const filteredTransactions = transactions.filter((transaction) => {
        return selectedCategory === "All" ||
            transaction.category === selectedCategory;
    });

    transactionList.innerHTML = "";

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML = "<p>No transactions found.</p>";
        return;
    }

    filteredTransactions.forEach((transaction) => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const info = document.createElement("p");
        info.textContent =
            transaction.category + " | " + transaction.date;

        details.appendChild(title);
        details.appendChild(info);

        const amount = document.createElement("span");
        amount.textContent =
            (transaction.type === "income" ? "+" : "-") +
            formatMoney(transaction.amount);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.type = "button";

        deleteBtn.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        item.appendChild(details);
        item.appendChild(amount);
        item.appendChild(deleteBtn);

        transactionList.appendChild(item);
    });
}

// Delete Transaction
async function deleteTransaction(id) {
    if (!auth.currentUser) return;

    try {
        const transactionRef = doc(
            db,
            "users",
            auth.currentUser.uid,
            "transactions",
            id
        );

        await deleteDoc(transactionRef);

        transactions = transactions.filter(
            (transaction) => transaction.id !== id
        );

        updateDashboard();

        if (dashboardMessage) {
            dashboardMessage.textContent = "Transaction deleted successfully!";
        }
    } catch (error) {
        alert("Error deleting transaction: " + error.message);
    }
}

// Category Filter
if (filterSelect) {
    filterSelect.addEventListener("change", displayTransactions);
}