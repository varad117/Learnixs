let timetableSet = false;

// Load modular page into #main-content
function loadPage(page, el) {
  if (!timetableSet && page !== 'home.html' && page !== 'timetable.html') {
    alert("Please set your timetable first.");
    return;
  }

  fetch(page)
    .then(res => {
      if (!res.ok) throw new Error(`Failed to load ${page}`);
      return res.text();
    })
    .then(html => {
      document.getElementById('main-content').innerHTML = html;

      // Highlight active tab
      document.querySelectorAll('.sidebar a').forEach(link => link.classList.remove('active-tab'));
      if (el) el.classList.add('active-tab');
    })
    .catch(err => {
      console.error("Error loading page:", err);
      document.getElementById('main-content').innerHTML = `<div class="section"><p style="color:red;">Error loading ${page}</p></div>`;
    });
}

// Unlock all sections after Finalize Plan
function markTimetableSet() {
  timetableSet = true;
}

// Subject list by class
const subjectsByClass = {
  "10": ["Mathematics", "Science", "History", "Geography", "Civics"],
  "9": ["Mathematics", "Science", "History", "Geography", "Civics"]
};

// Load subject input blocks
function loadSubjects() {
  const classLevel = document.getElementById('classLevel').value;
  const container = document.getElementById('subjectGoals');
  const finalizeBtn = document.getElementById('finalizeBtn');
  container.innerHTML = '';
  finalizeBtn.style.display = 'none';

  if (!classLevel) {
    container.innerHTML = '<p style="color:red;">Please select a class first.</p>';
    return;
  }

  const subjects = subjectsByClass[classLevel];
  subjects.forEach(subject => {
    container.innerHTML += `
      <div class="subject-block">
        <strong style="font-size:1.2rem; color:#4f46e5;">${subject}</strong>
        <label for="${subject}-chapter">📘 Chapter Name:</label>
        <input type="text" id="${subject}-chapter" placeholder="Enter chapter name for ${subject}" />
        <label for="${subject}-goal">🎯 Weekly Goal:</label>
        <input type="text" id="${subject}-goal" placeholder="What to cover in ${subject} this week" />
      </div>
    `;
  });

  finalizeBtn.style.display = 'block';
}

// Generate weekly plan preview
function generateWeeklyPlan() {
  const classLevel = document.getElementById('classLevel').value;
  const output = document.getElementById('timetablePreview');
  output.innerHTML = '';

  if (!classLevel) {
    output.innerHTML = '<p style="color:red;">Please select a class.</p>';
    return;
  }

  const subjects = subjectsByClass[classLevel];
  const plan = [];

  subjects.forEach(subject => {
    const goal = document.getElementById(`${subject}-goal`).value.trim();
    const chapter = document.getElementById(`${subject}-chapter`).value.trim();
    if (!chapter && !goal) return;

    plan.push(`<li><strong>${subject}:</strong> ${chapter} (${goal})</li>`);
  });

  output.innerHTML = `
    <h3 style="margin-top:30px; font-family:'Roboto Slab', serif; color:#4f46e5;">
      ✅ Your Weekly Focus
    </h3>
    <ul>${plan.join('')}</ul>
  `;

  setTimeout(() => {
    markTimetableSet();
  }, 300);
}

// AI-powered study plan (simulated)
function generateSmartPlan() {
  const subject = document.getElementById('subject').value.trim();
  const chapter = document.getElementById('chapter').value.trim();
  const goal = document.getElementById('goal').value.trim();
  const output = document.getElementById('aiPlan');

  if (!subject || !chapter || !goal) {
    output.innerHTML = '<p style="color:red;">Please fill all fields.</p>';
    return;
  }

  output.innerHTML = '<p>⏳ Generating your personalized study plan...</p>';

  // Simulated response — replace with real API call next week
  setTimeout(() => {
    output.innerHTML = `
      <div class="study-card">
        <strong>📘 Topic:</strong> Solving equations with variables on both sides<br>
        <strong>⚠️ Difficulty:</strong> High<br>
        <strong>⏱️ Time:</strong> 45 minutes<br>
        <strong>🧠 Strategy:</strong> Use visual examples and practice 5 problems
      </div>
      <div class="study-card">
        <strong>📘 Topic:</strong> Word problems involving equations<br>
        <strong>⚠️ Difficulty:</strong> Medium<br>
        <strong>⏱️ Time:</strong> 30 minutes<br>
        <strong>🧠 Strategy:</strong> Break down each word problem into steps
      </div>
    `;
  }, 1000);
}

window.onload = () => loadPage('home.html');