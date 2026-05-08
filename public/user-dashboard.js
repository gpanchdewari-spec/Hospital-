const email = localStorage.getItem("userEmail");

if (!email) {
  window.location.href = "user-login.html";
}

async function loadAppointments() {
  const res = await fetch(`http://localhost:5000/user/appointments/${email}`);
  const data = await res.json();

  const table = document.getElementById("appointmentsTable");
  table.innerHTML = "";

  if (data.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="4">No appointments found</td>
      </tr>
    `;
    return;
  }

  data.forEach(app => {
    table.innerHTML += `
      <tr>
        <td>${app.name}</td>
        <td>${app.doctor}</td>
        <td>${app.date}</td>
        <td>${app.status || "Pending"}</td>
      </tr>
    `;
  });
}

function logoutUser() {
  localStorage.removeItem("userLoggedIn");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("userName");

  window.location.href = "user-login.html";
}

loadAppointments();