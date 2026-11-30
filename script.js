/* =====================================================
   Library Seat & Resource Booking System
   Only Vanilla JavaScript + localStorage (no backend)
   ===================================================== */

// ---------- 1. GLOBAL VARIABLES ----------
const TOTAL_SEATS = 20;
let seats = [];          // list of 20 seat objects
let bookings = [];       // list of all booking objects
let studentName = "";    // logged in student name
let selectedSeat = null; // seat number chosen by the user
let toastTimer = null;   // used to hide the notification

// Resource data (simple demo data, no booking needed)
const resources = [
  { icon: "📖", name: "Study Desks",       total: 12, available: 7 },
  { icon: "🏛️", name: "Reading Room",      total: 40, available: 22 },
  { icon: "💻", name: "Computer Stations", total: 10, available: 4 },
  { icon: "🔌", name: "Charging Stations", total: 15, available: 0 }
];

// ---------- 2. LOCAL STORAGE (save and load) ----------
function saveData() {
  localStorage.setItem("lib_seats", JSON.stringify(seats));
  localStorage.setItem("lib_bookings", JSON.stringify(bookings));
}

function loadData() {
  const savedSeats = localStorage.getItem("lib_seats");
  const savedBookings = localStorage.getItem("lib_bookings");

  if (savedSeats) {
    seats = JSON.parse(savedSeats);
  } else {
    // First time: create 20 seats. Seats 3, 8 and 14 are already occupied (demo).
    for (let i = 1; i <= TOTAL_SEATS; i++) {
      const taken = (i === 3 || i === 8 || i === 14);
      seats.push({ number: i, status: taken ? "occupied" : "available", by: taken ? "Other student" : "" });
    }
  }
  bookings = savedBookings ? JSON.parse(savedBookings) : [];
}

// ---------- 3. HELPER FUNCTIONS ----------
// Show a notification message for 3 seconds. type = success / error / info
function notify(message, type) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = "show " + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.className = ""; }, 3000);
}

// Prevents HTML injection when showing the user's name in tables
function esc(text) {
  const d = document.createElement("div");
  d.textContent = text;
  return d.innerHTML;
}

function formatDuration(mins) {
  return mins < 60 ? mins + " min" : (mins / 60) + " hr";
}
function formatTime(ms) {
  return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function formatDate(ms) {
  return new Date(ms).toLocaleDateString("en-IN");
}
// Convert milliseconds to HH:MM:SS
function formatRemaining(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return h + ":" + m + ":" + s;
}

// ---------- 4. LOGIN AND LOGOUT ----------
function login() {
  const name = document.getElementById("nameInput").value.trim();
  if (name === "") {
    notify("Please enter your name!", "error");
    return;
  }
  studentName = name;
  localStorage.setItem("lib_student", name);
  showApp();
}

function logout() {
  localStorage.removeItem("lib_student");
  studentName = "";
  selectedSeat = null;
  document.getElementById("app").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("nameInput").value = "";
}

function showApp() {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  document.getElementById("studentName").textContent = studentName;
  document.getElementById("todayDate").textContent =
    "📅 " + new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  showSection("dashboard");
  renderAll();
}

// ---------- 5. NAVIGATION ----------
function showSection(name) {
  // "Book a Seat" uses the dashboard page and scrolls to the booking area
  const target = (name === "book") ? "dashboard" : name;

  document.querySelectorAll(".section").forEach(function (sec) { sec.classList.remove("active"); });
  document.getElementById(target).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.section === name);
  });

  if (name === "book") {
    document.getElementById("bookSection").scrollIntoView({ behavior: "smooth" });
  }
}

// ---------- 6. SEAT SELECTION ----------
function selectSeat(number) {
  const seat = seats[number - 1];

  if (seat.status === "occupied") {
    notify("Seat " + number + " is already occupied!", "error");
    return;
  }
  if (seat.status === "unavailable") {
    notify("Seat " + number + " is unavailable (admin blocked).", "error");
    return;
  }
  selectedSeat = number;
  notify("Seat " + number + " selected.", "info");
  renderSeats();
  renderSummary();
}

