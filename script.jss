
// Show today's date
const today = new Date();

document.getElementById("today").textContent =
    today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Money Manager

let allowance = Number(localStorage.getItem("weeklyAllowance")) || 1000;

let expenses = JSON.parse(
    localStorage.getItem("myExpenses") || "[]"
);

const formatMoney = amount =>
    amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

// Find Monday and Sunday of this week
function getWeekDates() {
    const now = new Date();
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);

    const day = monday.getDay();
    monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    return {
        start: monday.toLocaleDateString("en-CA"),
        end: sunday.toLocaleDateString("en-CA")
    };
}

// Save weekly allowance
function saveAllowance() {
    const input = document.getElementById("allowance");
    const value = Number(input.value);

    if (!input.value || !Number.isFinite(value) || value < 0) {
        alert("Please enter a valid allowance.");
        return;
    }

    allowance = value;
    localStorage.setItem("weeklyAllowance", allowance);

    updateMoney();
    alert("Weekly allowance saved!");
}

// Add expense
document.getElementById("expenseForm").addEventListener(
    "submit", function(event) {

        event.preventDefault();

        const reason = document.getElementById("expenseReason").value.trim();
        const amount = Number(document.getElementById("expenseAmount").value);
        const date = document.getElementById("expenseDate").value;

        if (!reason || !date || !Number.isFinite(amount) || amount <= 0) {
            alert("Please enter valid expense details.");
            return;
        }

        expenses.push({
            id: Date.now(),
            reason: reason,
            amount: amount,
            date: date
        });

        localStorage.setItem("myExpenses", JSON.stringify(expenses));

        this.reset();
        document.getElementById("expenseDate").value =
            new Date().toLocaleDateString("en-CA");

        updateMoney();
    }
);

// Delete an expense
function deleteExpense(id) {
    expenses = expenses.filter(item => item.id !== id);

    localStorage.setItem("myExpenses", JSON.stringify(expenses));

    updateMoney();
}

// Update dashboard
function updateMoney() {

    const week = getWeekDates();

    const weeklyExpenses = expenses.filter(item =>
        item.date >= week.start && item.date <= week.end
    );

    const spent = weeklyExpenses.reduce(
        (total, item) => total + item.amount, 0
    );

    const remaining = allowance - spent;

    document.getElementById("allowance").value = allowance;
    document.getElementById("totalBudget").textContent =
        formatMoney(allowance);

    document.getElementById("totalSpent").textContent =
        formatMoney(spent);

    document.getElementById("remaining").textContent =
        formatMoney(remaining);

    const list = document.getElementById("expenseList");
    list.replaceChildren();

    if (weeklyExpenses.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No expenses added yet.";
        list.appendChild(message);
        return;
    }

    weeklyExpenses.slice().reverse().forEach(item => {

        const row = document.createElement("div");
        row.className = "expense-item";

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = item.reason;

        const date = document.createElement("p");
        date.textContent = item.date;

        details.append(name, date);

        const amount = document.createElement("strong");
        amount.textContent = formatMoney(item.amount);

        const remove = document.createElement("button");
        remove.className = "delete-expense";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteExpense(item.id));

        row.append(details, amount, remove);
        list.appendChild(row);
    });
}

// Start the Money Manager
document.getElementById("expenseDate").value =
    new Date().toLocaleDateString("en-CA");

updateMoney();
// Daily Notes
let notes = JSON.parse(localStorage.getItem("dailyNotes")) || [];
let editingNoteId = null;

function saveNote() {
    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();

    if (!title || !content) {
        alert("Please enter both title and note!");
        return;
    }

    if (editingNoteId !== null) {
        const note = notes.find(n => n.id === editingNoteId);
        note.title = title;
        note.content = content;
        editingNoteId = null;
    } else {
        notes.push({
            id: Date.now(),
            title: title,
            content: content,
            date: new Date().toLocaleDateString("en-IN")
        });
    }

    localStorage.setItem("dailyNotes", JSON.stringify(notes));

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";

    document.getElementById("saveNoteBtn").textContent = "+ Save Note";
    document.getElementById("cancelEditBtn").hidden = true;

    renderNotes();
}

