// ================= SAMPLE DATA =================

// department name : colour class in style.css
const departments = {
    "Cardiology": "cardio",
    "Neurology": "neuro",
    "Pediatrics": "pedia",
    "Orthopedics": "ortho",
    "Dermatology": "derma",
    "General Medicine": "general"
};

const services = [
    ["fa-heart-pulse", "ECG", "Heart rhythm test"],
    ["fa-x-ray", "X-Ray", "Bone and chest imaging"],
    ["fa-flask-vial", "Laboratory", "Blood and urine tests"],
    ["fa-syringe", "Vaccination", "For children and adults"],
    ["fa-pills", "Pharmacy", "Medicines inside the hospital"],
    ["fa-truck-medical", "Ambulance", "Emergency transport"]
];

const statuses = ["Pending", "Confirmed", "Completed", "Cancelled"];

// Date as "2026-08-04", in local time
function iso(date) {
    const two = n => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

const today = () => iso(new Date());

function daysFromToday(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return iso(date);
}

function sampleData() {
    const doctor = (id, name, title, department, fee, rating, image, status) =>
        ({ id, name, title, department, fee, rating, image, status });
    const patient = (id, name, age, gender, phone) =>
        ({ id, name, age, gender, phone });
    const visit = (id, patient, doctor, day, time, status, paid) =>
        ({ id, patient, doctor, date: daysFromToday(day), time, status, paid });

    return {
        admin: "Ibad Hassan",
        doctors: [
            doctor(1, "Dr. Sarah Khan", "Cardiologist", "Cardiology", 80, "4.9 (256)", "download (8).jpeg", "Available"),
            doctor(2, "Dr. Ahmed Malik", "Neurologist", "Neurology", 90, "4.8 (198)", "doc1.png", "Available"),
            doctor(3, "Dr. Fatima Noor", "Pediatrician", "Pediatrics", 60, "4.9 (210)", "images.jpeg", "Busy"),
            doctor(4, "Dr. Usman Tariq", "Orthopedic Surgeon", "Orthopedics", 100, "4.7 (165)", "doc2.png", "Available")
        ],
        patients: [
            patient(1, "Usman Tariq", 34, "Male", "0300 0000001"),
            patient(2, "Ayesha Malik", 27, "Female", "0300 0000002"),
            patient(3, "Bilal Ahmad", 8, "Male", "0300 0000003"),
            patient(4, "Zainab Ali", 45, "Female", "0300 0000004"),
            patient(5, "Hira Shah", 31, "Female", "0300 0000005"),
            patient(6, "Omar Farooq", 52, "Male", "0300 0000006")
        ],
        appointments: [
            visit(1, 5, 1, -2, "09:30", "Completed", true),
            visit(2, 6, 4, -1, "12:00", "Completed", true),
            visit(3, 1, 1, 0, "10:00", "Confirmed", true),
            visit(4, 2, 2, 0, "11:30", "Pending", false),
            visit(5, 3, 3, 1, "13:00", "Confirmed", false),
            visit(6, 4, 4, 1, "15:30", "Cancelled", false),
            visit(7, 6, 1, 3, "10:30", "Pending", false),
            visit(8, 5, 2, 5, "14:00", "Pending", false)
        ]
    };
}


// ================= SAVE AND LOAD (in this browser) =================

let data;

try {
    data = JSON.parse(localStorage.getItem("medicare")) || sampleData();
} catch {
    data = sampleData();
}

function save() {
    try {
        localStorage.setItem("medicare", JSON.stringify(data));
    } catch {
        toast("Could not save in this browser");
    }
    render();
}


// ================= HELPERS =================

const $ = id => document.getElementById(id);
const byId = (list, id) => list.find(item => item.id === Number(id));
const nextId = list => Math.max(0, ...list.map(item => item.id)) + 1;
const money = amount => "$" + amount.toLocaleString("en-US");
const code = patient => "#PT-" + String(patient.id).padStart(4, "0");

const doctorOf = visit => byId(data.doctors, visit.doctor);
const patientOf = visit => byId(data.patients, visit.patient);

// Makes typed text safe to show on the page
const esc = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const showDate = date => new Date(date + "T00:00").toLocaleDateString("en-US",
    { month: "short", day: "2-digit", year: "numeric" });

const showTime = time => new Date("2000-01-01T" + time).toLocaleTimeString("en-US",
    { hour: "2-digit", minute: "2-digit" });

const sorted = list => [...list].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time));