// ---------- 7. BOOKING ----------
function bookSeat() {
  if (selectedSeat === null) {
    notify("Please select a seat first!", "error");
    return;
  }
  const seat = seats[selectedSeat - 1];
  if (seat.status !== "available") {
    notify("Sorry, this seat is not available.", "error");
    return;
  }

  const minutes = Number(document.getElementById("durationSelect").value);
  const start = Date.now();

  const booking = {
    id: start,
    seat: selectedSeat,
    name: studentName,
    start: start,
    end: start + minutes * 60 * 1000,   // end time in milliseconds
    duration: minutes,
    status: "Active"
  };
  bookings.push(booking);

  seat.status = "occupied";
  seat.by = studentName;

  notify("Seat " + selectedSeat + " booked successfully! ✅", "success");
  selectedSeat = null;
  saveData();
  renderAll();
}

// ---------- 8. CANCEL BOOKING ----------
function cancelBooking(id) {
  const booking = bookings.find(function (b) { return b.id === id; });
  if (!booking || booking.status !== "Active") return;

  booking.status = "Cancelled";
  releaseSeat(booking.seat);
  notify("Booking for seat " + booking.seat + " cancelled.", "info");
  saveData();
  renderAll();
}

// Make a seat available again
function releaseSeat(number) {
  seats[number - 1].status = "available";
  seats[number - 1].by = "";
}

// ---------- 9. AUTOMATIC SEAT RELEASE (timer) ----------
// Checks every active booking. If time is over, release the seat.
function checkExpiredBookings() {
  let changed = false;
  bookings.forEach(function (b) {
    if (b.status === "Active" && Date.now() >= b.end) {
      b.status = "Completed";
      releaseSeat(b.seat);
      notify("Booking for seat " + b.seat + " has expired. Seat released.", "info");
      changed = true;
    }
  });
  if (changed) {
    saveData();
    renderAll();
  }
}

// Runs every 1 second (1000 ms)
setInterval(function () {
  if (studentName === "") return;   // do nothing if logged out
  checkExpiredBookings();
  renderBookings();                 // updates the countdown text
}, 1000);

// ---------- 10. ADMIN FUNCTIONS ----------
function adminToggleSeat(number) {
  const seat = seats[number - 1];
  if (seat.status === "available") {
    seat.status = "unavailable";
    if (selectedSeat === number) selectedSeat = null;
    notify("Seat " + number + " marked unavailable.", "info");
  } else {
    // unavailable or demo-occupied seat becomes available
    releaseSeat(number);
    notify("Seat " + number + " is now available.", "success");
  }
  saveData();
  renderAll();
}

// ---------- 11. RENDER FUNCTIONS (draw data on the page) ----------
function renderAll() {
  renderStats();
  renderSeats();
  renderSummary();
  renderBookings();
  renderResources();
  renderAdmin();
}

// Statistics cards
function renderStats() {
  const available = seats.filter(function (s) { return s.status === "available"; }).length;
  const occupied = seats.filter(function (s) { return s.status === "occupied"; }).length;
  const mine = bookings.filter(function (b) { return b.status === "Active" && b.name === studentName; }).length;

  document.getElementById("statTotal").textContent = TOTAL_SEATS;
  document.getElementById("statAvailable").textContent = available;
  document.getElementById("statOccupied").textContent = occupied;
  document.getElementById("statMine").textContent = mine;
}

// Seat map
function renderSeats() {
  let html = "";
  seats.forEach(function (seat) {
    let cls = seat.status;                          // available / occupied / unavailable
    if (seat.number === selectedSeat) cls = "selected";
    html += '<button class="seat ' + cls + '" onclick="selectSeat(' + seat.number + ')">' + seat.number + "</button>";
  });
  document.getElementById("seatGrid").innerHTML = html;
}

// Booking summary (shown after selecting a seat)
function renderSummary() {
  const form = document.getElementById("bookingForm");
  const msg = document.getElementById("noSeatMsg");

  if (selectedSeat === null) {
    form.classList.add("hidden");
    msg.classList.remove("hidden");
    return;
  }
  msg.classList.add("hidden");
  form.classList.remove("hidden");

  const minutes = Number(document.getElementById("durationSelect").value);
  const now = Date.now();
  document.getElementById("summaryBox").innerHTML =
    "<b>Seat:</b> " + selectedSeat + "<br>" +
    "<b>Student:</b> " + esc(studentName) + "<br>" +
    "<b>Date:</b> " + formatDate(now) + "<br>" +
    "<b>Start:</b> " + formatTime(now) + "<br>" +
    "<b>End:</b> " + formatTime(now + minutes * 60000) + "<br>" +
    "<b>Duration:</b> " + formatDuration(minutes);
}

