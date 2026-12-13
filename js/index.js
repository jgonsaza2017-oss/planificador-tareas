const taskManager = new TaskManager(0);

const newTaskForm = document.getElementById('newTaskForm');
const alertMessage = document.getElementById('alertMessage');
const tasksList = document.getElementById('tasksList');
const listaTareasUrgentes = document.getElementById('listaTareasUrgentes');
const inputBuscarTarea = document.getElementById('inputBuscarTarea');
const filtroAmbito = document.getElementById('filtroAmbito');

const editingTaskIdInput = document.getElementById('editingTaskId');
const tituloFormularioTarea = document.getElementById('tituloFormularioTarea');
const btnSubmitTarea = document.getElementById('btnSubmitTarea');
const btnCancelarEdicion = document.getElementById('btnCancelarEdicion');

const frases = [
  '«Los grandes proyectos no se construyen en un solo día, sino mediante pequeños avances constantes.»',
  '«La disciplina es el puente entre tus metas y tus logros.»',
  '«No busques perfección hoy; busca avanzar un paso más que ayer.»',
  '«Cada tarea completada libera espacio mental para crear algo mejor.»',
  '«Enfócate en lo importante hoy y tu yo del futuro te lo agradecerá.»'
];

function validFormFieldInput(data) {
  return data !== null && data !== undefined && data.trim() !== '';
}

