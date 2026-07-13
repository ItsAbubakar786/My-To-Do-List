// ===============================
// DOM Elements
// ===============================
/* const themeBtn = document.getElementById("themeBtn"); */

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const searchInput = document.getElementById("searchInput");

const taskList = document.getElementById("taskList");

const emptyMessage = document.getElementById("emptyMessage");
const filterMessage = document.getElementById("filterMessage");

const totalTask = document.getElementById("totalTask");
const pendingTask = document.getElementById("pendingTask");
const completedTask = document.getElementById("completedTask");

const filterButtons = document.querySelectorAll(".filter-btn");

const deleteAllBtn = document.querySelector(".delete-btn");
const clearBtn = document.querySelector(".clear-btn");

let currentFilter = "All";

function addTask() {

    const task = taskInput.value.trim();

    if (task === "") {
        alert("Please enter a task.");
        return;
    }

    createTask(task);

    taskInput.value = "";
    taskInput.focus();

    checkEmptyList();
    updateCounter();
    searchAndFilter();
    saveTasks();

}
//===============================
// Event Listeners
// ===============================

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});
searchInput.addEventListener("keyup", searchAndFilter);

function checkEmptyList() {
  if (taskList.children.length === 0) {
    emptyMessage.style.display = "block";
  } else {
    emptyMessage.style.display = "none";
  }
}
checkEmptyList();

/* filter */

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    // Active button change
    filterButtons.forEach(function (btn) {
      btn.classList.remove("active");
    });

    button.classList.add("active");

    const filter = button.textContent.trim();

    const tasks = taskList.querySelectorAll(".task-item");

    let visibleCount = 0;

    tasks.forEach(function (task) {
      const checkbox = task.querySelector('input[type="checkbox"]');

      if (filter === "All") {
        task.style.display = "flex";
        visibleCount++;
      } else if (filter === "Active") {
        if (!checkbox.checked) {
          task.style.display = "flex";
          visibleCount++;
        } else {
          task.style.display = "none";
        }
      } else if (filter === "Completed") {
        if (checkbox.checked) {
          task.style.display = "flex";
          visibleCount++;
        } else {
          task.style.display = "none";
        }
      }
    });

    // No task message
    if (visibleCount === 0 && taskList.children.length > 0) {
      filterMessage.style.display = "block";

      if (filter === "Active") {
        filterMessage.textContent = "📋 No active tasks";
      } else if (filter === "Completed") {
        filterMessage.textContent = "✅ No completed tasks";
      } else {
        filterMessage.style.display = "none";
      }
    } else {
      filterMessage.style.display = "none";
    }
  });
});

function updateCounter() {
  const total = taskList.children.length;

  let completed = 0;

  const checkboxes = taskList.querySelectorAll('input[type="checkbox"]');

  checkboxes.forEach(function (checkbox) {
    if (checkbox.checked) {
      completed++;
    }
  });

  const pending = total - completed;

  totalTask.textContent = total;
  pendingTask.textContent = pending;
  completedTask.textContent = completed;
}

function searchTask() {
  const searchText = searchInput.value.toLowerCase();

  const task = taskList.querySelectorAll(".task-item");

  task.forEach(function (task) {
    const taskName = task.querySelector("span").textContent.toLocaleLowerCase();
    if (taskName.includes(searchText)) {
      task.style.display = "flex";
    } else {
      task.style.display = "none";
    }
  });
}
searchInput.addEventListener("keyup", searchTask);

function searchAndFilter() {
  const searchText = searchInput.value.toLowerCase();

  const tasks = taskList.querySelectorAll(".task-item");

  tasks.forEach(function (task) {
    const taskText = task.querySelector("span").textContent.toLowerCase();

    const checkbox = task.querySelector('input[type="checkbox"]');

    const matchesSearch = taskText.includes(searchText);

    let matchesFilter = false;

    if (currentFilter === "All") {
      matchesFilter = true;
    } else if (currentFilter === "Active") {
      matchesFilter = !checkbox.checked;
    } else if (currentFilter === "Completed") {
      matchesFilter = checkbox.checked;
    }

    if (matchesSearch && matchesFilter) {
      task.style.display = "flex";
    } else {
      task.style.display = "none";
    }
  });
}

