// DOM Elements

const navLinks = document.querySelectorAll('.nav-link');

const pages = document.querySelectorAll('.page');

const taskForm = document.getElementById('taskForm');

const tasksContainer = document.getElementById('tasksContainer');

const alarm = document.getElementById('alarm');

const getStartedBtn = document.getElementById('getStarted');

const clearTasksBtn = document.getElementById('clearTasks');

const addSampleTasksBtn = document.getElementById('addSampleTasks');

// Progress page elements

const totalTasksEl = document.getElementById('totalTasks');

const completedTasksEl = document.getElementById('completedTasks');

const pendingTasksEl = document.getElementById('pendingTasks');

const productivityScoreEl = document.getElementById('productivityScore');

const timelineContainer = document.getElementById('timelineContainer');

// Sample tasks data

let tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];

// Initialize the app

document.addEventListener('DOMContentLoaded', function() {

    // Set minimum date to today

    const today = new Date().toISOString().split('T')[0];

    document.getElementById('taskDate').min = today;

    

    // Render existing tasks

    renderTasks();

    updateProgress();

    

    // Navigation

    navLinks.forEach(link => {

        link.addEventListener('click', function(e) {

            e.preventDefault();

            const targetPage = this.getAttribute('data-page');

            

            // Update active nav link

            navLinks.forEach(nav => nav.classList.remove('active'));

            this.classList.add('active');

            

            // Show target page

            pages.forEach(page => {

                page.classList.remove('active');

                if (page.id === targetPage) {

                    page.classList.add('active');

                    

                    // Update progress page when navigating to it

                    if (targetPage === 'progress') {

                        updateProgress();

                    }

                }

            });

        });

    });

    

    // Get Started button

    getStartedBtn.addEventListener('click', function() {

        navLinks.forEach(nav => nav.classList.remove('active'));

        document.querySelector('[data-page="planner"]').classList.add('active');

        

        pages.forEach(page => page.classList.remove('active'));

        document.getElementById('planner').classList.add('active');

    });

    

    // Task form submission

    taskForm.addEventListener('submit', function(e) {

        e.preventDefault();

        

        const title = document.getElementById('taskTitle').value;

        const date = document.getElementById('taskDate').value;

        const priority = document.getElementById('taskPriority').value;

        const subject = document.getElementById('taskSubject').value;

        const description = document.getElementById('taskDescription').value;

        

        const newTask = {

            id: Date.now(),

            title,

            date,

            priority,

            subject,

            description,

            completed: false,

            createdAt: new Date().toISOString()

        };

        

        tasks.push(newTask);

        saveTasks();

        renderTasks();

        showAlarm();

        

        // Reset form

        taskForm.reset();

    });

    

    // Clear all tasks

    clearTasksBtn.addEventListener('click', function() {

        if (tasks.length > 0 && confirm('Are you sure you want to clear all tasks?')) {

            tasks = [];

            saveTasks();

            renderTasks();

            updateProgress();

        }

    });

    

    // Add sample tasks

    addSampleTasksBtn.addEventListener('click', function() {

        const sampleTasks = [

            {

                id: Date.now() + 1,

                title: 'Read Chapter 5 of Biology',

                date: getFutureDate(2),

                priority: 'high',

                subject: 'Biology',

                description: 'Focus on cellular respiration',

                completed: false,

                createdAt: new Date().toISOString()

            },

            {

                id: Date.now() + 2,

                title: 'Solve Math problems from Exercise 3.2',

                date: getFutureDate(3),

                priority: 'medium',

                subject: 'Mathematics',

                description: 'Complete all problems',

                completed: false,

                createdAt: new Date().toISOString()

            },

            {

                id: Date.now() + 3,

                title: 'Write English essay on Climate Change',

                date: getFutureDate(5),

                priority: 'medium',

                subject: 'English',

                description: 'Minimum 500 words',

                completed: false,

                createdAt: new Date().toISOString()

            }

        ];

        

        tasks.push(...sampleTasks);

        saveTasks();

        renderTasks();

        showAlarm('Sample tasks added successfully!');

    });

});

// Helper function to get a future date

function getFutureDate(days) {

    const date = new Date();

    date.setDate(date.getDate() + days);

    return date.toISOString().split('T')[0];

}

// Render tasks to the DOM