function obtenerEstadoSemaforo(task) {
  if (task.status === 'DONE') {
    return {
      claseTarjeta: 'tarea-completada',
      claseBadge: 'bg-success',
      emoji: '🎉',
      etiqueta: 'Completada',
      nota: '¡Excelente trabajo! Meta cumplida.'
    };
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const partes = task.dueDate.split('-').map(Number);
  const fechaLimite = new Date(partes[0], partes[1] - 1, partes[2]);
  fechaLimite.setHours(0, 0, 0, 0);

  const diasDiferencia = Math.round((fechaLimite - hoy) / (1000 * 60 * 60 * 24));

  if (diasDiferencia < 0) {
    return {
      claseTarjeta: 'tarea-roja',
      claseBadge: 'bg-danger',
      emoji: '😢',
      etiqueta: `Vencida (${Math.abs(diasDiferencia)}d de retraso)`,
      nota: 'Esta tarea te extraña… ¡Hoy es buen momento para rescatarla!'
    };
  }

  if (diasDiferencia <= 1) {
    return {
      claseTarjeta: 'tarea-amarilla',
      claseBadge: 'bg-warning text-dark',
      emoji: '🤔',
      etiqueta: diasDiferencia === 0 ? 'Vence hoy' : 'Vence mañana',
      nota: '¡Aún estás a tiempo! Dedícale un bloque de enfoque.'
    };
  }

  return {
    claseTarjeta: 'tarea-azul',
    claseBadge: 'bg-primary',
    emoji: '😊',
    etiqueta: `En ${diasDiferencia} días`,
    nota: 'Vas al día, tienes buen margen para completarla.'
  };
}

function crearHtmlTarea(task) {
  const semaforo = obtenerEstadoSemaforo(task);
  const iconoAmbito = task.environment === 'Empresa' ? '🏢' : '🏡';
  const botonCompletar = task.status !== 'DONE'
    ? `<button type="button" class="btn btn-sm btn-outline-success done-button">✓ Completar</button>`
    : `<span class="badge bg-success-subtle text-success border border-success-subtle">Lograda 🎉</span>`;

  const fondoCat = localStorage.getItem('bg_' + task.category);
  const estiloFondoTarjeta = fondoCat
    ? `style="background-image: linear-gradient(rgba(10, 10, 14, 0.72), rgba(10, 10, 14, 0.84)), url(${fondoCat});"`
    : '';

  return `
    <div class="col-12" data-task-id="${task.id}">
      <div class="tarjeta-tarea ${semaforo.claseTarjeta}" ${estiloFondoTarjeta}>
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
          <div>
            <span class="badge ${semaforo.claseBadge} me-1">${semaforo.emoji} ${semaforo.etiqueta}</span>
            <span class="badge bg-light text-dark border">${iconoAmbito} ${task.environment} · ${task.category}</span>
          </div>
          <small><i class="bi bi-calendar-event me-1"></i>${task.dueDate}</small>
        </div>

        <h3 class="h6 fw-bold titulo-tarea mb-1">${task.name}</h3>
        <p class="small mb-2">${task.description}</p>
        <p class="small fst-italic mb-3">${semaforo.nota}</p>

        <div class="d-flex justify-content-end align-items-center gap-2">
          ${botonCompletar}
          <button type="button" class="btn btn-sm btn-outline-light edit-button">Editar</button>
          <button type="button" class="btn btn-sm btn-outline-danger delete-button">Eliminar</button>
        </div>
      </div>
    </div>
  `;
}

function render() {
  const textoBusqueda = inputBuscarTarea.value.toLowerCase().trim();
  const ambitoSeleccionado = filtroAmbito.value;

  const tareasFiltradas = taskManager.tasks.filter(function (task) {
    const coincideTexto =
      task.name.toLowerCase().includes(textoBusqueda) ||
      task.description.toLowerCase().includes(textoBusqueda) ||
      task.category.toLowerCase().includes(textoBusqueda);
    const coincideAmbito = ambitoSeleccionado === 'ALL' || task.environment === ambitoSeleccionado;
    return coincideTexto && coincideAmbito;
  });

  if (tareasFiltradas.length === 0) {
    tasksList.innerHTML = `
      <div class="col-12">
        <div class="tarjeta-cristal p-4 text-center small">
          No hay tareas que coincidan con tu búsqueda o filtro actual.
        </div>
      </div>`;
  } else {
    tasksList.innerHTML = tareasFiltradas.map(crearHtmlTarea).join('');
  }

  actualizarDashboard();
  dibujarCalendario();
}

function actualizarDashboard() {
  const total = taskManager.tasks.length;
  let completadas = 0;
  let azules = 0;
  let amarillas = 0;
  let rojas = 0;
  const urgentes = [];

  for (let i = 0; i < taskManager.tasks.length; i++) {
    const task = taskManager.tasks[i];
    const info = obtenerEstadoSemaforo(task);

    if (task.status === 'DONE') {
      completadas++;
    } else if (info.claseTarjeta === 'tarea-roja') {
      rojas++;
      urgentes.push(crearHtmlTarea(task));
    } else if (info.claseTarjeta === 'tarea-amarilla') {
      amarillas++;
      urgentes.push(crearHtmlTarea(task));
    } else {
      azules++;
    }
  }

  const porcentaje = total === 0 ? 0 : Math.round((completadas / total) * 100);

  document.getElementById('textoAvanceDiario').textContent = `${porcentaje}% (${completadas}/${total})`;
  document.getElementById('porcentajeDashboard').textContent = `${porcentaje}%`;
  document.getElementById('barraProgresoDashboard').style.width = `${porcentaje}%`;
  document.getElementById('subtextoDashboard').textContent = `${completadas} de ${total} actividades completadas`;

  document.getElementById('contadorCompletadas').textContent = completadas;
  document.getElementById('contadorAzules').textContent = azules;
  document.getElementById('contadorAmarillas').textContent = amarillas;
  document.getElementById('contadorRojas').textContent = rojas;

  const mensajeEstado = document.getElementById('mensajeEstadoDashboard');
  if (total === 0) {
    mensajeEstado.textContent = 'Aún no hay tareas registradas. Agrega una desde «Mis Tareas» para comenzar.';
  } else if (porcentaje === 100) {
    mensajeEstado.textContent = '🎉 ¡Increíble! Completaste el 100% de tus tareas planificadas.';
  } else if (rojas > 0) {
    mensajeEstado.textContent = `Tienes ${rojas} tarea(s) vencida(s) esperando ser rescatadas hoy.`;
  } else {
    mensajeEstado.textContent = 'Vas a muy buen ritmo. Mantén el enfoque en tus próximas entregas.';
  }

  listaTareasUrgentes.innerHTML = urgentes.length > 0
    ? urgentes.join('')
    : '<p class="small mb-0">Todo en orden. No tienes tareas vencidas ni próximas a vencer.</p>';
}

function salirModoEdicion() {
  editingTaskIdInput.value = '';
  tituloFormularioTarea.textContent = 'Registrar Tarea';
  btnSubmitTarea.textContent = '+ Guardar tarea';
  btnCancelarEdicion.classList.add('d-none');
  newTaskForm.reset();
}

btnCancelarEdicion.addEventListener('click', salirModoEdicion);

newTaskForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  const nameInput = document.getElementById('newTaskNameInput');
  const descInput = document.getElementById('newTaskDescription');
  const envInput = document.getElementById('newTaskEnvironment');
  const catInput = document.getElementById('newTaskCategory');
  const dateInput = document.getElementById('newTaskDueDate');
  const statusInput = document.getElementById('newTaskStatus');

  const esValido =
    validFormFieldInput(nameInput.value) &&
    validFormFieldInput(descInput.value) &&
    validFormFieldInput(dateInput.value) &&
    validFormFieldInput(statusInput.value);

  if (!esValido) {
    alertMessage.classList.remove('d-none');
    return;
  }

  alertMessage.classList.add('d-none');

  const idEnEdicion = editingTaskIdInput.value;

  if (idEnEdicion !== '') {
    const task = taskManager.getTaskById(Number(idEnEdicion));
    if (task) {
      task.name = nameInput.value.trim();
      task.description = descInput.value.trim();
      task.environment = envInput.value;
      task.category = catInput.value;
      task.dueDate = dateInput.value;
      task.status = statusInput.value;
      await taskManager.updateTask(task);
    }
    salirModoEdicion();
  } else {
    await taskManager.addTask(
      nameInput.value.trim(),
      descInput.value.trim(),
      envInput.value,
      catInput.value,
      dateInput.value,
      statusInput.value
    );
    newTaskForm.reset();
  }

  if (statusInput.value === 'DONE' && typeof confetti === 'function') {
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
  }

  taskManager.save();
  render();
});