deleteAllBtn.addEventListener("click", deleteAllTasks);
// delate
function deleteAllTasks() {
  const confirmDelete = confirm("Are you sure you want to delete all tasks?");

  if (!confirmDelete) {
    return;
  }

  const tasks = taskList.querySelectorAll(".task-item");

  tasks.forEach(function (task) {
    task.remove();
  });
  checkEmptyList();
  updateCounter();
  searchAndFilter();
}

//clear completed

clearBtn.addEventListener("click", clearCompletedTasks);

function clearCompletedTasks() {
  const completedTasks = taskList.querySelectorAll(
    'input[type="checkbox"]:checked',
  );
  if (completedTasks.length === 0) {
    alert("No completed tasks to clear.");

    return;
  }
  const confirmClear = confirm("Clear all completed tasks?");

  if (!confirmClear) {
    return;
  }
  completedTasks.forEach(function (checkbox) {
    checkbox.closest(".task-item").remove();
  });
}
// ===============================
// Local Storage
// ===============================

function saveTasks() {

    const tasks = [];

    const taskItems = taskList.querySelectorAll(".task-item");

    taskItems.forEach(function(task){

        const taskText = task.querySelector("span").textContent;

        const isCompleted = task.querySelector('input[type="checkbox"]').checked;

        tasks.push({

            text: taskText,

            completed: isCompleted

        });

    });

    localStorage.setItem("tasks", JSON.stringify(tasks));

}


// ===============================
// Create Task
// ===============================

function createTask(taskTextValue, isCompleted = false){

    const li = document.createElement("li");

    li.className = "task-item";

    li.innerHTML = `
        <input type="checkbox" ${isCompleted ? "checked" : ""}>

        <span class="${isCompleted ? "completed" : ""}">
            ${taskTextValue}
        </span>

        <div class="task-actions">
            <i class="bx bx-edit-alt"></i>
            <i class="bx bx-trash"></i>
        </div>
    `;

    // Checkbox

    const checkbox = li.querySelector('input[type="checkbox"]');

    const taskText = li.querySelector("span");

    checkbox.addEventListener("change", function(){

        taskText.classList.toggle("completed", this.checked);

        updateCounter();
        searchAndFilter();
        saveTasks();

    });


    // Edit

    const editBtn = li.querySelector(".bx-edit-alt");

    editBtn.addEventListener("click", function(){

        const newTask = prompt("Edit your task", taskText.textContent);

        if(newTask !== null && newTask.trim() !== ""){

            taskText.textContent = newTask.trim();

            saveTasks();
            searchAndFilter();

        }

    });


    // Delete

    const deleteBtn = li.querySelector(".bx-trash");

    deleteBtn.addEventListener("click", function(){

        li.remove();

        checkEmptyList();
        updateCounter();
        searchAndFilter();
        saveTasks();

    });

    taskList.appendChild(li);

}


// ===============================
// Load Tasks
// ===============================

function loadTasks(){

    const savedTasks =
        JSON.parse(localStorage.getItem("tasks")) || [];

    savedTasks.forEach(function(task){

        createTask(task.text, task.completed);

    });

    checkEmptyList();
    updateCounter();
    searchAndFilter();

}

loadTasks();

/* themeBtn.addEventListener("click", function () {

    document.body.classList.toggle("light-mode");

    if(document.body.classList.contains("light-mode")){
        themeBtn.innerHTML = "<i class='bx bx-sun'></i>";
    }else{
        themeBtn.innerHTML = "<i class='bx bx-moon'></i>";
    }

}); */