const upcoming = () => sorted(data.appointments.filter(a => a.date >= today()));
const pending = () => sorted(data.appointments.filter(a => a.status === "Pending"));
const bills = () => sorted(data.appointments.filter(a => a.status !== "Cancelled"));
const total = list => list.reduce((sum, a) => sum + doctorOf(a).fee, 0);

let toastTimer;

function toast(text) {
    $("toast").textContent = text;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2500);
}


// ================= SMALL PARTS OF A PAGE =================

const statusTag = text =>
    `<span class="status ${text.toLowerCase()}">${text}</span>`;

const departmentTag = name =>
    `<span class="department ${departments[name]}">${name}</span>`;

const addButton = (action, text) =>
    `<button class="main-btn" data-action="${action}"><i class="fa-solid fa-plus"></i> ${text}</button>`;

const heading = (title, text, button = "") => `
    <div class="dash">
        <div class="dash-text"><h3>${title}</h3><p class="p1">${text}</p></div>
        ${button}
    </div>`;

const box = content =>
    `<div class="page"><div class="table-box">${content}</div></div>`;

const boxTitle = (title, link = "") =>
    `<div class="table-header"><h3>${title}</h3>${link}</div>`;

function table(columns, rows, emptyText = "Nothing here yet.") {
    if (!rows.length) return `<p class="empty">${emptyText}</p>`;
    return `
        <div class="table-scroll"><table>
            <thead><tr>${columns.map(c => `<th>${c}</th>`).join("")}</tr></thead>
            <tbody>${rows.join("")}</tbody>
        </table></div>`;
}

const card = (number, icon, title, value, note) => `
    <div class="card">
        <div class="icon${number}"><i class="${icon}"></i></div>
        <p class="para1">${title}</p>
        <p class="para2">${value}</p>
        <p class="para3">${note}</p>
    </div>`;

const editDots = (action, id, label) => `
    <button class="dots" data-action="${action}" data-id="${id}" aria-label="${label}">
        <i class="fa-solid fa-ellipsis-vertical"></i>
    </button>`;

const patientCell = patient => `
    <div class="patient">
        <img src="./images/patient${patient.gender === "Female" ? 2 : 1}.png" alt="">
        <div><h4>${esc(patient.name)}</h4><span>${code(patient)}</span></div>
    </div>`;

const doctorCell = (doctor, text) =>
    `<h4>${esc(doctor.name)}</h4><span>${esc(text)}</span>`;

const dateCell = visit =>
    `<h4>${showDate(visit.date)}</h4><span>${showTime(visit.time)}</span>`;

const appointmentTable = (list, emptyText = "No appointments here.") => table(
    ["Patient", "Doctor", "Department", "Date & Time", "Status", ""],
    list.map(a => `<tr>
        <td>${patientCell(patientOf(a))}</td>
        <td>${doctorCell(doctorOf(a), doctorOf(a).title)}</td>
        <td>${departmentTag(doctorOf(a).department)}</td>
        <td>${dateCell(a)}</td>
        <td>${statusTag(a.status)}</td>
        <td>${editDots("edit-appointment", a.id, "Edit appointment")}</td>
    </tr>`),
    emptyText
);

const patientTable = list => table(
    ["Patient", "Age", "Gender", "Phone", "Visits", ""],
    list.map(p => `<tr>
        <td>${patientCell(p)}</td>
        <td>${p.age}</td>
        <td>${p.gender}</td>
        <td>${esc(p.phone)}</td>
        <td>${data.appointments.filter(a => a.patient === p.id).length}</td>
        <td>${editDots("edit-patient", p.id, "Edit patient")}</td>
    </tr>`),
    "No patients yet."
);

const doctorRow = doctor => `
    <div class="doctor">
        <div class="doctor-info">
            ${doctor.image
                ? `<img src="./images/${esc(doctor.image)}" alt="">`
                : `<i class="fa-solid fa-user-doctor avatar"></i>`}
            <div><h4>${esc(doctor.name)}</h4><p>${esc(doctor.title)}</p></div>
        </div>
        <div class="doctor-right">
            <span class="rating"><i class="fa-solid fa-star"></i> ${doctor.rating || "New"}</span>
            <span class="${doctor.status.toLowerCase()}">${doctor.status}</span>
            <button data-action="edit-doctor" data-id="${doctor.id}" aria-label="Edit doctor"><i class="fa-solid fa-pen"></i></button>
            <button data-action="book-doctor" data-id="${doctor.id}" aria-label="Book appointment"><i class="fa-regular fa-calendar"></i></button>
        </div>
    </div>`;


