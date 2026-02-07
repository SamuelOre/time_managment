// Time periods configuration
const TIME_PERIODS = {
  MORNING: {
    name: "Turno Mañana",
    start: 6,
    end: 12,
  },
  AFTERNOON: {
    name: "Turno Tarde",
    start: 12,
    end: 18,
  },
  NIGHT: {
    name: "Turno Noche",
    start: 18,
    end: 24,
  },
  SLEEP: {
    name: "Deberías estar durmiendo...",
    start: 0,
    end: 6,
  },
};

// Get current time period
function getCurrentPeriod(hours) {
  if (hours >= 6 && hours < 12) return TIME_PERIODS.MORNING;
  if (hours >= 12 && hours < 18) return TIME_PERIODS.AFTERNOON;
  if (hours >= 18 && hours < 24) return TIME_PERIODS.NIGHT;
  return TIME_PERIODS.SLEEP;
}

// Convert hour to angle (24-hour clock)
// Layout: 0h y 12h = top, 6h y 18h = bottom
// 0 hours = top (0 degrees)
// 6 hours = bottom (180 degrees) - punto más bajo
// 12 hours = top (0 degrees) - punto opuesto a las 6
// 18 hours = bottom (180 degrees)
function hourToAngle(hour) {
  // Map 24 hours to 360 degrees, but 0 and 12 both map to top (0°)
  // and 6 and 18 both map to bottom (180°)
  // Each 12-hour cycle completes a full circle
  const normalizedHour = hour % 12; // Convert to 12-hour format
  const angle = normalizedHour * 30 - 90; // 360/12 = 30 degrees per hour, -90 to start from top
  return angle;
}

// Create SVG arc path
function createArcPath(startHour, endHour, radius, centerX, centerY) {
  const startAngle = hourToAngle(startHour);
  const endAngle = hourToAngle(endHour);

  // Convert to radians
  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;

  // Calculate start and end points
  const x1 = centerX + radius * Math.cos(startRad);
  const y1 = centerY + radius * Math.sin(startRad);
  const x2 = centerX + radius * Math.cos(endRad);
  const y2 = centerY + radius * Math.sin(endRad);

  // Determine if arc should be large
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  // Create path
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
}

// Create hour markers for 24-hour clock
function createHourMarkers() {
  const markersGroup = document.getElementById("hour-markers");
  if (!markersGroup) return;

  markersGroup.innerHTML = "";

  const centerX = 120;
  const centerY = 120;
  const radius = 100;
  const markerLength = 8;

  for (let hour = 0; hour < 24; hour++) {
    const angle = hourToAngle(hour);
    const angleRad = (angle * Math.PI) / 180;

    // Outer point
    const x1 = centerX + radius * Math.cos(angleRad);
    const y1 = centerY + radius * Math.sin(angleRad);

    // Inner point
    const x2 = centerX + (radius - markerLength) * Math.cos(angleRad);
    const y2 = centerY + (radius - markerLength) * Math.sin(angleRad);

    // Create marker line
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);

    // Make markers at 0, 6, 12, 18 more prominent
    if (hour % 6 === 0) {
      line.style.strokeWidth = "3";
      line.style.opacity = "0.7";
    }

    markersGroup.appendChild(line);
  }
}

// Update period arc
function updatePeriodArc(period) {
  const periodArc = document.getElementById("period-arc");
  if (!periodArc) return;

  const centerX = 140;
  const centerY = 140;
  const radius = 104; // Slightly outside the clock face

  const arcPath = createArcPath(
    period.start,
    period.end,
    radius,
    centerX,
    centerY,
  );
  periodArc.setAttribute("d", arcPath);
}

// Update time pointer position
function updateTimePointer(hours, minutes) {
  const pointer = document.getElementById("time-pointer");
  if (!pointer) return;

  // Calculate precise hour position (including minutes)
  const preciseHour = hours + minutes / 60;
  const angle = hourToAngle(preciseHour);

  // Store the rotation angle (in radians for calculation)
  const rotationAngle = angle + 90;
  pointer.dataset.angle = rotationAngle;

  // Simple rotation without hover effects
  pointer.style.transform = `rotate(${rotationAngle}deg)`;
}

// Update digital clock
function updateDigitalClock(hours, minutes, seconds) {
  const digitalClock = document.getElementById("digital-clock");
  if (digitalClock) {
    const formattedTime = [
      hours.toString().padStart(2, "0"),
      minutes.toString().padStart(2, "0"),
      seconds.toString().padStart(2, "0"),
    ].join(":");
    digitalClock.textContent = formattedTime;
  }
}

// Update date display
function updateDate(date) {
  const dateDisplay = document.getElementById("date");
  if (dateDisplay) {
    const options = {
      weekday: "long",
      day: "numeric",
      month: "short",
    };
    let formattedDate = date.toLocaleDateString("es-ES", options);
    // Capitalize first letter and format
    formattedDate =
      formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
    dateDisplay.textContent = formattedDate;
  }
}

// Update period label
function updatePeriodLabel(period) {
  const periodLabel = document.getElementById("period-label");
  if (periodLabel) {
    periodLabel.textContent = period.name;
  }
}

// Update progress bar
function updateProgress(hours, minutes) {
  const currentPeriod = getCurrentPeriod(hours);
  const progressFill = document.getElementById("progress-fill");
  const progressText = document.getElementById("progress-text");
  const progressTextOverlay = document.getElementById("progress-text-overlay");

  if (!progressFill || !progressText) return;

  // Calculate total minutes in current period
  const periodDuration = (currentPeriod.end - currentPeriod.start) * 60;

  // Calculate minutes elapsed in current period
  const minutesElapsed = (hours - currentPeriod.start) * 60 + minutes;

  // Calculate percentage
  const percentage = (minutesElapsed / periodDuration) * 100;

  // Update progress bar and text
  progressFill.style.width = `${percentage}%`;
  progressText.textContent = `${Math.round(percentage)}%`;

  // Update overlay text and clip-path for color contrast effect
  if (progressTextOverlay) {
    progressTextOverlay.textContent = `${Math.round(percentage)}%`;
    // Clip from right side: inset(top right bottom left)
    // 100% - percentage = how much to clip from the right
    const clipRight = 100 - percentage;
    progressTextOverlay.style.clipPath = `inset(0 ${clipRight}% 0 0)`;
  }
}

// Main update function
function updateClock() {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  // Get current period
  const currentPeriod = getCurrentPeriod(hours);

  // Update all elements
  updatePeriodLabel(currentPeriod);
  updatePeriodArc(currentPeriod);
  updateTimePointer(hours, minutes);
  updateDigitalClock(hours, minutes, seconds);
  updateProgress(hours, minutes);

  // Update date (only once per minute)
  if (seconds === 0 || !window.dateUpdated) {
    updateDate(now);
    window.dateUpdated = true;
  }
}

// Theme toggle functionality
function initThemeToggle() {
  const themeToggle = document.getElementById("theme-toggle");
  if (!themeToggle) return;

  // Check for saved theme preference or system preference
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
    document.body.classList.add("dark-mode");
  }

  // Toggle theme on click
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

// Initialize clock
function initClock() {
  createHourMarkers();
  initThemeToggle();
  updateClock();
  // Update every second
  setInterval(updateClock, 1000);
}

// Start clock when DOM is loaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initClock);
} else {
  initClock();
}