async function manejarClickTarjeta(event) {
  const contenedor = event.target.closest('[data-task-id]');
  if (!contenedor) return;

  const taskId = Number(contenedor.dataset.taskId);

  if (event.target.classList.contains('edit-button')) {
    const task = taskManager.getTaskById(taskId);
    if (task) {
      cambiarVista('vista-tareas');
      editingTaskIdInput.value = task.id;
      document.getElementById('newTaskNameInput').value = task.name;
      document.getElementById('newTaskDescription').value = task.description;
      document.getElementById('newTaskEnvironment').value = task.environment;
      document.getElementById('newTaskCategory').value = task.category;
      document.getElementById('newTaskDueDate').value = task.dueDate;
      document.getElementById('newTaskStatus').value = task.status;

      tituloFormularioTarea.textContent = 'Editar Tarea';
      btnSubmitTarea.textContent = 'Guardar cambios';
      btnCancelarEdicion.classList.remove('d-none');
      document.getElementById('newTaskNameInput').focus();
    }
  }

  if (event.target.classList.contains('done-button')) {
    const task = taskManager.getTaskById(taskId);
    if (task) {
      task.status = 'DONE';
      await taskManager.updateTask(task);
      taskManager.save();
      render();
      if (typeof confetti === 'function') {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 } });
      }
    }
  }

  if (event.target.classList.contains('delete-button')) {
    await taskManager.deleteTask(taskId);
    if (Number(editingTaskIdInput.value) === taskId) {
      salirModoEdicion();
    }
    taskManager.save();
    render();
  }
}

tasksList.addEventListener('click', manejarClickTarjeta);
listaTareasUrgentes.addEventListener('click', manejarClickTarjeta);

inputBuscarTarea.addEventListener('input', render);
filtroAmbito.addEventListener('change', render);

// Navegación del menú inferior
const botonesMenu = document.querySelectorAll('.btn-menu');
const vistas = document.querySelectorAll('.vista-app');

function cambiarVista(idDestino) {
  vistas.forEach(function (vista) {
    vista.classList.add('d-none');
  });
  document.getElementById(idDestino).classList.remove('d-none');

  botonesMenu.forEach(function (btn) {
    btn.classList.toggle('activo', btn.dataset.target === idDestino);
  });
}

botonesMenu.forEach(function (btn) {
  btn.addEventListener('click', function () {
    cambiarVista(btn.dataset.target);
  });
});

document.querySelectorAll('.ir-a-tareas').forEach(function (btn) {
  btn.addEventListener('click', function () {
    cambiarVista('vista-tareas');
  });
});

// Cambio de entorno visual
const btnEmpresa = document.getElementById('btnEmpresa');
const btnPersonal = document.getElementById('btnPersonal');

