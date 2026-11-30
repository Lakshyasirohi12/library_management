Library Seat Booking System
A simple front-end Library Seat Booking System built using HTML, CSS, and JavaScript. It lets users view seat availability, select and book a seat, choose a booking duration, and manage bookings on a single page.
Features
- Seat Map: Displays 20 seats with available, booked, and unavailable states.
- Seat Selection: Select an available seat before booking.
- Booking Duration: Choose 30 minutes, 1 hour, or 2 hours.
- Booking Management: View bookings in a table and cancel individual bookings.
- Search and Filter: Search for a seat number and filter seats by availability or booking status.
- Availability Statistics: Shows the number of available and booked seats.
- Reset Bookings: Reset all bookings with a confirmation prompt.
- Local Storage: Saves bookings in the browser so they remain after refreshing the page.
- Library Resources: Displays information about study desks, computers, charging points, and the reading room.
Technologies Used
- HTML — page structure
- CSS — layout and styling
- JavaScript — seat selection, booking, filtering, and booking management
- LocalStorage — saving booking data in the browser
Project Files
File	Purpose
index.html	Main webpage and interface
style.css	Styling and layout
script.js	Booking functionality and logic


How to Run
1. Download or clone this project.
2. Keep index.html, style.css, and script.js in the same folder.
3. Open index.html in a web browser.
4. Select an available seat, choose a duration, and click Book Seat.
How It Works
1. The seat map displays the current seat states.
2. Click an available seat to select it.
3. Choose a booking duration and click Book Seat.
4. The booking appears in My Bookings and the seat changes to booked.
5. Cancel a booking to make that seat available again.
6. Bookings are stored in browser LocalStorage and loaded when the page opens.
Limitations
- This is a front-end demonstration project; it does not use a backend or database.
- Bookings are stored locally in the browser and are not shared between devices or users.
- The booking duration is recorded, but bookings are not automatically released when the duration expires.
Project Purpose
This project demonstrates basic web development concepts such as HTML elements, CSS styling, JavaScript functions, DOM manipulation, event handling, arrays, and LocalStorage.
Created as a beginner-level web development project
