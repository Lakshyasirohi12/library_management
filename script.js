var selectedSeat = 0;   // 0 means no seat is selected
var duration = [];      // duration of each booked seat ("" means not booked)

for (var i = 1; i <= 20; i++) {
  duration[i] = "";
}

// Show a message on the page
function showMessage(text) {
  document.getElementById("message").innerHTML = text;
}

// Save bookings in LocalStorage
function saveData() {
  localStorage.setItem("libraryBookings", JSON.stringify(duration));
}

// Add one row in the My Bookings table
function addRow(number, time) {
  document.getElementById("bookingTable").innerHTML +=
    "<tr id='row" + number + "'><td>Seat " + number + "</td><td>" + time + "</td><td>Booked</td>" +
    "<td><button onclick='cancelBooking(" + number + ")'>Cancel</button></td></tr>";
}

// Update available count, booked count and "No bookings" text
function updateInfo() {
  var seats = document.getElementById("seats");
  var available = seats.getElementsByClassName("available").length;
  var booked = seats.getElementsByClassName("booked").length;

  document.getElementById("availableCount").innerHTML = available;
  document.getElementById("bookedCount").innerHTML = booked;

  if (booked == 0) {
    document.getElementById("noBooking").style.display = "block";
  } else {
    document.getElementById("noBooking").style.display = "none";
  }
  filterSeats();
}

// Search and filter: hide the seats that do not match
function filterSeats() {
  var search = document.getElementById("searchBox").value;
  var filter = document.getElementById("filterBox").value;

  for (var i = 1; i <= 20; i++) {
    var seat = document.getElementById("seat" + i);
    var show = true;

    if (search != "" && search != i) {
      show = false;
    }
    if (filter == "available" && seat.classList.contains("available") == false) {
      show = false;
    }
    if (filter == "booked" && seat.classList.contains("booked") == false) {
      show = false;
    }

    if (show == true) {
      seat.style.display = "inline-block";
    } else {
      seat.style.display = "none";
    }
  }
}

// When a seat is clicked
function selectSeat(number) {
  var seat = document.getElementById("seat" + number);

  if (seat.classList.contains("booked")) {
    showMessage("Seat " + number + " is already booked!");
  } else if (seat.classList.contains("unavailable")) {
    showMessage("Seat " + number + " is unavailable.");
  } else {
    // remove the outline from the old selected seat
    if (selectedSeat != 0) {
      document.getElementById("seat" + selectedSeat).classList.remove("selected");
    }
    selectedSeat = number;
    seat.classList.add("selected");
    document.getElementById("selectedText").innerHTML = number;
    showMessage("");
  }
}

// When Book Seat button is clicked
function bookSeat() {
  if (selectedSeat == 0) {
    showMessage("Please select a seat first!");
  } else {
    var time = document.getElementById("durationBox").value;

    document.getElementById("seat" + selectedSeat).className = "seat booked";
    duration[selectedSeat] = time;
    addRow(selectedSeat, time);
    showMessage("Seat " + selectedSeat + " booked successfully for " + time + ".");

    selectedSeat = 0;
    document.getElementById("selectedText").innerHTML = "None";
    saveData();
    updateInfo();
  }
}

// When Cancel button is clicked
function cancelBooking(number) {
  document.getElementById("seat" + number).className = "seat available";
  document.getElementById("row" + number).remove();
  duration[number] = "";
  showMessage("Booking of seat " + number + " cancelled.");
  saveData();
  updateInfo();
}

// When Reset All button is clicked
function resetAll() {
  var sure = confirm("Do you really want to reset all bookings?");
  if (sure == true) {
    for (var i = 1; i <= 20; i++) {
      var seat = document.getElementById("seat" + i);
      if (seat.classList.contains("unavailable") == false) {
        seat.className = "seat available";
      }
      duration[i] = "";
    }
    document.getElementById("bookingTable").innerHTML = "";
    selectedSeat = 0;
    document.getElementById("selectedText").innerHTML = "None";
    showMessage("All bookings have been reset.");
    saveData();
    updateInfo();
  }
}

// When the page opens: load saved bookings
var saved = localStorage.getItem("libraryBookings");
if (saved != null) {
  duration = JSON.parse(saved);
  for (var i = 1; i <= 20; i++) {
    if (duration[i] != "") {
      document.getElementById("seat" + i).className = "seat booked";
      addRow(i, duration[i]);
    }
  }
}
updateInfo();