// ================= PAGES =================

let filter = "All";
const month = new Date();
month.setDate(1);

const pages = {

    dashboard() {
        const visitsToday = data.appointments.filter(a => a.date === today()).length;
        const free = data.doctors.filter(d => d.status === "Available").length;
        const paid = bills().filter(a => a.paid);
        const unpaid = bills().filter(a => !a.paid);
        const date = new Date().toLocaleDateString("en-GB",
            { weekday: "long", day: "2-digit", month: "long", year: "numeric" });

        return `
        ${heading(`Welcome back, ${esc(data.admin)} 👋`, "Here's what's happening with your hospital today.",
            `<a class="calendar-text" href="#calendar"><i class="fa-regular fa-calendar"></i><span>${date}</span></a>`)}
        <div class="card1">
            ${card(1, "fa-regular fa-calendar", "Total Appointments", data.appointments.length, `<span>${visitsToday}</span> today`)}
            ${card(2, "fa-regular fa-user", "Total Patients", data.patients.length, `<span>${pending().length}</span> bookings pending`)}
            ${card(3, "fa-solid fa-user-doctor", "Total Doctors", data.doctors.length, `<span>${free}</span> available`)}
            ${card(4, "fa-solid fa-dollar-sign", "Total Revenue", money(total(paid)), `<span>${money(total(unpaid))}</span> unpaid`)}
        </div>
        <div class="appointment-doctor-row">
            <div class="table-box">
                ${boxTitle("Upcoming Appointments", `<a href="#appointments">View All</a>`)}
                ${appointmentTable(upcoming().slice(0, 4), "No upcoming appointments.")}
            </div>
            <div class="doctor-card">
                <div class="doctor-header"><h3>Doctors</h3><a href="#doctors">View All</a></div>
                ${data.doctors.slice(0, 4).map(doctorRow).join("")}
                <button class="add-doctor" data-action="add-doctor">Add New Doctor <i class="fa-solid fa-plus"></i></button>
            </div>
        </div>`;
    },

    appointments() {
        const list = sorted(data.appointments).filter(a => filter === "All" || a.status === filter);
        const buttons = ["All", ...statuses].map(s =>
            `<button data-action="filter" data-id="${s}" class="${s === filter ? "on" : ""}">${s}</button>`);

        return heading("Appointments", "All past and upcoming visits.", addButton("add-appointment", "New Appointment")) +
            `<div class="filters">${buttons.join("")}</div>` +
            box(appointmentTable(list));
    },

    calendar() {
        const year = month.getFullYear();
        const number = month.getMonth();
        const days = new Date(year, number + 1, 0).getDate();
        const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        let cells = "<div></div>".repeat(month.getDay());

        for (let day = 1; day <= days; day++) {
            const date = iso(new Date(year, number, day));
            const visits = sorted(data.appointments.filter(a => a.date === date && a.status !== "Cancelled"));

            cells += `<div class="day ${date === today() ? "today" : ""}"><b>${day}</b>
                ${visits.map(a => `
                    <button class="visit ${a.status.toLowerCase()}" data-action="edit-appointment" data-id="${a.id}"
                        aria-label="${showTime(a.time)} ${esc(patientOf(a).name)}">
                        ${showTime(a.time)}<span> ${esc(patientOf(a).name)}</span>
                    </button>`).join("")}
            </div>`;
        }

        return heading("Calendar", "Click a visit to open it.", addButton("add-appointment", "New Appointment")) + box(`
            <div class="table-header">
                <button class="arrow" data-action="month" data-id="-1" aria-label="Previous month"><i class="fa-solid fa-angle-left"></i></button>
                <h3>${month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3>
                <button class="arrow" data-action="month" data-id="1" aria-label="Next month"><i class="fa-solid fa-angle-right"></i></button>
            </div>
            <div class="month">${weekDays.map(d => `<div class="week">${d}</div>`).join("")}${cells}</div>`);
    },

    bookings() {
        const rows = pending().map(a => `<tr>
            <td>${patientCell(patientOf(a))}</td>
            <td>${doctorCell(doctorOf(a), doctorOf(a).title)}</td>
            <td>${dateCell(a)}</td>
            <td class="actions">
                <button class="yes" data-action="confirm" data-id="${a.id}">Confirm</button>
                <button class="no" data-action="cancel" data-id="${a.id}">Cancel</button>
            </td>
        </tr>`);

        return heading("Bookings", "Visits waiting for your confirmation.") +
            box(table(["Patient", "Doctor", "Date & Time", ""], rows, "No bookings are waiting."));
    },

    doctors() {
        return heading("Doctors", "Edit a doctor or book a visit.", addButton("add-doctor", "Add Doctor")) +
            `<div class="page"><div class="doctor-card">
                ${data.doctors.map(doctorRow).join("") || `<p class="empty">No doctors yet.</p>`}
            </div></div>`;
    },

    patients() {
        return heading("Patients", "Everyone registered at the hospital.", addButton("add-patient", "Add Patient")) +
            box(patientTable(data.patients));
    },

    departments() {
        const rows = Object.keys(departments).map(name => {
            const doctors = data.doctors.filter(d => d.department === name);
            const visits = data.appointments.filter(a => doctorOf(a).department === name);
            return `<tr>
                <td>${departmentTag(name)}</td>
                <td>${doctors.map(d => esc(d.name)).join(", ") || "No doctor yet"}</td>
                <td>${visits.length}</td>
            </tr>`;
        });

        return heading("Departments", "Who works where.") +
            box(table(["Department", "Doctors", "Appointments"], rows));
    },

    services() {
        return heading("Services", "What the hospital offers.") +
            `<div class="services">${services.map(([icon, name, text]) => `
                <div class="card">
                    <div class="icon1"><i class="fa-solid ${icon}"></i></div>
                    <p class="para2">${name}</p>
                    <p class="para1">${text}</p>
                </div>`).join("")}</div>`;
    },

    billing() {
        const rows = bills().map(a => `<tr>
            <td>${patientCell(patientOf(a))}</td>
            <td>${doctorCell(doctorOf(a), showDate(a.date))}</td>
            <td><h4>${money(doctorOf(a).fee)}</h4></td>
            <td>${statusTag(a.paid ? "Paid" : "Unpaid")}</td>
            <td class="actions"><button data-action="pay" data-id="${a.id}">${a.paid ? "Mark unpaid" : "Mark paid"}</button></td>
        </tr>`);

        return heading("Billing", `${money(total(bills().filter(a => !a.paid)))} still to be paid.`) +
            box(table(["Patient", "Doctor", "Fee", "Status", ""], rows, "No bills yet."));
    },

    reports() {
        const byDoctor = data.doctors.map(d => {
            const visits = bills().filter(a => a.doctor === d.id);
            return `<tr>
                <td><h4>${esc(d.name)}</h4></td>
                <td>${visits.length}</td>
                <td>${money(total(visits.filter(a => a.paid)))}</td>
            </tr>`;
        });
        const byStatus = statuses.map(s => `<tr>
            <td>${statusTag(s)}</td>
            <td>${data.appointments.filter(a => a.status === s).length}</td>
        </tr>`);

        return heading("Reports", "Cancelled visits are not counted in the doctor totals.") + `
            <div class="appointment-doctor-row">
                <div class="table-box">${boxTitle("By Doctor")}${table(["Doctor", "Visits", "Received"], byDoctor)}</div>
                <div class="table-box">${boxTitle("By Status")}${table(["Status", "Appointments"], byStatus)}</div>
            </div>`;
    },

    settings() {
        return heading("Settings", "Everything is saved only in this browser.") + `
            <div class="page"><div class="doctor-card settings">
                <form id="settingsForm">
                    <label>Admin name
                        <input name="admin" value="${esc(data.admin)}" maxlength="40" required>
                    </label>
                    <button class="main-btn">Save</button>
                </form>
                <h4>Start again</h4>
                <p>Removes your changes and brings back the sample data.</p>
                <button class="delete" data-action="reset">Reset data</button>
            </div></div>`;
    }
};

