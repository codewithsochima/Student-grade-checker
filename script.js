// Student Grade Tracker script
let students = [];
let nextId = 1;

// Get elements from the HTML
const nameInput = document.getElementById("studentName");
const gradeInput = document.getElementById("studentGrade");
const studentBody = document.getElementById("studentBody");
const avgDisplay = document.getElementById("avgDisplay");
const countDisplay = document.getElementById("countDisplay");
const avgBar = document.getElementById("avgBar");
const errorMsg = document.getElementById("errorMsg");

// Load data when the page starts
function init() {
  const saved = localStorage.getItem("sgt_students");
  const savedId = localStorage.getItem("sgt_nextId");

  if (saved !== null) {
    students = JSON.parse(saved);

    if (savedId !== null) {
      nextId = parseInt(savedId, 10);
    } else {
      nextId = students.length + 1;
    }

    // Loop through and show all saved students
    for (let i = 0; i < students.length; i++) {
      renderRow(students[i]);
    }
    updateStats();
  }
}

// Save data to local storage
function persist() {
  localStorage.setItem("sgt_students", JSON.stringify(students));
  localStorage.setItem("sgt_nextId", nextId);
}

// Function to add a new student
function addStudent() {
  clearError();

  const name = nameInput.value.trim();
  const grade = parseFloat(gradeInput.value);

  // Validation checks
  if (name === "") {
    showError("Please insert full name.");
    nameInput.focus();
    return;
  }

  if (name.indexOf(" ") === -1) {
    showError("Please insert full name — first name and surname required.");
    nameInput.focus();
    return;
  }

  if (gradeInput.value === "" || isNaN(grade) || grade < 0 || grade > 100) {
    showError("Grade must be a number between 0 and 100.");
    gradeInput.focus();
    return;
  }

  // Create the student object
  const student = {
    id: nextId,
    name: name,
    grade: grade,
  };
  nextId = nextId + 1;

  students.push(student);

  // Update the table and stats
  removeEmptyRow();
  renderRow(student);
  updateStats();
  persist();

  // Clear the inputs
  nameInput.value = "";
  gradeInput.value = "";
  nameInput.focus();
}

// Create a new row in the table
function renderRow(student) {
  const avg = calcAverage();

  let isTop = false;
  if (student.grade > avg && students.length > 0) {
    isTop = true;
  }

  let rowNum = 0;
  for (let i = 0; i < students.length; i++) {
    if (students[i].id === student.id) {
      rowNum = i + 1;
      break;
    }
  }

  const tr = document.createElement("tr");
  tr.id = "row-" + student.id;
  tr.setAttribute("data-grade", student.grade);

  let badgeClass = "";
  let badgeText = "";
  if (isTop === true) {
    badgeClass = "badge-above";
    badgeText = "▲ Above Avg";
  } else {
    badgeClass = "badge-below";
    badgeText = "— Below Avg";
  }

  // Build the HTML string
  let htmlString = "";
  htmlString += "<td>" + rowNum + "</td>";
  htmlString += "<td>" + escHtml(student.name) + "</td>";
  htmlString += "<td class='grade-cell'>" + student.grade + "</td>";
  htmlString +=
    "<td><span class='badge " + badgeClass + "'>" + badgeText + "</span></td>";
  htmlString +=
    "<td><button class='del-btn' onclick='deleteStudent(" +
    student.id +
    ")'>Delete</button></td>";

  tr.innerHTML = htmlString;
  studentBody.appendChild(tr);
}

// Function to delete a student
function deleteStudent(id) {
  // Manual loop to filter the array
  const newStudents = [];
  for (let i = 0; i < students.length; i++) {
    if (students[i].id !== id) {
      newStudents.push(students[i]);
    }
  }
  students = newStudents;

  // Remove the row from the page
  const row = document.getElementById("row-" + id);
  if (row !== null) {
    row.remove();
  }

  if (students.length === 0) {
    showEmptyRow();
  }

  updateStats();
  persist();
  refreshAllRows();
}

// Refresh numbers and badges for all rows
function refreshAllRows() {
  const avg = calcAverage();

  for (let i = 0; i < students.length; i++) {
    const student = students[i];
    const tr = document.getElementById("row-" + student.id);

    if (tr !== null) {
      let isTop = false;
      if (student.grade > avg && students.length > 0) {
        isTop = true;
      }

      tr.cells[0].textContent = i + 1;

      const badge = tr.querySelector(".badge");
      if (isTop === true) {
        badge.className = "badge badge-above";
        badge.textContent = "▲ Above Avg";
      } else {
        badge.className = "badge badge-below";
        badge.textContent = "— Below Avg";
      }
    }
  }
}

// Calculate the grade average
function calcAverage() {
  if (students.length === 0) {
    return 0;
  }

  let sum = 0;
  for (let i = 0; i < students.length; i++) {
    sum = sum + students[i].grade;
  }

  return sum / students.length;
}

// Update the statistics display
function updateStats() {
  const avg = calcAverage();

  if (students.length > 0) {
    avgDisplay.textContent = avg.toFixed(1);
    avgBar.style.width = avg + "%";
  } else {
    avgDisplay.textContent = "—";
    avgBar.style.width = "0%";
  }

  countDisplay.textContent = students.length;
  refreshAllRows();
}

// Show a message if the table is empty
function showEmptyRow() {
  const tr = document.createElement("tr");
  tr.id = "emptyRow";
  tr.innerHTML =
    "<td colspan='5' class='empty-state'>No students yet. Add one above!</td>";
  studentBody.appendChild(tr);
}

// Remove the empty message
function removeEmptyRow() {
  const empty = document.getElementById("emptyRow");
  if (empty !== null) {
    empty.remove();
  }
}

// Show error messages
function showError(msg) {
  errorMsg.textContent = msg;
}

// Clear error messages
function clearError() {
  errorMsg.textContent = "";
}

// Security function to prevent bad HTML input
function escHtml(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// Event listeners for the Enter key
nameInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    addStudent();
  }
});

gradeInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    addStudent();
  }
});

// Run the init function on load
init();
