
const eventForm = document.getElementById("eventForm");
const eventList = document.getElementById("eventList");

const eventName = document.getElementById("eventName");
const eventCategory = document.getElementById("eventCategory");
const eventDate = document.getElementById("eventDate");

let events = JSON.parse(
    localStorage.getItem("rajeshChronoEvents") || "[]"
);

// Set minimum date to current local date and time
function setMinimumDate() {
    const now = new Date();
    const localNow = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    eventDate.min = localNow.toISOString().slice(0, 16);
}

setMinimumDate();

// Save events
function saveEvents() {
    localStorage.setItem(
        "rajeshChronoEvents",
        JSON.stringify(events)
    );
}

// Create a timer box
function createTimeBox(value, label) {
    const box = document.createElement("div");
    box.className = "time-box";

    const number = document.createElement("strong");
    number.textContent = String(value).padStart(2, "0");

    const text = document.createElement("span");
    text.textContent = label;

    box.append(number, text);

    return box;
}

// Update all countdowns
function updateCountdowns() {

    events.forEach((event) => {

        const timer = document.getElementById(
            `timer-${event.id}`
        );

        if (!timer) return;

        const difference =
            new Date(event.date).getTime() - Date.now();

        timer.replaceChildren();

        if (difference <= 0) {
            const message = document.createElement("strong");
            message.textContent = "🎉 The moment has arrived!";
            timer.appendChild(message);
            return;
        }

        const days = Math.floor(
            difference / (1000 * 60 * 60 * 24)
        );

        const hours = Math.floor(
            (difference / (1000 * 60 * 60)) % 24
        );

        const minutes = Math.floor(
            (difference / (1000 * 60)) % 60
        );

        const seconds = Math.floor(
            (difference / 1000) % 60
        );

        timer.append(
            createTimeBox(days, "DAYS"),
            createTimeBox(hours, "HOURS"),
            createTimeBox(minutes, "MINS"),
            createTimeBox(seconds, "SECS")
        );
    });
}

// Display all events
function renderEvents() {

    eventList.replaceChildren();

    if (events.length === 0) {

        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("span");
        icon.textContent = "⌛";

        const heading = document.createElement("h3");
        heading.textContent = "No events yet!";

        const paragraph = document.createElement("p");
        paragraph.textContent =
            "Create your first countdown and start looking forward.";

        empty.append(icon, heading, paragraph);
        eventList.appendChild(empty);

        return;
    }

    events.forEach((event) => {

        const card = document.createElement("article");
        card.className = "event-card";

        const category = document.createElement("p");
        category.className = "event-category";
        category.textContent = event.category;

        const title = document.createElement("h3");
        title.textContent = event.name;

        const date = document.createElement("p");
        date.className = "event-date";
        date.textContent =
            new Date(event.date).toLocaleString();

        const timer = document.createElement("div");
        timer.className = "timer";
        timer.id = `timer-${event.id}`;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete Event";

        deleteButton.addEventListener("click", () => {

            events = events.filter(
                item => item.id !== event.id
            );

            saveEvents();
            renderEvents();
        });

        card.append(
            category,
            title,
            date,
            timer,
            deleteButton
        );

        eventList.appendChild(card);
    });

    updateCountdowns();
}

// Add a new event
eventForm.addEventListener("submit", (e) => {

    e.preventDefault();

    const name = eventName.value.trim();
    const category = eventCategory.value;
    const date = eventDate.value;

    if (!name || !category || !date) {
        alert("Please fill in all the details.");
        return;
    }

    if (new Date(date).getTime() <= Date.now()) {
        alert("Please select a future date and time.");
        return;
    }

    const newEvent = {
        id: Date.now().toString(),
        name: name,
        category: category,
        date: date
    };

    events.push(newEvent);

    saveEvents();
    renderEvents();

    eventForm.reset();
    setMinimumDate();

    document.getElementById("eventList").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

// Initial display
renderEvents();

// Refresh countdown every second
setInterval(updateCountdowns, 1000);