function renderNotes() {
    const list = document.getElementById("notesList");
    const search = document.getElementById("searchNotes").value.toLowerCase();

    list.replaceChildren();

    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(search) ||
        note.content.toLowerCase().includes(search)
    );

    if (filteredNotes.length === 0) {
        list.textContent = notes.length === 0
            ? "No notes yet. Start writing! ♡"
            : "No matching notes found.";
        return;
    }

    filteredNotes.forEach(note => {
        const item = document.createElement("div");
        item.className = "note-item";

        const heading = document.createElement("h4");
        heading.textContent = note.title;

        const date = document.createElement("div");
        date.className = "note-date";
        date.textContent = note.date;

        const paragraph = document.createElement("p");
        paragraph.textContent = note.content;

        const actions = document.createElement("div");
        actions.className = "note-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.onclick = () => editNote(note.id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-note";
        deleteButton.onclick = () => deleteNote(note.id);

        actions.append(editButton, deleteButton);
        item.append(heading, date, paragraph, actions);
        list.appendChild(item);
    });
}

function editNote(id) {
    const note = notes.find(n => n.id === id);

    document.getElementById("noteTitle").value = note.title;
    document.getElementById("noteContent").value = note.content;

    editingNoteId = id;
    document.getElementById("saveNoteBtn").textContent = "Update Note";
    document.getElementById("cancelEditBtn").hidden = false;
}

function deleteNote(id) {
    if (!confirm("Are you sure you want to delete this note?")) return;

    notes = notes.filter(note => note.id !== id);
    localStorage.setItem("dailyNotes", JSON.stringify(notes));
    renderNotes();
}

function cancelEdit() {
    editingNoteId = null;
    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";
    document.getElementById("saveNoteBtn").textContent = "+ Save Note";
    document.getElementById("cancelEditBtn").hidden = true;
}

document.getElementById("searchNotes").addEventListener("input", renderNotes);

renderNotes();