btnEmpresa.addEventListener('click', function () {
  document.body.classList.remove('modo-personal');
  document.body.classList.add('modo-empresa');
  btnEmpresa.classList.add('activo');
  btnPersonal.classList.remove('activo');
});

btnPersonal.addEventListener('click', function () {
  document.body.classList.remove('modo-empresa');
  document.body.classList.add('modo-personal');
  btnPersonal.classList.add('activo');
  btnEmpresa.classList.remove('activo');
});

// Fondo suave por categoría (aplicado solo dentro de las tarjetas de esa categoría)
const selectCategoria = document.getElementById('newTaskCategory');
const inputFondoCategoria = document.getElementById('inputFondoCategoria');
const capaFondoPersonalizado = document.getElementById('capaFondoPersonalizado');
const btnQuitarFondo = document.getElementById('btnQuitarFondo');

function aplicarFondoCategoria() {
  if (capaFondoPersonalizado) {
    capaFondoPersonalizado.style.backgroundImage = 'none';
  }
}

inputFondoCategoria.addEventListener('change', function (event) {
  const archivo = event.target.files[0];
  if (!archivo) return;

  const lector = new FileReader();
  lector.onload = function (e) {
    const imagenBase64 = e.target.result;
    try {
      localStorage.setItem('bg_' + selectCategoria.value, imagenBase64);
      render();
    } catch (error) {
      alert('La imagen es demasiado pesada para guardarse. Intenta con una imagen más ligera.');
    }
  };
  lector.readAsDataURL(archivo);
});

btnQuitarFondo.addEventListener('click', function () {
  localStorage.removeItem('bg_' + selectCategoria.value);
  inputFondoCategoria.value = '';
  render();
});

// Categorías personalizadas
const btnMostrarNuevaCategoria = document.getElementById('btnMostrarNuevaCategoria');
const cajaNuevaCategoria = document.getElementById('cajaNuevaCategoria');
const inputCategoriaPersonalizada = document.getElementById('inputCategoriaPersonalizada');
const btnGuardarCategoria = document.getElementById('btnGuardarCategoria');

function cargarCategoriasPersonalizadas() {
  const guardadas = JSON.parse(localStorage.getItem('customCategories') || '[]');
  guardadas.forEach(function (cat) {
    const existe = Array.from(selectCategoria.options).some(function (opt) {
      return opt.value === cat;
    });
    if (!existe) {
      const opcion = document.createElement('option');
      opcion.value = cat;
      opcion.textContent = '📌 ' + cat;
      selectCategoria.appendChild(opcion);
    }
  });
}

btnMostrarNuevaCategoria.addEventListener('click', function () {
  cajaNuevaCategoria.classList.toggle('d-none');
  if (!cajaNuevaCategoria.classList.contains('d-none')) {
    inputCategoriaPersonalizada.focus();
  }
});

btnGuardarCategoria.addEventListener('click', function () {
  const nuevaCat = inputCategoriaPersonalizada.value.trim();
  if (!nuevaCat) return;

  const guardadas = JSON.parse(localStorage.getItem('customCategories') || '[]');
  if (!guardadas.includes(nuevaCat)) {
    guardadas.push(nuevaCat);
    localStorage.setItem('customCategories', JSON.stringify(guardadas));
  }

  cargarCategoriasPersonalizadas();
  selectCategoria.value = nuevaCat;

  inputCategoriaPersonalizada.value = '';
  cajaNuevaCategoria.classList.add('d-none');
});

cargarCategoriasPersonalizadas();

// Reproductor Spotify
const inputUrlSpotify = document.getElementById('inputUrlSpotify');
const btnCargarSpotify = document.getElementById('btnCargarSpotify');
const reproductorSpotify = document.getElementById('reproductorSpotify');

const spotifyGuardado = localStorage.getItem('spotifyEmbedUrl');
if (spotifyGuardado) {
  reproductorSpotify.src = spotifyGuardado;
}

btnCargarSpotify.addEventListener('click', function () {
  const urlCruda = inputUrlSpotify.value.trim();
  if (!urlCruda.includes('open.spotify.com')) return;

  const urlEmbed = urlCruda.replace('open.spotify.com/', 'open.spotify.com/embed/');
  reproductorSpotify.src = urlEmbed;
  localStorage.setItem('spotifyEmbedUrl', urlEmbed);
  inputUrlSpotify.value = '';
});

