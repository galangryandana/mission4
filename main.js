document.addEventListener("DOMContentLoaded", () => {
  const newTodoForm = document.getElementById("new-todo-form");
  const todoInput = document.getElementById("todo-input");
  const prioritySelect = document.getElementById("priority-select");
  const deadlineInput = document.getElementById("deadline-input");
  const todoListContainer = document.getElementById("todo-list");
  const fullDateDisplayEl = document.getElementById("full-date-display");
  const currentTimeEl = document.getElementById("current-time");
  const deleteAllContainer = document.getElementById("delete-all-container");
  const deleteAllBtn = document.getElementById("delete-all-btn");
  const deleteDoneModal = document.getElementById("delete-done-modal");
  const confirmDeleteDoneBtn = document.getElementById(
    "confirm-delete-done-btn"
  );
  const cancelDeleteDoneBtn = document.getElementById("cancel-delete-done-btn");
  const deleteModal = document.getElementById("delete-modal");
  const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
  const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
  const deleteItemModal = document.getElementById("delete-item-modal");
  const confirmDeleteItemBtn = document.getElementById(
    "confirm-delete-item-btn"
  );
  const cancelDeleteItemBtn = document.getElementById("cancel-delete-item-btn");
  let todoIdToDelete = null; //

  //   menampilkan tanggal & waktu
  const updateTime = () => {
    const now = new Date();
    const fullDateFormat = {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    };

    fullDateDisplayEl.textContent = new Intl.DateTimeFormat(
      "id-ID",
      fullDateFormat
    ).format(now);

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    currentTimeEl.textContent = `${hours}:${minutes}:${seconds}`;
  };

  //   set input deadline
  const setDefaultDeadline = () => {
    const today = new Date();
    const dateString =
      today.getFullYear() +
      "-" +
      ("0" + (today.getMonth() + 1)).slice(-2) +
      "-" +
      ("0" + today.getDate()).slice(-2);
    deadlineInput.value = dateString;
  };

  let todos = JSON.parse(localStorage.getItem("todos_galang")) || [];

  //   menyimpan ke localstorage
  const saveTodos = () => {
    localStorage.setItem("todos_galang", JSON.stringify(todos));
  };

  //   render
  const renderTodos = () => {
    todoListContainer.innerHTML = "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedTasks = todos.filter((todo) => todo.completed);
    const incompleteTasks = todos.filter((todo) => !todo.completed);

    const overdueTasks = incompleteTasks.filter(
      (todo) => todo.deadline && new Date(todo.deadline + "T00:00:00") < today
    );
    const upcomingTasks = incompleteTasks.filter(
      (todo) => !overdueTasks.includes(todo)
    );

    let hasRenderedActiveContent = false;

    // render overdue
    if (overdueTasks.length > 0) {
      const overdueHeading = document.createElement("h3");
      overdueHeading.className =
        "font-gochi text-2xl text-red-500 tracking-wider";
      overdueHeading.textContent = "Overdue / Late !!!";
      todoListContainer.appendChild(overdueHeading);
      overdueTasks.forEach((todo) =>
        todoListContainer.appendChild(createTodoElement(todo))
      );
      hasRenderedActiveContent = true;
    }

    // render to do
    if (upcomingTasks.length > 0) {
      const upcomingHeading = document.createElement("h3");
      upcomingHeading.className = `font-gochi text-2xl text-gray-600 tracking-wider ${
        hasRenderedActiveContent ? "mt-4" : ""
      }`;
      upcomingHeading.textContent = "To Do";
      todoListContainer.appendChild(upcomingHeading);
      upcomingTasks.forEach((todo) =>
        todoListContainer.appendChild(createTodoElement(todo))
      );
      hasRenderedActiveContent = true;
    }

    // jika tidak ada tugas aktif
    if (!hasRenderedActiveContent) {
      if (completedTasks.length > 0) {
        todoListContainer.innerHTML = `<p class="text-center text-gray-500 py-4">Semua tugas sudah selesai.</p>`;
      } else {
        todoListContainer.innerHTML = `<p class="text-center text-gray-500 py-4">Belum ada tugas.</p>`;
      }
    }

    // render done
    if (completedTasks.length > 0) {
      if (hasRenderedActiveContent) {
        const divider = document.createElement("hr");
        divider.className = "border-t-2 border-dashed border-pink-200 my-4";
        todoListContainer.appendChild(divider);
      }

      const doneHeaderContainer = document.createElement("div");
      doneHeaderContainer.className = "flex justify-between items-center mt-4"; // Menggunakan flexbox

      const doneHeading = document.createElement("h3");
      doneHeading.className =
        "font-gochi text-2xl text-gray-600 tracking-wider";
      doneHeading.textContent = "Done";

      const deleteDoneBtn = document.createElement("button");
      deleteDoneBtn.id = "delete-done-btn";
      deleteDoneBtn.className =
        "text-xs text-red-500 hover:text-red-700 font-semibold hover:underline";
      deleteDoneBtn.textContent = "Hapus Tugas Selesai";

      doneHeaderContainer.appendChild(doneHeading);
      doneHeaderContainer.appendChild(deleteDoneBtn);

      todoListContainer.appendChild(doneHeaderContainer);

      completedTasks.forEach((todo) =>
        todoListContainer.appendChild(createTodoElement(todo))
      );
    }

    if (todos.length > 0) {
      deleteAllContainer.classList.remove("hidden");
    } else {
      deleteAllContainer.classList.add("hidden");
    }
  };

  //   menampilkan kategori prioritas
  const getPriorityInfo = (priority) => {
    switch (priority) {
      case "high":
        return { color: "#ef4444", text: "High" };
      case "medium":
        return { color: "#f59e0b", text: "Medium" };
      case "low":
        return { color: "#22c55e", text: "Low" };
      default:
        return { color: "#6b7280", text: "N/A" };
    }
  };

  //   membuat elemen tugas untuk dipanggil dalam fungsi render
  const createTodoElement = (todo) => {
    const div = document.createElement("div");
    div.className =
      "flex items-start gap-4 bg-white/60 p-3 rounded-lg transition-all";
    if (todo.completed) {
      div.classList.add("opacity-60");
    }
    div.dataset.id = todo.id;

    const textClass = todo.completed
      ? "line-through text-gray-400"
      : "text-gray-700";
    const priorityInfo = getPriorityInfo(todo.priority);

    let deadlineHTML = "";
    if (todo.deadline) {
      const deadlineDate = new Date(todo.deadline + "T00:00:00");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const isOverdue = !todo.completed && deadlineDate < today;
      const deadlineColor = isOverdue
        ? "text-red-500 font-bold"
        : "text-gray-500";
      const formattedDate = deadlineDate.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      deadlineHTML = `<span class="text-xs ${deadlineColor}">Deadline: ${formattedDate}</span>`;
    }

    div.innerHTML = `
                    <input type="checkbox"
                           class="custom-checkbox flex-shrink-0 mt-1"
                           ${todo.completed ? "checked" : ""}>
                    <div class="flex-grow">
                        <p class="font-medium ${textClass}">${todo.text}</p>
                        <div class="flex items-center gap-x-3 gap-y-1 mt-1 flex-wrap">
                            <span class="text-xs font-semibold flex items-center gap-1.5">
                                <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${
                                  priorityInfo.color
                                };"></span>
                                ${priorityInfo.text}
                            </span>
                            ${deadlineHTML}
                            <button class="delete-item-btn text-xs text-red-500 hover:underline font-semibold ml-auto flex-shrink-0">Hapus</button>
                        </div>
                    </div>
                `;
    return div;
  };

  //   mmenambah todo ke dalam variabel
  const addTodo = (text, priority, deadline) => {
    if (text.trim() === "") {
      alert("Tugas tidak boleh kosong!");
      return;
    }
    const newTodo = {
      id: Date.now(),
      text: text,
      priority: priority,
      deadline: deadline,
      completed: false,
    };
    todos.push(newTodo);
    saveTodos();
    renderTodos();
  };

  const toggleComplete = (id) => {
    const todo = todos.find((t) => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      saveTodos();
      renderTodos();
    }
  };

  const deleteTodo = (id) => {
    todoIdToDelete = id;
    showDeleteItemModal();
  };

  const confirmDeleteItem = () => {
    if (todoIdToDelete) {
      todos = todos.filter((todo) => todo.id !== todoIdToDelete);
      saveTodos();
      renderTodos();
    }
    hideDeleteItemModal();
    todoIdToDelete = null;
  };

  const showDeleteItemModal = () => {
    deleteItemModal.classList.remove("hidden");
    setTimeout(() => deleteItemModal.classList.remove("opacity-0"), 10);
  };

  const hideDeleteItemModal = () => {
    deleteItemModal.classList.add("opacity-0");
    setTimeout(() => deleteItemModal.classList.add("hidden"), 300);
  };

  const deleteCompletedTodos = () => {
    showDeleteDoneModal();
  };

  const confirmDeleteCompleted = () => {
    todos = todos.filter((todo) => !todo.completed);
    saveTodos();
    renderTodos();
    hideDeleteDoneModal();
  };

  const showDeleteDoneModal = () => {
    deleteDoneModal.classList.remove("hidden");
    setTimeout(() => deleteDoneModal.classList.remove("opacity-0"), 10);
  };

  const hideDeleteDoneModal = () => {
    deleteDoneModal.classList.add("opacity-0");
    setTimeout(() => deleteDoneModal.classList.add("hidden"), 300);
  };

  const showDeleteModal = () => {
    deleteModal.classList.remove("hidden");
    setTimeout(() => deleteModal.classList.remove("opacity-0"), 10);
  };

  const hideDeleteModal = () => {
    deleteModal.classList.add("opacity-0");
    setTimeout(() => deleteModal.classList.add("hidden"), 300);
  };

  const deleteAllTodos = () => {
    todos = [];
    saveTodos();
    renderTodos();
    hideDeleteModal();
  };

  newTodoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    addTodo(todoInput.value, prioritySelect.value, deadlineInput.value);
    newTodoForm.reset();
    prioritySelect.value = "medium";
    setDefaultDeadline();
  });

  todoListContainer.addEventListener("click", (e) => {
    if (e.target.matches('input[type="checkbox"]')) {
      const todoElement = e.target.closest("[data-id]");
      if (todoElement) {
        const todoId = Number(todoElement.dataset.id);
        toggleComplete(todoId);
      }
    }

    if (e.target.closest(".delete-item-btn")) {
      const todoElement = e.target.closest("[data-id]");
      if (todoElement) {
        const todoId = Number(todoElement.dataset.id);
        deleteTodo(todoId);
      }
    }

    if (e.target.id === "delete-done-btn") {
      deleteCompletedTodos();
    }
  });

  cancelDeleteItemBtn.addEventListener("click", hideDeleteItemModal);
  confirmDeleteItemBtn.addEventListener("click", confirmDeleteItem);

  deleteAllBtn.addEventListener("click", showDeleteModal);
  cancelDeleteBtn.addEventListener("click", hideDeleteModal);
  confirmDeleteBtn.addEventListener("click", deleteAllTodos);

  cancelDeleteDoneBtn.addEventListener("click", hideDeleteDoneModal);
  confirmDeleteDoneBtn.addEventListener("click", confirmDeleteCompleted);

  updateTime();
  setInterval(updateTime, 1000);
  setDefaultDeadline();
  renderTodos();
});
