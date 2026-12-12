const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("title-input");
const dateInput = document.getElementById("date-input");
const descriptionInput = document.getElementById("description-input");
const pendingTasks = document.getElementById("pending-tasks");
const completedTasks = document.getElementById("completed-tasks");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");

// Load tasks from localStorage
const savedTasks = JSON.parse(localStorage.getItem("data"));

const taskData = Array.isArray(savedTasks) ? savedTasks : [];

// Save tasks to localStorage
const saveTasks = () => {
  localStorage.setItem("data", JSON.stringify(taskData));
};

// Format timestamps
const formatDate = (timestamp) => {
  if (!timestamp) return "Not available";

  return new Date(timestamp).toLocaleString();
};

// Create a task
const addTask = (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const date = dateInput.value;
  const description = descriptionInput.value.trim();

  if (!title) {
    alert("Please enter a task title.");
    return;
  }

  const task = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
    title: title,
    date: date,
    description: description,
    completed: false,
    createdAt: Date.now(),
    completedAt: null
  };

  taskData.unshift(task);

  saveTasks();
  updateTaskContainer();

  taskForm.reset();
};

// Create task element
const createTaskElement = (task) => {
  const taskCard = document.createElement("div");
  taskCard.className = `task-card ${task.completed ? "completed" : ""}`;
  taskCard.id = task.id;


  // Task details
  const taskDetails = document.createElement("div");

  const taskTitle = document.createElement("h3");
  taskTitle.textContent = task.title;

  const taskDate = document.createElement("p");
  taskDate.textContent = `Date: ${task.date || "Not specified"}`;

  const taskDescription = document.createElement("p");
  taskDescription.textContent = `Description: ${task.description || "No description"}`;

  const createdAt = document.createElement("p");
  createdAt.className = "task-timestamp";
  createdAt.textContent = `Added: ${formatDate(task.createdAt)}`;

  const completedAt = document.createElement("p");
  completedAt.className = "task-timestamp";

  if (task.completed) {
    completedAt.textContent = `Completed: ${formatDate(task.completedAt)}`;
  }

  taskDetails.append(
    taskTitle,
    taskDate,
    taskDescription,
    createdAt,
    completedAt
  );

  // Edit form
  const editForm = document.createElement("form");
  editForm.className = "edit-form";
  editForm.hidden = true;

  const editTitle = document.createElement("input");
  editTitle.type = "text";
  editTitle.value = task.title;
  editTitle.required = true;

  const editDate = document.createElement("input");
  editDate.type = "date";
  editDate.value = task.date || "";

  const editDescription = document.createElement("textarea");
  editDescription.value = task.description || "";
  editDescription.rows = 3;

  const saveButton = document.createElement("button");
  saveButton.type = "submit";
  saveButton.className = "btn";
  saveButton.textContent = "Save Changes";

  const cancelEditButton = document.createElement("button");
  cancelEditButton.type = "button";
  cancelEditButton.className = "btn cancel-btn";
  cancelEditButton.textContent = "Cancel";

  editForm.append(
    editTitle,
    editDate,
    editDescription,
    saveButton,
    cancelEditButton
  );

  // Task action buttons
  const taskActions = document.createElement("div");
  taskActions.className = "task-actions";

  const completeButton = document.createElement("button");
  completeButton.type = "button";
  completeButton.className = "btn complete-btn";
  completeButton.textContent = task.completed
    ? "Mark Pending"
    : "Mark Complete";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "btn";
  editButton.textContent = "Edit";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "btn delete-btn";
  deleteButton.textContent = "Delete";

  taskActions.append(
    completeButton,
    editButton,
    deleteButton
  );

  // Complete or uncomplete task
  completeButton.addEventListener("click", () => {
    toggleComplete(task.id);
  });


  // Show inline edit form
  editButton.addEventListener("click", () => {
    editForm.hidden = !editForm.hidden;
    taskDetails.hidden = !taskDetails.hidden;
  });

  // Save edited task
  editForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const taskIndex = taskData.findIndex(
      (item) => item.id === task.id
    );

    if (taskIndex === -1) return;

    const updatedTitle = editTitle.value.trim();

    if (!updatedTitle) {
      alert("Task title cannot be empty.");
      return;
    }

    taskData[taskIndex].title = updatedTitle;
    taskData[taskIndex].date = editDate.value;
    taskData[taskIndex].description = editDescription.value.trim();

    saveTasks();
    updateTaskContainer();
  });

  // Cancel editing
  cancelEditButton.addEventListener("click", () => {
    editForm.hidden = true;
    taskDetails.hidden = false;
  });

  // Delete task
  deleteButton.addEventListener("click", () => {
    deleteTask(task.id);
  });

  taskCard.append(
    taskDetails,
    editForm,
    taskActions
  );

  return taskCard;
};

// Toggle task completion
const toggleComplete = (taskId) => {

  const task = taskData.find(
    (item) => item.id === taskId
  );

  if (!task) return;

  task.completed = !task.completed;

  task.completedAt = task.completed
    ? Date.now()
    : null;

  saveTasks();
  updateTaskContainer();
};

// Delete task
const deleteTask = (taskId) => {

  const taskIndex = taskData.findIndex(
    (item) => item.id === taskId
  );

  if (taskIndex === -1) return;

  taskData.splice(taskIndex, 1);

  saveTasks();
  updateTaskContainer();
};

// Render tasks
const updateTaskContainer = () => {

  pendingTasks.innerHTML = "";
  completedTasks.innerHTML = "";


  const pending = taskData.filter(
    (task) => !task.completed
  );

  const completed = taskData.filter(
    (task) => task.completed
  );

  // Update counters
  pendingCount.textContent = `${pending.length} pending`;

  completedCount.textContent = `${completed.length} completed`;

  // Display pending tasks
  if (pending.length === 0) {
    pendingTasks.innerHTML =
      '<p class="empty-message">No pending tasks yet.</p>';
  } else {
    pending.forEach((task) => {
      pendingTasks.appendChild(
        createTaskElement(task)
      );
    });
  }

  // Display completed tasks
  if (completed.length === 0) {
    completedTasks.innerHTML =
      '<p class="empty-message">No completed tasks yet.</p>';
  } else {
    completed.forEach((task) => {
      completedTasks.appendChild(
        createTaskElement(task)
      );
    });
  }

};

// Listen for form submission
taskForm.addEventListener("submit", addTask);

// Display saved tasks when the page loads
updateTaskContainer();