// Frases motivacionales
let indiceFrase = 0;
document.getElementById('btnNuevaFrase').addEventListener('click', function () {
  indiceFrase = (indiceFrase + 1) % frases.length;
  document.getElementById('fraseMotivacional').textContent = frases[indiceFrase];
});

// Calendario mensual
function dibujarCalendario() {
  const cuadricula = document.getElementById('cuadriculaCalendario');
  const titulo = document.getElementById('tituloMesCalendario');
  const cajaTareasDia = document.getElementById('tareasDiaCalendario');

  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = ahora.getMonth();

  const nombreMes = ahora.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  titulo.textContent = nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1);

  const primerDia = new Date(anio, mes, 1).getDay();
  const desfase = primerDia === 0 ? 6 : primerDia - 1;
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();

  let html = '';
  for (let i = 0; i < desfase; i++) {
    html += '<div></div>';
  }

  for (let d = 1; d <= diasEnMes; d++) {
    const fechaStr = `${anio}-${String(mes + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const tareasDelDia = taskManager.tasks.filter(function (t) {
      return t.dueDate === fechaStr;
    });
    const esHoy = d === ahora.getDate();

    html += `
      <div class="dia-calendario ${tareasDelDia.length > 0 ? 'con-tareas' : ''} ${esHoy ? 'hoy' : ''}" data-date="${fechaStr}">
        <div>${d}</div>
        ${tareasDelDia.length > 0 ? `<small class="d-block" style="font-size:0.7rem;">${tareasDelDia.length} tarea(s)</small>` : ''}
      </div>
    `;
  }

  cuadricula.innerHTML = html;

  cuadricula.querySelectorAll('.dia-calendario[data-date]').forEach(function (celda) {
    celda.addEventListener('click', function () {
      const fechaSeleccionada = celda.dataset.date;
      const coincidencias = taskManager.tasks.filter(function (t) {
        return t.dueDate === fechaSeleccionada;
      });

      if (coincidencias.length === 0) {
        cajaTareasDia.innerHTML = `<p class="small mb-0">No hay tareas programadas para el <strong>${fechaSeleccionada}</strong>.</p>`;
      } else {
        cajaTareasDia.innerHTML = `
          <h3 class="h6 fw-bold mb-2">Tareas para el ${fechaSeleccionada}:</h3>
          <div class="row g-2">${coincidencias.map(crearHtmlTarea).join('')}</div>
        `;
      }
    });
  });
}

// Saludo personalizado e ingreso de nombre
const saludoUsuario = document.getElementById('saludoUsuario');
const btnCambiarNombre = document.getElementById('btnCambiarNombre');
const btnEditarUsuario = document.getElementById('btnEditarUsuario');
const btnAlternarTema = document.getElementById('btnAlternarTema');
const iconoTemaPildora = document.getElementById('iconoTemaPildora');

function cargarNombreUsuario() {
  let nombre = localStorage.getItem('planner_user_name');
  if (!nombre) {
    nombre = prompt('¡Bienvenido! ¿Cómo te llamas?', 'Johan GS') || 'Johan GS';
    localStorage.setItem('planner_user_name', nombre.trim());
  }
  saludoUsuario.textContent = `Hey, hola ${nombre}`;
}

function editarNombreUsuario() {
  const actual = localStorage.getItem('planner_user_name') || 'Johan GS';
  const nuevo = prompt('Escribe tu nombre para el saludo:', actual);
  if (nuevo && nuevo.trim() !== '') {
    localStorage.setItem('planner_user_name', nuevo.trim());
    saludoUsuario.textContent = `Hey, hola ${nuevo.trim()}`;
  }
}

btnCambiarNombre.addEventListener('click', editarNombreUsuario);
btnEditarUsuario.addEventListener('click', editarNombreUsuario);

btnAlternarTema.addEventListener('click', function () {
  const esPersonal = document.body.classList.contains('modo-personal');
  if (esPersonal) {
    btnEmpresa.click();
    iconoTemaPildora.className = 'bi bi-sun';
  } else {
    btnPersonal.click();
    iconoTemaPildora.className = 'bi bi-moon-stars';
  }
});

cargarNombreUsuario();

async function iniciarAplicacion() {
  aplicarFondoCategoria();
  await taskManager.load();
  render();
}

iniciarAplicacion();