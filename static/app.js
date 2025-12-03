document.addEventListener('DOMContentLoaded', function() {
    const authContainer = document.getElementById('auth-container');
    const todoContainer = document.getElementById('todo-container');
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const authMessage = document.getElementById('auth-message');
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');

    let token = localStorage.getItem('token');

    // Check if user is logged in
    if (token) {
        showTodoApp();
        loadTodos();
    } else {
        showAuth();
    }

    // Tab switching
    loginTab.addEventListener('click', function() {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        authMessage.textContent = '';
    });

    registerTab.addEventListener('click', function() {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
        authMessage.textContent = '';
    });

    // Auth events
    loginBtn.addEventListener('click', login);
    registerBtn.addEventListener('click', register);
    logoutBtn.addEventListener('click', logout);

    // Todo events
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTodo();
        }
    });

    function showAuth() {
        authContainer.classList.remove('hidden');
        todoContainer.classList.add('hidden');
    }

    function showTodoApp() {
        authContainer.classList.add('hidden');
        todoContainer.classList.remove('hidden');
    }

    function login() {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username: username, password: password }),
        })
        .then(response => {
            if (response.ok) {
                return response.json();
            } else {
                throw new Error('Login failed');
            }
        })
        .then(data => {
            token = data.token;
            localStorage.setItem('token', token);
            showTodoApp();
            loadTodos();
        })
        .catch(error => {
            authMessage.textContent = 'Login failed. Please check your credentials.';
            console.error('Error logging in:', error);
        });
    }

    function register() {
        const username = document.getElementById('register-username').value;
        const password = document.getElementById('register-password').value;

        fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username: username, password: password }),
        })
        .then(response => {
            if (response.ok) {
                authMessage.textContent = 'Registration successful! Please login.';
                loginTab.click();
            } else {
                return response.text().then(text => { throw new Error(text); });
            }
        })
        .catch(error => {
            authMessage.textContent = error.message || 'Registration failed.';
            console.error('Error registering:', error);
        });
    }

    function logout() {
        token = null;
        localStorage.removeItem('token');
        showAuth();
        todoList.innerHTML = '';
    }

    function loadTodos() {
        fetch('/api/todos', {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        })
        .then(response => response.json())
        .then(todos => {
            todoList.innerHTML = '';
            todos.forEach(todo => {
                renderTodo(todo);
            });
        })
        .catch(error => console.error('Error loading todos:', error));
    }

    function addTodo() {
        const title = todoInput.value.trim();
        if (title === '') return;

        fetch('/api/todos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ title: title, done: false }),
        })
        .then(response => response.json())
        .then(todo => {
            renderTodo(todo);
            todoInput.value = '';
        })
        .catch(error => console.error('Error adding todo:', error));
    }

    function renderTodo(todo) {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.dataset.id = todo.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = todo.done;
        checkbox.addEventListener('change', () => toggleTodo(todo.id, checkbox.checked));

        const title = document.createElement('span');
        title.className = 'todo-title';
        title.textContent = todo.title;
        if (todo.done) {
            title.classList.add('done');
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => deleteTodo(todo.id, li));

        li.appendChild(checkbox);
        li.appendChild(title);
        li.appendChild(deleteBtn);

        todoList.appendChild(li);
    }

    function toggleTodo(id, done) {
        fetch(`/api/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ done: done }),
        })
        .then(response => response.json())
        .then(updatedTodo => {
            const li = document.querySelector(`[data-id="${id}"]`);
            const title = li.querySelector('.todo-title');
            if (updatedTodo.done) {
                title.classList.add('done');
            } else {
                title.classList.remove('done');
            }
        })
        .catch(error => console.error('Error updating todo:', error));
    }

    function deleteTodo(id, li) {
        fetch(`/api/todos/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        })
        .then(() => {
            li.remove();
        })
        .catch(error => console.error('Error deleting todo:', error));
    }
});