async function registerUser() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!name || !email || !password) {
    document.getElementById("msg").innerText = "Please fill all fields";
    return;
  }

  const res = await fetch("http://localhost:5000/user/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name, email, password })
  });

  const data = await res.json();

  if (data.success) {
    alert("Registration successful. Please login.");
    window.location.href = "user-login.html";
  } else {
    document.getElementById("msg").innerText = data.message;
  }
}