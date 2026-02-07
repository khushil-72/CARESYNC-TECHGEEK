/* ================= GLOBAL DATA ================= */
let medicines = JSON.parse(localStorage.getItem("meds")) || [];
let lastDate = localStorage.getItem("lastDate");
let todayStr = new Date().toDateString();

// Daily Reset Logic
if (lastDate !== todayStr) {
    medicines.forEach(m => m.taken = false);
    localStorage.setItem("lastDate", todayStr);
    saveData();
}

function saveData() {
    localStorage.setItem("meds", JSON.stringify(medicines));
}

// Display Date
const dateEl = document.getElementById("currentDate");
if (dateEl) {
    dateEl.innerText = new Date().toLocaleDateString('en-US', { 
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    });
}

/* ================= AUTHENTICATION SYSTEM ================= */

// 1. REGISTRATION LOGIC
const signupForm = document.getElementById("signupForm");
if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const user = document.getElementById("regUser").value.trim().toLowerCase();
        const pass = document.getElementById("regPass").value.trim();
        const role = document.getElementById("regRole").value;

        let users = JSON.parse(localStorage.getItem("users")) || [];

        // Check duplicates
        if (users.find(u => u.username === user)) {
            alert("Username already taken!");
            return;
        }

        // Save new user
        users.push({ username: user, password: pass, role: role });
        localStorage.setItem("users", JSON.stringify(users));

        alert("Account created! Please login.");
        toggleForms(); 
        signupForm.reset();
    });
}

// 2. LOGIN LOGIC
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const user = document.getElementById("loginUser").value.trim().toLowerCase();
        const pass = document.getElementById("loginPass").value.trim();
        const errorMsg = document.getElementById("loginError");

        let users = JSON.parse(localStorage.getItem("users")) || [];
        let foundUser = users.find(u => u.username === user && u.password === pass);

        if (foundUser) {
            loginSuccess(foundUser.role);
        } else if (user === "admin" && pass === "1234") {
            loginSuccess("caregiver");
        } else if (user === "user" && pass === "1234") {
            loginSuccess("elderly");
        } else {
            errorMsg.style.display = "block";
        }
    });
}

function loginSuccess(role) {
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("role", role);
    window.location.href = role === "caregiver" ? "caregiver.html" : "elderly.html";
}

// 3. TOGGLE LOGIN/SIGNUP UI
window.toggleForms = () => {
    const loginBox = document.getElementById("loginBox");
    const signupBox = document.getElementById("signupBox");
    
    if (loginBox.style.display === "none") {
        loginBox.style.display = "block";
        signupBox.style.display = "none";
        signupBox.classList.add("hidden");
    } else {
        loginBox.style.display = "none";
        signupBox.style.display = "block";
        signupBox.classList.remove("hidden");
    }
};

/* ================= LOGOUT ================= */
window.logout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("role");
    window.location.href = "login.html";
};

/* ================= CAREGIVER PAGE ================= */
const medForm = document.getElementById("medForm");
const medList = document.getElementById("medList");
const progressFill = document.getElementById("progressFill");

if (medForm) {
    // Auth Guard
    if(localStorage.getItem("role") !== "caregiver") window.location.href = "login.html";

    medForm.addEventListener("submit", e => {
        e.preventDefault();
        medicines.push({
            name: document.getElementById("name").value,
            dosage: document.getElementById("dosage").value,
            time: document.getElementById("time").value,
            instruction: document.getElementById("instruction").value,
            taken: false
        });
        saveData();
        medForm.reset();
        displayCaregiver();
    });

    function displayCaregiver() {
        medList.innerHTML = "";
        if(medicines.length === 0) medList.innerHTML = "<p style='text-align:center; color:#999'>No medicines added yet.</p>";

        medicines.forEach((m, i) => {
            medList.innerHTML += `
                <li>
                    <div class="med-info">
                        <strong>${m.name}</strong>
                        <div class="med-details">${m.dosage} • 🕒 ${m.time} <br> ${m.instruction}</div>
                    </div>
                    <div>
                        <span class="badge ${m.taken ? 'taken' : 'pending'}">${m.taken ? 'Taken' : 'Pending'}</span>
                        <button class="danger small-btn" onclick="deleteMed(${i})">✕</button>
                    </div>
                </li>
            `;
        });
        updateProgress();
    }

    window.deleteMed = index => {
        if(confirm("Delete this medicine?")) {
            medicines.splice(index, 1);
            saveData();
            displayCaregiver();
        }
    };

    function updateProgress() {
        if (medicines.length === 0) { progressFill.style.width = "0%"; progressFill.innerText = "0%"; return; }
        let taken = medicines.filter(m => m.taken).length;
        let percent = Math.round((taken / medicines.length) * 100);
        progressFill.style.width = `${percent}%`;
        progressFill.innerText = `${percent}%`;
    }

    displayCaregiver();
}

/* ================= ELDERLY PAGE ================= */
const elderlyList = document.getElementById("elderlyList");

if (elderlyList) {
    // Auth Guard
    if(localStorage.getItem("role") !== "elderly") window.location.href = "login.html";

    function displayElderly() {
        elderlyList.innerHTML = "";
        if(medicines.length === 0) elderlyList.innerHTML = "<p style='text-align:center'>No medicines today! 🎉</p>";

        let sortedMeds = medicines.map((m, index) => ({...m, originalIndex: index}))
                                  .sort((a, b) => a.time.localeCompare(b.time));

        sortedMeds.forEach((m) => {
            elderlyList.innerHTML += `
                <li style="border-left-color: ${m.taken ? 'var(--success)' : 'var(--danger)'}">
                    <div class="med-info">
                        <strong>${m.name}</strong>
                        <div class="med-details">Time: ${m.time} <br> ${m.instruction}</div>
                    </div>
                    ${m.taken ? 
                        `<div class="badge taken">✅ Taken</div>` : 
                        `<button onclick="markTaken(${m.originalIndex})">Mark as Taken</button>`
                    }
                </li>
            `;
        });
    }

    window.markTaken = index => {
        medicines[index].taken = true;
        saveData();
        displayElderly();
        alert("Good job! Medicine recorded.");
    };

    displayElderly();
}