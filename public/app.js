import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Configuración Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCCNZJ_51aR2wLOZf1Me8fN9SCAqRCRzjY",
  authDomain: "gestordepeliculas-6280d.firebaseapp.com",
  projectId: "gestordepeliculas-6280d",
  storageBucket: "gestordepeliculas-6280d.firebasestorage.app",
  messagingSenderId: "1009768378544",
  appId: "1:1009768378544:web:8d6eef278087acab8ecb75",
  measurementId: "G-F3GPYL9P3E"
};

// Inicializar Firebase y Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Referencias a inputs
const tituloInput = document.getElementById("titulo");
const anioInput = document.getElementById("anio");

// Función que llama el botón
window.crear = async function () {
  const titulo = tituloInput.value.trim();
  const anio = anioInput.value;

  if (!titulo || !anio) return;

  await addDoc(collection(db, "peliculas"), {
    titulo,
    anio: Number(anio),
    vista: false,
    nota: null,
    fechaCreacion: new Date()
  });

  tituloInput.value = "";
  anioInput.value = "";

  cargarPeliculas();
};

// Listar películas
async function cargarPeliculas() {
  const lista = document.getElementById("lista");
  lista.innerHTML = "";

  const querySnapshot = await getDocs(collection(db, "peliculas"));

  querySnapshot.forEach((docSnap) => {
    const peli = docSnap.data();
    const li = document.createElement("li");

    li.innerHTML = `
      <strong>${peli.titulo}</strong> (${peli.anio})<br>
      Estado: <b>${peli.vista ? "Vista" : "Pendiente"}</b>
    `;

    // BOTÓN CAMBIAR ESTADO
    const btnEstado = document.createElement("button");
    btnEstado.textContent = peli.vista ? "Marcar como pendiente" : "Marcar como vista";
    btnEstado.onclick = () => cambiarEstado(docSnap.id, peli.vista);
    li.appendChild(btnEstado);

    // NOTA (solo si está vista)
    if (peli.vista) {
      if (peli.nota !== null) {
        const notaTexto = document.createElement("p");
        notaTexto.textContent = `⭐ Nota: ${peli.nota} / 10`;
        li.appendChild(notaTexto);
      } else {
        const inputNota = document.createElement("input");
        inputNota.type = "text";
        inputNota.placeholder = "Nota (0-10)";
        inputNota.classList.add("nota-input");

        const btnNota = document.createElement("button");
        btnNota.textContent = "Guardar nota";
        btnNota.onclick = () => guardarNota(docSnap.id, inputNota.value);

        li.appendChild(inputNota);
        li.appendChild(btnNota);
      }
    }

    // BORRAR
    const btnBorrar = document.createElement("button");
    btnBorrar.textContent = "Eliminar";
    btnBorrar.onclick = () => borrarPelicula(docSnap.id);
    li.appendChild(btnBorrar);

    lista.appendChild(li);
  });
}

// Cambiar estado vista/pendiente
async function cambiarEstado(id, vistaActual) {
  const ref = doc(db, "peliculas", id);

  if (vistaActual) {
    // Vuelve a pendiente y borra nota
    await updateDoc(ref, {
      vista: false,
      nota: null
    });
  } else {
    await updateDoc(ref, {
      vista: true
    });
  }

  cargarPeliculas();
}


// Marcar como vista
/* async function marcarVista(id) {
  await updateDoc(doc(db, "peliculas", id), { vista: true });
  cargarPeliculas();
} */

// Poner nota
async function guardarNota(id, valor) {
  const nota = Number(valor);

  if (isNaN(nota) || nota < 0 || nota > 10) {
    alert("La nota debe ser un número entre 0 y 10");
    return;
  }

  await updateDoc(doc(db, "peliculas", id), {
    nota
  });

  cargarPeliculas();
}

/* async function ponerNota(id, nota) {
  if (nota < 0 || nota > 10) return;
  await updateDoc(doc(db, "peliculas", id), { nota: Number(nota) });
} */

// Borrar
async function borrarPelicula(id) {
  await deleteDoc(doc(db, "peliculas", id));
  cargarPeliculas();
}

// Cargar al iniciar
cargarPeliculas();