// My Bookings table
function renderBookings() {
  const mine = bookings.filter(function (b) { return b.name === studentName; }).reverse(); // newest first
  let html = "";

  if (mine.length === 0) {
    html = '<tr><td colspan="7" class="muted">No bookings yet. Book a seat from the dashboard.</td></tr>';
  }
  mine.forEach(function (b) {
    const remaining = (b.status === "Active") ? formatRemaining(b.end - Date.now()) : "-";
    const action = (b.status === "Active")
      ? '<button class="btn btn-danger" onclick="cancelBooking(' + b.id + ')">Cancel</button>'
      : "-";
    html += "<tr>" +
      "<td>Seat " + b.seat + "</td>" +
      "<td>" + formatDate(b.start) + "</td>" +
      "<td>" + formatTime(b.start) + "</td>" +
      "<td>" + formatDuration(b.duration) + "</td>" +
      '<td><span class="badge ' + b.status + '">' + b.status + "</span></td>" +
      "<td>" + remaining + "</td>" +
      "<td>" + action + "</td></tr>";
  });
  document.getElementById("bookingTable").innerHTML = html;
}

// Resources cards
function renderResources() {
  let html = "";
  resources.forEach(function (r) {
    const percent = Math.round((r.available / r.total) * 100);
    let label = "Available";
    if (r.available === 0) label = "Full";
    else if (percent <= 30) label = "Limited";

    html += '<div class="card resource">' +
      '<div class="icon">' + r.icon + "</div>" +
      "<h3>" + r.name + "</h3>" +
      '<div class="bar"><div style="width:' + percent + '%"></div></div>' +
      "<p>" + r.available + " of " + r.total + " free</p><br>" +
      '<span class="badge ' + label + '">' + label + "</span></div>";
  });
  document.getElementById("resourceGrid").innerHTML = html;
}

// Admin panel
function renderAdmin() {
  // Basic statistics
  const count = function (status) { return bookings.filter(function (b) { return b.status === status; }).length; };
  document.getElementById("adminStats").innerHTML =
    '<div class="stat card"><h3>' + bookings.length + "</h3><p>Total Bookings</p></div>" +
    '<div class="stat card"><h3>' + count("Active") + "</h3><p>Active</p></div>" +
    '<div class="stat card"><h3>' + count("Completed") + "</h3><p>Completed</p></div>" +
    '<div class="stat card"><h3>' + count("Cancelled") + "</h3><p>Cancelled</p></div>";

  // Seat table with manage buttons
  let seatHtml = "";
  seats.forEach(function (s) {
    const hasBooking = bookings.some(function (b) { return b.seat === s.number && b.status === "Active"; });
    const label = s.status.charAt(0).toUpperCase() + s.status.slice(1);
    let button;
    if (hasBooking) {
      button = '<button class="btn btn-small" disabled>In use</button>';
    } else if (s.status === "available") {
      button = '<button class="btn btn-small" onclick="adminToggleSeat(' + s.number + ')">Mark Unavailable</button>';
    } else {
      button = '<button class="btn btn-small" onclick="adminToggleSeat(' + s.number + ')">Mark Available</button>';
    }
    seatHtml += "<tr><td>Seat " + s.number + '</td><td><span class="badge ' + label + '">' + label + "</span></td>" +
      "<td>" + (s.by ? esc(s.by) : "-") + "</td><td>" + button + "</td></tr>";
  });
  document.getElementById("adminSeatTable").innerHTML = seatHtml;

  // All bookings table
  let bookHtml = "";
  if (bookings.length === 0) {
    bookHtml = '<tr><td colspan="6" class="muted">No bookings yet.</td></tr>';
  }
  bookings.slice().reverse().forEach(function (b) {
    bookHtml += "<tr><td>" + esc(b.name) + "</td><td>Seat " + b.seat + "</td><td>" + formatDate(b.start) + "</td><td>" +
      formatTime(b.start) + "</td><td>" + formatDuration(b.duration) + '</td><td><span class="badge ' + b.status +
      '">' + b.status + "</span></td></tr>";
  });
  document.getElementById("adminBookingTable").innerHTML = bookHtml;
}

// ---------- 12. START THE APPLICATION ----------
window.onload = function () {
  loadData();
  const savedName = localStorage.getItem("lib_student");

  // Pressing Enter in the name box also logs in
  document.getElementById("nameInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") login();
  });

  if (savedName) {
    studentName = savedName;
    checkExpiredBookings();   // release seats that expired while the page was closed
    showApp();
  }
};