function renderTasks() {

    if (tasks.length === 0) {

        tasksContainer.innerHTML = `

            <div class="task-item" style="text-align: center; padding: 2rem;">

                <p>No tasks yet. Add your first study task above!</p>

            </div>

        `;

        return;

    }

    

    // Sort tasks by date and priority

    tasks.sort((a, b) => {

        if (a.completed !== b.completed) {

            return a.completed ? 1 : -1;

        }

        

        const dateA = new Date(a.date);

        const dateB = new Date(b.date);

        if (dateA.getTime() !== dateB.getTime()) {

            return dateA - dateB;

        }

        

        const priorityOrder = { high: 0, medium: 1, low: 2 };

        return priorityOrder[a.priority] - priorityOrder[b.priority];

    });

    

    tasksContainer.innerHTML = '';

    

    tasks.forEach(task => {

        const taskElement = document.createElement('div');

        taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;

        

        const priorityClass = `priority-${task.priority}`;

        const priorityIcon = task.priority === 'high' ? 'fa-exclamation-circle' : 

                           task.priority === 'medium' ? 'fa-minus-circle' : 'fa-info-circle';

        

        taskElement.innerHTML = `

            <div class="task-info">

                <h3>${task.title}</h3>

                <div class="task-meta">

                    <span><i class="fas fa-calendar-alt"></i> ${formatDate(task.date)}</span>

                    <span><i class="fas fa-book"></i> ${task.subject || 'General'}</span>

                    <span class="${priorityClass}"><i class="fas ${priorityIcon}"></i> ${task.priority}</span>

                </div>

                ${task.description ? `<p>${task.description}</p>` : ''}

            </div>

            <div class="task-actions">

                <button class="btn-complete" onclick="toggleTask(${task.id})">

                    <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>

                </button>

                <button class="btn-edit" onclick="editTask(${task.id})">

                    <i class="fas fa-edit"></i>

                </button>

                <button class="btn-delete" onclick="deleteTask(${task.id})">

                    <i class="fas fa-trash"></i>

                </button>

            </div>

        `;

        

        tasksContainer.appendChild(taskElement);

    });

}

// Format date for display

function formatDate(dateString) {

    const options = { year: 'numeric', month: 'short', day: 'numeric' };

    return new Date(dateString).toLocaleDateString(undefined, options);

}

// Toggle task completion

function toggleTask(taskId) {

    const task = tasks.find(t => t.id === taskId);

    if (task) {

        task.completed = !task.completed;

        saveTasks();

        renderTasks();

        updateProgress();

        

        if (task.completed) {

            showAlarm('Task completed! Great job!');

        }

    }

}

// Edit task

function editTask(taskId) {

    const task = tasks.find(t => t.id === taskId);

    if (task) {

        document.getElementById('taskTitle').value = task.title;

        document.getElementById('taskDate').value = task.date;

        document.getElementById('taskPriority').value = task.priority;

        document.getElementById('taskSubject').value = task.subject || '';

        document.getElementById('taskDescription').value = task.description || '';

        

        // Remove the task from the list

        tasks = tasks.filter(t => t.id !== taskId);

        saveTasks();

        renderTasks();

        

        // Scroll to form

        document.getElementById('taskForm').scrollIntoView({ behavior: 'smooth' });

    }

}

// Delete task

function deleteTask(taskId) {

    if (confirm('Are you sure you want to delete this task?')) {

        tasks = tasks.filter(t => t.id !== taskId);

        saveTasks();

        renderTasks();

        updateProgress();

    }

}

// Save tasks to localStorage

function saveTasks() {

    localStorage.setItem('studyTasks', JSON.stringify(tasks));

}

// Show alarm notification

function showAlarm(message = 'Task added successfully!') {

    const alarmContent = alarm.querySelector('.alarm-content h4');

    alarmContent.textContent = message.split('!')[0] + '!';

    

    alarm.classList.add('show');

    

    // Play alarm sound (placeholder - in real app use proper sound file)

    const audio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA');

    

    setTimeout(() => {

        alarm.classList.remove('show');

    }, 3000);

}

// Update progress page

function updateProgress() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;

    

    totalTasksEl.textContent = total;

    completedTasksEl.textContent = completed;

    pendingTasksEl.textContent = pending;

    productivityScoreEl.textContent = `${productivity}%`;

    

    // Update timeline

    updateTimeline();

}

// Update timeline on progress page

function updateTimeline() {

    if (tasks.length === 0) {

        timelineContainer.innerHTML = `

            <div class="timeline-item">

                <div class="timeline-content">

                    <p>No tasks to display. Add some tasks to see your study timeline.</p>

                </div>

            </div>

        `;

        return;

    }

    

    // Get upcoming tasks (not completed, sorted by date)

    const upcomingTasks = tasks

        .filter(task => !task.completed)

        .sort((a, b) => new Date(a.date) - new Date(b.date))

        .slice(0, 5); // Show only next 5 tasks

    

    timelineContainer.innerHTML = '';

    

    if (upcomingTasks.length === 0) {

        timelineContainer.innerHTML = `

            <div class="timeline-item">

                <div class="timeline-content">

                    <p>All tasks completed! Great job!</p>

                </div>

            </div>

        `;

        return;

    }

    

    upcomingTasks.forEach(task => {

        const timelineItem = document.createElement('div');

        timelineItem.className = 'timeline-item';

        

        timelineItem.innerHTML = `

            <div class="timeline-date">${formatDate(task.date)}</div>

            <div class="timeline-marker"></div>

            <div class="timeline-content">

                <h4>${task.title}</h4>

                <p>${task.subject || 'General'} • ${task.priority} priority</p>

                ${task.description ? `<p>${task.description}</p>` : ''}

            </div>

        `;

        

        timelineContainer.appendChild(timelineItem);

    });

}