function searchPage(words) {
    const has = text => text.toLowerCase().includes(words.toLowerCase());

    const patients = data.patients.filter(p => has(`${p.name} ${code(p)} ${p.phone}`));
    const doctors = data.doctors.filter(d => has(`${d.name} ${d.title} ${d.department}`));
    const visits = sorted(data.appointments).filter(a =>
        has(`${patientOf(a).name} ${doctorOf(a).name} ${a.status}`));

    const found = patients.length + doctors.length + visits.length;
    let result = heading("Search", `${found ? "Results" : "Nothing found"} for “${esc(words)}”.`);

    if (patients.length) result += box(boxTitle("Patients") + patientTable(patients));
    if (doctors.length) result += `<div class="page"><div class="doctor-card"><h3>Doctors</h3>${doctors.map(doctorRow).join("")}</div></div>`;
    if (visits.length) result += box(boxTitle("Appointments") + appointmentTable(visits));

    return result;
}

function render() {
    const name = location.hash.slice(1);
    const page = Object.hasOwn(pages, name) ? name : "dashboard";
    const words = $("search").value.trim();

    $("view").innerHTML = words ? searchPage(words) : pages[page]();
    $("adminName").textContent = data.admin;
    $("badge").textContent = pending().length;
    $("badge").hidden = !pending().length;

    document.querySelectorAll(".sidebar a[href^='#']").forEach(link =>
        link.classList.toggle("active", !words && link.hash === "#" + page));
}


