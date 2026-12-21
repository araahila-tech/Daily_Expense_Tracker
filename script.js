// Get HTML element
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";
  import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDocs,
  collection,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";  
// TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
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
  const analytics = getAnalytics(app);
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
transactionForm.addEventListener("submit",async function(event) {
    if (!auth.currentUser) {
    alert("Please login first!");
    return;
}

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
if (auth.currentUser) {
    const userTransactions = collection(
        db,
        "users",
        auth.currentUser.uid,
        "transactions"
    );

    await setDoc(
        doc(userTransactions, transaction.id),
        transaction
    );
}
    saveTransactions();
    updateDashboard();

    transactionForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];
});

async function loadTransactions() {
    if (!auth.currentUser) return;

    const userTransactions = collection(
        db,
        "users",
        auth.currentUser.uid,
        "transactions"
    );

    const snapshot = await getDocs(userTransactions);

    transactions = snapshot.docs.map(doc => doc.data());

    saveTransactions();
    updateDashboard();
}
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
async function deleteTransaction(id) {

    if (auth.currentUser) {
        const transactionRef = doc(
            db,
            "users",
            auth.currentUser.uid,
            "transactions",
            id
        );

        await deleteDoc(transactionRef);
        console.log("Firestore delete completed");
    }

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
// Signup
document.getElementById("signupBtn").addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  if (!email || !password) {
    document.getElementById("authMessage").textContent =
        "Please enter email and password!";
    return;
}
if (password.length < 6) {
    document.getElementById("authMessage").textContent =
        "Password must be at least 6 characters!";
    return;
}

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    document.getElementById("authMessage").textContent = "Signup successful!";
  } catch (error) {
    document.getElementById("authMessage").textContent = error.message;
  }
});
// Login
document.getElementById("loginBtn").addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  if (!email || !password) {
    document.getElementById("authMessage").textContent =
        "Please enter email and password!";
    return;
}

  try {
    await signInWithEmailAndPassword(auth, email, password);
    await loadTransactions();
    document.getElementById("authMessage").textContent = "Login successful!";
    document.getElementById("transactionSection").style.display = "block";  
}
   catch (error) {
    document.getElementById("authMessage").textContent = error.message;
  }
});
document.getElementById("logoutBtn").addEventListener("click", async () => {

    try {
        await signOut(auth);
        document.getElementById("authMessage").textContent = "Logout successful!";
        document.getElementById("transactionSection").style.display = "none";
        document.getElementById("email").value = "";
        document.getElementById("password").value = "";
        transactions = [];
        saveTransactions();
        updateDashboard();
    } catch (error) {
        document.getElementById("authMessage").textContent = error.message;
    }

});