// Tamil Calendar
function updateTamilCalendar() {
    const today = new Date();

    // English date
    document.getElementById("englishDate").textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    // Tamil date using Tamil calendar locale
    const tamilDate = new Intl.DateTimeFormat("ta-IN-u-ca-indian", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(today);

    document.getElementById("tamilDate").textContent = tamilDate;

    document.getElementById("tamilMonth").textContent =
        "தமிழ் நாட்காட்டி";

    // Special days
    const specialDays = [
        "🌕 பௌர்ணமி (Pournami)",
        "🌑 அமாவாசை (Amavasai)",
        "🪔 கிருத்திகை (Kiruthigai)",
        "🌸 ஏகாதசி (Ekadashi)",
        "🙏 பிரதோஷம் (Pradosham)"
    ];

    const list = document.getElementById("specialDaysList");
    list.replaceChildren();

    specialDays.forEach(day => {
        const li = document.createElement("li");
        li.textContent = day;
        list.appendChild(li);
    });
}

updateTamilCalendar();

// Exam & Study Planner
let exams = JSON.parse(localStorage.getItem("myExams")) || [];

function addExam() {
    const name = document.getElementById("examName").value.trim();
    const subject = document.getElementById("examSubject").value.trim();
    const date = document.getElementById("examDate").value;
    const topicsText = document.getElementById("examTopics").value.trim();

    if (!name || !subject || !date) {
        alert("Please enter exam name, subject and date!");
        return;
    }

    const topics = topicsText
        ? topicsText.split("\n").map(topic => ({
            name: topic.trim(),
            completed: false
        })).filter(topic => topic.name)
        : [];

    exams.push({
        id: Date.now(),
        name,
        subject,
        date,
        topics
    });

    localStorage.setItem("myExams", JSON.stringify(exams));

    document.getElementById("examName").value = "";
    document.getElementById("examSubject").value = "";
    document.getElementById("examDate").value = "";
    document.getElementById("examTopics").value = "";

    renderExams();
}

function renderExams() {
    const list = document.getElementById("examList");
    list.replaceChildren();

    if (exams.length === 0) {
        list.textContent = "No exams added yet.";
        return;
    }

    exams.forEach(exam => {
        const item = document.createElement("div");
        item.className = "exam-item";

        const heading = document.createElement("h4");
        heading.textContent = exam.name;

        const subject = document.createElement("p");
        subject.textContent = "Subject: " + exam.subject;

        const examDate = new Date(exam.date + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const daysLeft = Math.ceil(
            (examDate - today) / (1000 * 60 * 60 * 24)
        );

        const remaining = document.createElement("p");
        remaining.textContent = daysLeft < 0
            ? "Exam date has passed"
            : daysLeft === 0
                ? "Exam is today!"
                : daysLeft + " days remaining";

        const dateText = document.createElement("p");
        dateText.textContent = "Date: " + examDate.toLocaleDateString("en-IN");

        const topicList = document.createElement("ul");

        exam.topics.forEach((topic, index) => {
            const li = document.createElement("li");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = topic.completed;

            checkbox.addEventListener("change", () => {
                exams.find(e => e.id === exam.id)
                    .topics[index].completed = checkbox.checked;

                localStorage.setItem("myExams", JSON.stringify(exams));
                renderExams();
            });

            li.append(checkbox, document.createTextNode(topic.name));
            topicList.appendChild(li);
        });

        const progress = document.createElement("p");
        const completed = exam.topics.filter(t => t.completed).length;
        progress.textContent =
            "Topics completed: " + completed + " / " + exam.topics.length;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Exam";

        deleteButton.onclick = () => {
            if (confirm("Delete this exam?")) {
                exams = exams.filter(e => e.id !== exam.id);
                localStorage.setItem("myExams", JSON.stringify(exams));
                renderExams();
            }
        };

        item.append(
            heading,
            subject,
            dateText,
            remaining,
            topicList,
            progress,
            deleteButton
        );

        list.appendChild(item);
    });
}

renderExams();

// Screen Time & Focus Tracker

let appUsage = JSON.parse(localStorage.getItem("appUsage")) || [];

function addAppUsage() {
    const name = document.getElementById("appName").value.trim();
    const minutes = Number(document.getElementById("appMinutes").value);

    if (!name || !Number.isInteger(minutes) || minutes <= 0) {
        alert("Please enter a valid app name and usage time!");
        return;
    }

    appUsage.push({
        id: Date.now(),
        name: name,
        minutes: minutes,
        date: new Date().toLocaleDateString("en-IN")
    });

    localStorage.setItem("appUsage", JSON.stringify(appUsage));

    document.getElementById("appName").value = "";
    document.getElementById("appMinutes").value = "";

    renderAppUsage();
}

function renderAppUsage() {
    const list = document.getElementById("appUsageList");
    list.replaceChildren();

    const today = new Date().toLocaleDateString("en-IN");

    const todayUsage = appUsage.filter(app => app.date === today);

    const total = todayUsage.reduce(
        (sum, app) => sum + app.minutes, 0
    );

    document.getElementById("totalScreenTime").textContent =
        total + " min";

    if (todayUsage.length === 0) {
        list.textContent = "No usage recorded yet.";
        return;
    }

    todayUsage.forEach(app => {
        const item = document.createElement("div");
        item.className = "app-usage-item";

        const info = document.createElement("span");
        info.textContent = app.name + " — " + app.minutes + " min";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.onclick = () => {
            appUsage = appUsage.filter(a => a.id !== app.id);
            localStorage.setItem("appUsage", JSON.stringify(appUsage));
            renderAppUsage();
        };

        item.append(info, deleteButton);
        list.appendChild(item);
    });
}

renderAppUsage();


// Focus Timer

let focusSeconds = 25 * 60;
let focusInterval = null;

function updateFocusDisplay() {
    const minutes = Math.floor(focusSeconds / 60);
    const seconds = focusSeconds % 60;

    document.getElementById("timerDisplay").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function startFocusTimer() {
    if (focusInterval !== null) return;

    const inputMinutes = Number(
        document.getElementById("focusMinutes").value
    );

    if (!Number.isInteger(inputMinutes) ||
        inputMinutes < 1 || inputMinutes > 180) {
        alert("Enter a focus time between 1 and 180 minutes.");
        return;
    }

    if (focusSeconds <= 0) {
        focusSeconds = inputMinutes * 60;
        updateFocusDisplay();
    }

    focusInterval = setInterval(() => {
        if (focusSeconds > 0) {
            focusSeconds--;
            updateFocusDisplay();
        }

        if (focusSeconds === 0) {
            clearInterval(focusInterval);
            focusInterval = null;
            alert("Focus session completed! Great work!");
        }
    }, 1000);
}

function pauseFocusTimer() {
    clearInterval(focusInterval);
    focusInterval = null;
}

function resetFocusTimer() {
    clearInterval(focusInterval);
    focusInterval = null;

    const inputMinutes = Number(
        document.getElementById("focusMinutes").value
    );

    if (!Number.isInteger(inputMinutes) ||
        inputMinutes < 1 || inputMinutes > 180) {
        alert("Enter a focus time between 1 and 180 minutes.");
        return;
    }

    focusSeconds = inputMinutes * 60;
    updateFocusDisplay();
}

updateFocusDisplay();

// Travel Tracker

let journeys = JSON.parse(localStorage.getItem("myJourneys")) || [];
let travelPhotoURLs = [];

// Store photos in browser database
function openTravelDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("MyPersonalAppDB", 1);

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains("travelPhotos")) {
                db.createObjectStore("travelPhotos");
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function saveTravelPhoto(id, file) {
    const db = await openTravelDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("travelPhotos", "readwrite");
        transaction.objectStore("travelPhotos").put(file, id);

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

async function getTravelPhoto(id) {
    const db = await openTravelDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("travelPhotos", "readonly");
        const request = transaction.objectStore("travelPhotos").get(id);

        request.onsuccess = () => {
            db.close();
            resolve(request.result);
        };

        request.onerror = () => {
            db.close();
            reject(request.error);
        };
    });
}

async function deleteTravelPhoto(id) {
    const db = await openTravelDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("travelPhotos", "readwrite");
        transaction.objectStore("travelPhotos").delete(id);

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

// Add Journey
async function addTravel() {
    const from = document.getElementById("travelFrom").value.trim();
    const to = document.getElementById("travelTo").value.trim();
    const date = document.getElementById("travelDate").value;
    const purpose = document.getElementById("travelPurpose").value.trim();
    const mode = document.getElementById("travelMode").value;
    const memory = document.getElementById("travelMemory").value.trim();
    const photo = document.getElementById("travelPhoto").files[0];

    if (!from || !to || !date || !purpose || !mode) {
        alert("Please fill in all journey details!");
        return;
    }

    if (photo && !photo.type.startsWith("image/")) {
        alert("Please select an image file.");
        return;
    }

    const journey = {
        id: Date.now(),
        from,
        to,
        date,
        purpose,
        mode,
        memory,
        hasPhoto: Boolean(photo)
    };

    try {
        if (photo) {
            await saveTravelPhoto(journey.id, photo);
        }

        journeys.push(journey);
        localStorage.setItem("myJourneys", JSON.stringify(journeys));

        document.getElementById("travelFrom").value = "";
        document.getElementById("travelTo").value = "";
        document.getElementById("travelDate").value = "";
        document.getElementById("travelPurpose").value = "";
        document.getElementById("travelMode").value = "";
        document.getElementById("travelMemory").value = "";
        document.getElementById("travelPhoto").value = "";

        renderTravel();
    } catch (error) {
        alert("Unable to save this journey. Please try again.");
        console.error(error);
    }
}

// Display Journeys
async function renderTravel() {
    const list = document.getElementById("travelList");
    list.replaceChildren();

    travelPhotoURLs.forEach(url => URL.revokeObjectURL(url));
    travelPhotoURLs = [];

    if (journeys.length === 0) {
        list.textContent = "No journeys added yet.";
        return;
    }

    const sortedJourneys = [...journeys].sort(
        (a, b) => b.date.localeCompare(a.date)
    );

    for (const journey of sortedJourneys) {
        const item = document.createElement("div");
        item.className = "travel-item";

        const heading = document.createElement("h4");
        heading.textContent = journey.from + " → " + journey.to;

        const date = document.createElement("p");
        date.textContent = "Date: " + journey.date;

        const purpose = document.createElement("p");
        purpose.textContent = "Purpose: " + journey.purpose;

        const mode = document.createElement("p");
        mode.textContent = "Transport: " + journey.mode;

        const memory = document.createElement("p");
        memory.textContent = "Memory: " + (journey.memory || "No memory added.");

        item.append(heading, date, purpose, mode, memory);

        if (journey.hasPhoto) {
            try {
                const photo = await getTravelPhoto(journey.id);

                if (photo) {
                    const img = document.createElement("img");
                    const imageURL = URL.createObjectURL(photo);

                    travelPhotoURLs.push(imageURL);
                    img.src = imageURL;
                    img.alt = "Travel memory";

                    item.appendChild(img);
                }
            } catch (error) {
                console.error("Unable to load travel photo:", error);
            }
        }

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Journey";

        deleteButton.onclick = async () => {
            if (confirm("Delete this journey?")) {
                try {
                    if (journey.hasPhoto) {
                        await deleteTravelPhoto(journey.id);
                    }

                    journeys = journeys.filter(
                        j => j.id !== journey.id
                    );

                    localStorage.setItem(
                        "myJourneys",
                        JSON.stringify(journeys)
                    );

                    renderTravel();
                } catch (error) {
                    alert("Unable to delete journey.");
                    console.error(error);
                }
            }
        };

        item.appendChild(deleteButton);
        list.appendChild(item);
    }
}

renderTravel();
