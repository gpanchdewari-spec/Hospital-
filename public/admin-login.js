
async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch("http://localhost:5000/admin/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();

  if (data.success) {
    // save login state
    localStorage.setItem("adminLoggedIn", "true");

    // redirect to dashboard
    window.location.href = "admin.html";
  } else {
    document.getElementById("errorMsg").innerText = "Invalid credentials";
  }
}

function logout() {
  localStorage.removeItem("adminLoggedIn");
  window.location.href = "admin-login.html";
}