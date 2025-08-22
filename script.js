function registerUser() {
  const name = document.getElementById("signup-name")?.value.trim();
  const email = document.getElementById("signup-email")?.value.trim().toLowerCase();
  const number = document.getElementById("signup-number")?.value.trim();
  const password = document.getElementById("signup-password")?.value;

  if (!name || !email || !number || !password) {
    alert("⚠️ Fill in all required fields.");
    return false;
  }

  const accountNumber = "30" + Math.floor(100000000 + Math.random() * 900000000);

  const user = {
    name,
    email,
    number,
    password,
    accountNumber,
    balance: 5000,
    transactions: []
  };

  // ✅ Get all users
  let users = JSON.parse(localStorage.getItem("bankUsers")) || [];

  // ✅ Prevent duplicate email
  if (users.some(u => u.email === email)) {
    alert("⚠️ Email already registered. Please login.");
    return false;
  }

  // ✅ Save new user into list
  users.push(user);
  localStorage.setItem("bankUsers", JSON.stringify(users));

  // ✅ Also save current user (for dashboard session)
  localStorage.setItem("bankUser", JSON.stringify(user));

  alert("✅ Sign-up Successful! Your Account Number is: " + accountNumber);
  window.location.href = "dashboard.html";
  return false;
}

function loginUser() {
  const email = document.getElementById("login-email")?.value.trim().toLowerCase();
  const password = document.getElementById("login-password")?.value.trim();

  // Get all registered users
  const users = JSON.parse(localStorage.getItem("bankUsers")) || [];

  // Find matching user
  const foundUser = users.find(u => u.email === email && u.password === password);

  if (!foundUser) {
    alert("❌ Invalid email or password.");
    return false;
  }

  // Save current logged-in user
  localStorage.setItem("bankUser", JSON.stringify(foundUser));

  alert("✅ Login successful!");
  window.location.href = "dashboard.html";
  return false;
}

// ========== DASHBOARD ==========
if (window.location.pathname.includes("dashboard")) {
  document.addEventListener("DOMContentLoaded", () => {
    const user = JSON.parse(localStorage.getItem("bankUser"));
    if (!user) {
      window.location.href = "login.html";
      return;
    }

    // Fill in user info
    document.getElementById("user-name").textContent = user.name;
    document.getElementById("account-number").textContent = user.accountNumber;
    document.getElementById("balance").textContent = `$${(user.balance || 0).toLocaleString()}`;

    // Load transaction history
    const historyTable = document.getElementById("transaction-history");
    if (historyTable) {
      historyTable.innerHTML = "";
      if (user.transactions.length > 0) {
        user.transactions.forEach(tx => {
          const row = `<tr>
            <td>${tx.date}</td>
            <td>${tx.description}</td>
            <td>${tx.amount}</td>
            <td>${tx.status}</td>
          </tr>`;
          historyTable.innerHTML += row;
        });
      } else {
        historyTable.innerHTML = `<tr><td colspan="4">No transactions found</td></tr>`;
      }
    }
  });
}

// ========== TRANSFER ==========
if (window.location.pathname.includes("transfer")) {
  window.addEventListener("DOMContentLoaded", () => {
    const user = JSON.parse(localStorage.getItem("bankUser"));
    if (!user) {
      window.location.href = "login.html";
      return;
    }

    document.getElementById("user-name").textContent = user.name;

    document.getElementById("transfer-form")?.addEventListener("submit", function (e) {
      e.preventDefault();
      const recipient = document.getElementById("recipient").value.trim();
      const amount = parseFloat(document.getElementById("amount").value);
      const description = document.getElementById("description").value || "Transfer";

      const msg = document.getElementById("transfer-message");

      if (recipient && amount > 0) {
        if (user.balance >= amount) {
          user.balance -= amount;

          const newTransaction = {
            date: new Date().toLocaleDateString(),
            description: `Transfer to ${recipient} - ${description}`,
            amount: `-$${amount.toFixed(2)}`,
            status: "Successful"
          };
          user.transactions.unshift(newTransaction);

          localStorage.setItem("bankUser", JSON.stringify(user));

          msg.style.color = "green";
          msg.textContent = `✅ Transfer of $${amount.toFixed(2)} to ${recipient} successful.`;
          document.getElementById("transfer-form").reset();
        } else {
          msg.style.color = "red";
          msg.textContent = "⚠️ Insufficient balance.";
        }
      } else {
        msg.style.color = "red";
        msg.textContent = "⚠️ Please enter valid details.";
      }
    });
  });
}

// ========== SETTINGS ==========
if (window.location.pathname.includes("settings")) {
  window.addEventListener("DOMContentLoaded", () => {
    let user = JSON.parse(localStorage.getItem("bankUser"));
    if (!user) {
      window.location.href = "login.html";
      return;
    }

    document.getElementById("user-name").textContent = user.name;
    document.getElementById("update-name").value = user.name || "";
    document.getElementById("update-email").value = user.email || "";

    document.getElementById("settings-form")?.addEventListener("submit", function (e) {
      e.preventDefault();

      const newName = document.getElementById("update-name").value.trim();
      const newEmail = document.getElementById("update-email").value.trim();
      const newPassword = document.getElementById("update-password").value.trim();

      if (newName) user.name = newName;
      if (newEmail) user.email = newEmail;
      if (newPassword) user.password = newPassword;

      localStorage.setItem("bankUser", JSON.stringify(user));
      document.getElementById("user-name").textContent = user.name;

      const msg = document.getElementById("settings-message");
      msg.textContent = "✅ Settings updated successfully.";
      msg.style.color = "green";
      document.getElementById("update-password").value = "";
    });
  });
}

// ========== LOGOUT ==========
function logout() {
  localStorage.removeItem("bankUser");
  window.location.href = "login.html";
}
