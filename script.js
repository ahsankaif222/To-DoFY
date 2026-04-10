const STORAGE_KEY = 'todo-list-v1';
const inputElement = document.getElementById('task-el');
const addButton = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const taskCount = document.getElementById('task-count');
const completedCount = document.getElementById('completed-count');
const clearCompletedButton = document.getElementById('clear-completed');
const filterButtons = document.querySelectorAll('.filter-btn');

let tasks = [];
let currentFilter = 'all';

addButton.addEventListener('click', addTask);
inputElement.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        addTask();
    }
});

taskList.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;

    const action = button.dataset.action;
    const taskId = button.closest('li')?.dataset.id;
    if (!taskId) return;

    if (action === 'edit') {
        startEditTask(taskId);
    } else if (action === 'toggle') {
        toggleTaskCompletion(taskId);
    } else if (action === 'delete') {
        deleteTask(taskId);
    }
});

clearCompletedButton.addEventListener('click', () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
});

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentFilter = button.dataset.filter;
        renderTasks();
    });
});

loadTasks();

function loadTasks() {
    const savedValue = localStorage.getItem(STORAGE_KEY);
    tasks = savedValue ? JSON.parse(savedValue) : [];
    renderTasks();
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask() {
    const text = inputElement.value.trim();
    if (!text) {
        alert('Please enter a valid task.');
        inputElement.focus();
        return;
    }

    tasks.push({
        id: Date.now().toString(),
        text,
        completed: false
    });

    inputElement.value = '';
    saveTasks();
    renderTasks();
}

function renderTasks() {
    const visibleTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    taskList.innerHTML = visibleTasks.map(task => createTaskMarkup(task)).join('');

    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    taskCount.textContent = `${total} ${total === 1 ? 'task' : 'tasks'}`;
    completedCount.textContent = `${completed} completed`;
    emptyState.style.display = total === 0 ? 'block' : 'none';
}

function createTaskMarkup(task) {
    const completeIconStyle = task.completed ? 'fa-solid' : 'fa-regular';
    return `
        <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <span class="task-text">${escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button type="button" class="icon-btn" data-action="edit" title="Edit task">
                    <i class="fa-solid fa-pen-nib"></i>
                </button>
                <button type="button" class="icon-btn complete-btn" data-action="toggle" title="Toggle completed">
                    <i class="fa-square-check ${completeIconStyle}"></i>
                </button>
                <button type="button" class="icon-btn" data-action="delete" title="Delete task">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        </li>`;
}

function startEditTask(taskId) {
    const task = tasks.find(item => item.id === taskId);
    if (!task) return;

    const listItem = taskList.querySelector(`li[data-id="${taskId}"]`);
    if (!listItem || listItem.querySelector('.edit-input')) return;

    const textElement = listItem.querySelector('.task-text');
    const inputField = document.createElement('input');
    inputField.type = 'text';
    inputField.value = task.text;
    inputField.className = 'edit-input';
    inputField.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            inputField.blur();
        }
    });
    inputField.addEventListener('blur', () => {
        const updatedText = inputField.value.trim();
        if (updatedText) {
            task.text = updatedText;
            saveTasks();
            renderTasks();
        } else {
            inputField.value = task.text;
            inputField.focus();
        }
    });

    listItem.replaceChild(inputField, textElement);
    inputField.focus();
    inputField.select();
}

function toggleTaskCompletion(taskId) {
    const task = tasks.find(item => item.id === taskId);
    if (!task) return;
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
}

function deleteTask(taskId) {
    tasks = tasks.filter(item => item.id !== taskId);
    saveTasks();
    renderTasks();
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
