async function loginUser() {
  console.log("Login button clicked");

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    document.getElementById("msg").innerText = "Please enter email and password";
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/user/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    console.log("Login response:", data);

    if (data.success) {
      localStorage.setItem("userLoggedIn", "true");
      localStorage.setItem("userEmail", data.user.email);
      localStorage.setItem("userName", data.user.name);

      window.location.href = "index.html#appointment";
    } else {
      document.getElementById("msg").innerText = data.message;
    }

  } catch (error) {
    console.error("Login error:", error);
    document.getElementById("msg").innerText = "Server error. Check backend.";
  }
}