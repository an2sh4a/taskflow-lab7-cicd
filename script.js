
let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];

let currentFilter = "all";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");

// Add a new task
function addTask(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) {
        return;
    }

    const task = {
        id: Date.now(),
        title: title,
        category: categoryInput.value,
        priority: priorityInput.value,
        completed: false
    };

    tasks.push(task);

    saveTasks();
    taskForm.reset();
    priorityInput.value = "Medium";
    renderTasks();
}

// Mark a task as completed or pending
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

// Delete a task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// Filter tasks
function filterTasks(filter) {
    currentFilter = filter;

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.remove("active");

        if (
            button.textContent.trim() ===
            (filter === "all" ? "All Tasks" :
             filter === "pending" ? "Pending" : "Completed")
        ) {
            button.classList.add("active");
        }
    });

    renderTasks();
}

// Save tasks in local storage
function saveTasks() {
    localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}

// Display tasks and update dashboard
function renderTasks() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("progressText").textContent =
        progress + "%";

    document.getElementById("progressFill").style.width =
        progress + "%";

    let filteredTasks = tasks;

    if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    document.getElementById("taskCount").textContent =
        filteredTasks.length + " tasks";

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-message">No tasks found. Add a new task to get started!</p>';

        return;
    }

    filteredTasks.forEach(task => {

        const card = document.createElement("div");

        card.className = "task-card" +
            (task.completed ? " completed" : "");

        const info = document.createElement("div");
        info.className = "task-info";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = task.title;

        const meta = document.createElement("div");
        meta.className = "task-meta";
        meta.textContent =
            task.category + " | " + task.priority + " Priority";

        details.appendChild(title);
        details.appendChild(meta);

        info.appendChild(details);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent = task.completed
            ? "Undo"
            : "Complete";

        completeButton.addEventListener("click", () => {
            toggleTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.appendChild(completeButton);
        actions.appendChild(deleteButton);

        card.appendChild(info);
        card.appendChild(actions);

        taskList.appendChild(card);
    });
}

taskForm.addEventListener("submit", addTask);

// Load saved tasks when the application opens
renderTasks();
