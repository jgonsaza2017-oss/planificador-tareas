class TaskManager {
  constructor(currentId = 0) {
    this.tasks = [];
    this.currentId = currentId;
  }

  addTask(name, description, environment, category, dueDate, status = 'PORHACER') {
    const task = {
      id: this.currentId++,
      name: name,
      description: description,
      environment: environment,
      category: category,
      dueDate: dueDate,
      status: status
    };

    this.tasks.push(task);
    return task;
  }

  deleteTask(taskId) {
    const updatedTasks = [];
    for (let i = 0; i < this.tasks.length; i++) {
      if (this.tasks[i].id !== taskId) {
        updatedTasks.push(this.tasks[i]);
      }
    }
    this.tasks = updatedTasks;
  }

  getTaskById(taskId) {
    for (let i = 0; i < this.tasks.length; i++) {
      if (this.tasks[i].id === taskId) {
        return this.tasks[i];
      }
    }
    return null;
  }

  save() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
    localStorage.setItem('currentId', String(this.currentId));
  }

  load() {
    const savedTasks = localStorage.getItem('tasks');
    const savedId = localStorage.getItem('currentId');

    if (savedTasks) {
      this.tasks = JSON.parse(savedTasks);
    }
    if (savedId) {
      this.currentId = Number(savedId);
    }
  }
}