// ================= FORMS =================

let onSave;
let onDelete;

// fields: [name, label, input type or list of choices, extra attributes]
function openForm(title, fields, values, saveFn, deleteFn) {

    onSave = saveFn;
    onDelete = deleteFn;

    const inputs = fields.map(([name, label, type, extra = ""]) => {
        const value = values[name] ?? "";

        if (!Array.isArray(type)) {
            return `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" required ${extra}></label>`;
        }

        const options = type.map(option => {
            const [id, text] = Array.isArray(option) ? option : [option, option];
            return `<option value="${esc(id)}" ${String(id) === String(value) ? "selected" : ""}>${esc(text)}</option>`;
        });
        return `<label>${label}<select name="${name}">${options.join("")}</select></label>`;
    });

    $("form").innerHTML = `
        <h3>${title}</h3>
        ${inputs.join("")}
        <p class="error" role="alert"></p>
        <div class="form-buttons">
            ${deleteFn ? `<button type="button" class="delete" data-action="delete">Delete</button>` : ""}
            <button type="button" class="plain" data-action="close">Close</button>
            <button class="main-btn">Save</button>
        </div>`;

    $("dialog").showModal();
}

function showError(text) {
    $("form").querySelector(".error").textContent = text;
}

function store(list, item, values, message) {
    if (item) Object.assign(item, values);
    else list.push({ id: nextId(list), ...values });
    toast(message);
    save();
}

// The save and delete functions below return a text when something is wrong

function appointmentForm(item, doctorId) {

    if (!data.doctors.length || !data.patients.length) {
        toast("Add a doctor and a patient first");
        return;
    }

    openForm(item ? "Edit Appointment" : "New Appointment", [
        ["patient", "Patient", data.patients.map(p => [p.id, p.name])],
        ["doctor", "Doctor", data.doctors.map(d => [d.id, `${d.name} (${d.department})`])],
        ["date", "Date", "date", item ? "" : `min="${today()}"`],
        ["time", "Time", "time"],
        ["status", "Status", statuses]
    ], item || { doctor: doctorId, date: today(), time: "10:00", status: "Pending" }, values => {

        values.patient = Number(values.patient);
        values.doctor = Number(values.doctor);

        const busy = values.status !== "Cancelled" && data.appointments.some(a =>
            a !== item && a.status !== "Cancelled" &&
            a.doctor === values.doctor && a.date === values.date && a.time === values.time);

        if (busy) return "This doctor already has a visit at that time.";

        store(data.appointments, item, item ? values : { ...values, paid: false }, "Appointment saved");

    }, item && (() => {
        data.appointments = data.appointments.filter(a => a !== item);
    }));
}

