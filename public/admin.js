  //🔐 Protect admin page
if (localStorage.getItem("adminLoggedIn") !== "true") {
  window.location.href = "admin-login.html";
}
async function loadAppointments() {
  try {
    const res = await fetch("http://localhost:5000/appointments");
    const data = await res.json();

    const tableBody = document.getElementById("tableBody");
    tableBody.innerHTML = "";

    if (data.length === 0) {
      tableBody.innerHTML = "<tr><td colspan='5'>No appointments found</td></tr>";
      return;
    }

    data.forEach(app => {
      const row = `
        <tr>
          <td>${app.name}</td>
          <td>${app.email}</td>
          <td>${app.phone}</td>
          <td>${app.date}</td>
          <td>${app.doctor}</td>
        </tr>
      `;
      tableBody.innerHTML += row;
    });

  } catch (error) {
    console.error("Error loading appointments:", error);
  }
}

loadAppointments();
