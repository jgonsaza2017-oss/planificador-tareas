const API_URL = 'http://localhost:8080/api/tasks';

class TaskManager {
  constructor(currentId = 0) {
    this.tasks = [];
    this.currentId = currentId;
  }

  _toBackendPayload(task) {
    const env = task.environment || 'Personal';
    const cat = task.category || 'Hogar';
    return {
      name: task.name,
      description: task.description || '',
      assignedTo: env + '::' + cat,
      dueDate: task.dueDate,
      status: task.status || 'PORHACER'
    };
  }

  _fromBackendPayload(apiTask) {
    let environment = 'Personal';
    let category = apiTask.assignedTo || 'Hogar';

    if (apiTask.assignedTo && apiTask.assignedTo.includes('::')) {
      const parts = apiTask.assignedTo.split('::');
      environment = parts[0] || 'Personal';
      category = parts[1] || 'Hogar';
    }

    return {
      id: apiTask.id,
      name: apiTask.name,
      description: apiTask.description || '',
      environment: environment,
      category: category,
      dueDate: apiTask.dueDate,
      status: apiTask.status || 'PORHACER'
    };
  }

  async addTask(name, description, environment, category, dueDate, status = 'PORHACER') {
    const nuevaTarea = {
      name: name,
      description: description,
      environment: environment,
      category: category,
      dueDate: dueDate,
      status: status
    };

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this._toBackendPayload(nuevaTarea))
      });
      if (!res.ok) throw new Error('Error al crear tarea en el servidor');
      const savedTask = await res.json();
      const mapped = this._fromBackendPayload(savedTask);
      this.tasks.push(mapped);
      localStorage.setItem('tasks', JSON.stringify(this.tasks));
      return mapped;
    } catch (err) {
      console.error('Error POST /api/tasks:', err);
      nuevaTarea.id = Date.now();
      this.tasks.push(nuevaTarea);
      return nuevaTarea;
    }
  }

  async deleteTask(taskId) {
    this.tasks = this.tasks.filter((t) => t.id !== taskId);
    try {
      await fetch(API_URL + '/' + taskId, { method: 'DELETE' });
      localStorage.setItem('tasks', JSON.stringify(this.tasks));
    } catch (err) {
      console.error('Error DELETE /api/tasks:', err);
    }
  }

  getTaskById(taskId) {
    return this.tasks.find((t) => t.id === taskId) || null;
  }

  async updateTask(task) {
    try {
      const res = await fetch(API_URL + '/' + task.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this._toBackendPayload(task))
      });
      if (!res.ok) throw new Error('Error al actualizar tarea');
      localStorage.setItem('tasks', JSON.stringify(this.tasks));
    } catch (err) {
      console.error('Error PUT /api/tasks:', err);
    }
  }

  save() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
    localStorage.setItem('currentId', String(this.currentId));
  }

  async load() {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('No se pudo conectar con la API');
      const apiTasks = await response.json();
      this.tasks = apiTasks.map((t) => this._fromBackendPayload(t));
      localStorage.setItem('tasks', JSON.stringify(this.tasks));
    } catch (error) {
      console.warn('Usando respaldo local por fallo de conexion:', error);
      const savedTasks = localStorage.getItem('tasks');
      if (savedTasks) {
        this.tasks = JSON.parse(savedTasks);
      }
    }
  }
}