function doctorForm(item) {
    openForm(item ? "Edit Doctor" : "Add New Doctor", [
        ["name", "Name", "text", `maxlength="40"`],
        ["title", "Job title", "text", `maxlength="40"`],
        ["department", "Department", Object.keys(departments)],
        ["fee", "Fee ($)", "number", `min="0" max="10000"`],
        ["status", "Status", ["Available", "Busy"]]
    ], item || { fee: 50 }, values => {
        values.fee = Number(values.fee);
        store(data.doctors, item, values, "Doctor saved");
    }, item && (() => {
        if (data.appointments.some(a => a.doctor === item.id)) return "Delete this doctor's appointments first.";
        data.doctors = data.doctors.filter(d => d !== item);
    }));
}

function patientForm(item) {
    openForm(item ? "Edit Patient" : "Add Patient", [
        ["name", "Name", "text", `maxlength="40"`],
        ["age", "Age", "number", `min="0" max="120"`],
        ["gender", "Gender", ["Female", "Male"]],
        ["phone", "Phone", "tel", `maxlength="20"`]
    ], item || {}, values => {
        values.age = Number(values.age);
        store(data.patients, item, values, "Patient saved");
    }, item && (() => {
        if (data.appointments.some(a => a.patient === item.id)) return "Delete this patient's appointments first.";
        data.patients = data.patients.filter(p => p !== item);
    }));
}

$("form").addEventListener("submit", event => {
    event.preventDefault();

    for (const input of $("form").querySelectorAll("input")) {
        input.value = input.value.trim();
        if (!input.checkValidity()) {
            showError(`${input.parentElement.firstChild.textContent}: ${input.validationMessage}`);
            input.focus();
            return;
        }
    }

    const error = onSave(Object.fromEntries(new FormData($("form"))));

    if (error) showError(error);
    else $("dialog").close();
});


// ================= BUTTONS =================

function setStatus(id, text) {
    byId(data.appointments, id).status = text;
    toast("Appointment " + text.toLowerCase());
    save();
}

const actions = {
    "add-appointment": () => appointmentForm(),
    "edit-appointment": id => appointmentForm(byId(data.appointments, id)),
    "book-doctor": id => appointmentForm(null, id),
    "add-doctor": () => doctorForm(),
    "edit-doctor": id => doctorForm(byId(data.doctors, id)),
    "add-patient": () => patientForm(),
    "edit-patient": id => patientForm(byId(data.patients, id)),

    "confirm": id => setStatus(id, "Confirmed"),
    "cancel": id => setStatus(id, "Cancelled"),

    "filter": id => {
        filter = id;
        render();
    },
    "month": id => {
        month.setMonth(month.getMonth() + Number(id));
        render();
    },
    "pay": id => {
        const bill = byId(data.appointments, id);
        bill.paid = !bill.paid;
        save();
    },
    "close": () => $("dialog").close(),
    "delete": () => {
        if (!window.confirm("Delete this?")) return;
        const error = onDelete();
        if (error) {
            showError(error);
            return;
        }
        $("dialog").close();
        toast("Deleted");
        save();
    },
    "reset": () => {
        if (!window.confirm("Remove your changes and bring back the sample data?")) return;
        data = sampleData();
        toast("Sample data is back");
        save();
    }
};

document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (button) actions[button.dataset.action](button.dataset.id);
});

$("view").addEventListener("submit", event => {
    event.preventDefault();
    const name = event.target.elements.admin.value.trim();
    if (!name) return;
    data.admin = name;
    toast("Name saved");
    save();
});


// ================= MENU AND SEARCH =================

const container = document.querySelector(".container");

// Menu button: opens the sidebar on phones, hides it on big screens
$("menuBtn").addEventListener("click", () => {
    const small = window.matchMedia("(max-width: 900px)").matches;
    container.classList.toggle(small ? "menu-open" : "menu-closed");
});

// On phones the sidebar closes after choosing a page or clicking outside it
document.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");

    if (link) {
        $("search").value = "";
        render();
    }
    if (link || !event.target.closest("#sidebar, #menuBtn")) {
        container.classList.remove("menu-open");
    }
});

$("search").addEventListener("input", render);
$("searchBtn").addEventListener("click", () => $("search").focus());

document.addEventListener("keydown", event => {
    if (event.ctrlKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        $("search").focus();
    }
    if (event.key === "Escape") {
        container.classList.remove("menu-open");
    }
});

window.addEventListener("hashchange", () => {
    render();
    window.scrollTo(0, 0);
});

render();
