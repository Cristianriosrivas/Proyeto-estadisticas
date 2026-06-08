<script setup>
import { ref, onMounted, computed } from "vue";
import {
  collection,
  getDocs
} from "firebase/firestore";

import { db } from "../firebaseConfig";

import Filters from "../components/Filters.vue";
import DynamicChart from "../components/DynamicChart.vue";

const ligas = ref([]);
const equipos = ref([]);

const filtros = ref({
  tipo: "ligas",
  estadistica: "ingresosTotales",
  grafico: "bar"
});

const busquedaEquipo = ref("");
const equiposSeleccionados = ref([]);
const agregarEquipo = (id) => {

  if (!equiposSeleccionados.value.includes(id)) {

    equiposSeleccionados.value.push(id);

  }

};
const estadisticaEquipo = ref("puntos");

const obtenerLigas = async () => {
  const querySnapshot = await getDocs(
    collection(db, "ligas")
  );

  ligas.value = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

const obtenerEquipos = async () => {
  const querySnapshot = await getDocs(
    collection(db, "equipos")
  );

  equipos.value = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

const actualizarFiltros = (nuevosFiltros) => {
  filtros.value = nuevosFiltros;
};

const equiposFiltrados = computed(() => {

  if (!busquedaEquipo.value) {
    return equipos.value;
  }

  return equipos.value.filter(equipo =>
    equipo.nombre
      .toLowerCase()
      .includes(busquedaEquipo.value.toLowerCase())
  );

});

const datosComparacion = computed(() => {

  return equipos.value.filter(equipo =>
    equiposSeleccionados.value.includes(equipo.id)
  );

});

onMounted(() => {
  obtenerLigas();
  obtenerEquipos();
});
</script>

<template>
  <div>

    <h1>
      Football Statistics Dashboard
    </h1>

    <Filters
      @updateFilters="actualizarFiltros"
    />

    <DynamicChart
      :datos="ligas"
      :estadistica="filtros.estadistica"
      :grafico="filtros.grafico"
      :tipo="filtros.tipo"
    />

    <hr style="margin:40px 0;" />

    <h2>
      Comparación Manual de Equipos
    </h2>

    <input
      v-model="busquedaEquipo"
      type="text"
      placeholder="Buscar equipo..."
      style="
        padding:10px;
        width:300px;
        margin-bottom:20px;
      "
    >

    <br>

    <div
  style="
    width:400px;
    height:250px;
    overflow-y:auto;
    border:1px solid #ccc;
    padding:10px;
  "
>
  <div
    v-for="equipo in equiposFiltrados"
    :key="equipo.id"
    @dblclick="agregarEquipo(equipo.id)"
    style="
      padding:8px;
      cursor:pointer;
      border-bottom:1px solid #eee;
    "
  >
    {{ equipo.nombre }}
  </div>
</div>

<br><br>

<label>
  Estadística a comparar:
</label>

<select v-model="estadisticaEquipo">

  <option value="puntos">Puntos</option>

  <option value="golesFavor">
    Goles Favor
  </option>

  <option value="golesContra">
    Goles Contra
  </option>

  <option value="victorias">
    Victorias
  </option>

  <option value="empates">
    Empates
  </option>

  <option value="derrotas">
    Derrotas
  </option>

  <option value="presupuesto">
    Presupuesto
  </option>

  <option value="valorPlantilla">
    Valor Plantilla
  </option>

  <option value="ingresosTotales">
    Ingresos Totales
  </option>

  <option value="ingresosTV">
    Ingresos TV
  </option>

  <option value="ingresosPatrocinios">
    Ingresos Patrocinios
  </option>

  <option value="ingresosEntradas">
    Ingresos Entradas
  </option>

  <option value="ingresosMerchandising">
    Ingresos Merchandising
  </option>

  <option value="ventasCamisetas">
    Ventas Camisetas
  </option>

  <option value="asistenciaPromedio">
    Asistencia Promedio
  </option>

</select>

    <p>
      Equipos seleccionados:
      {{ equiposSeleccionados.length }}
    </p>
    <div
  v-for="equipo in datosComparacion"
  :key="equipo.id"
  style="
    display:flex;
    gap:10px;
    align-items:center;
    margin:5px 0;
  "
>
  <span>
    {{ equipo.nombre }}
  </span>

  <button
    @click="
      equiposSeleccionados =
      equiposSeleccionados.filter(
        id => id !== equipo.id
      )
    "
  >
    ❌
  </button>
</div>

    <DynamicChart
  v-if="datosComparacion.length > 0"
  :datos="datosComparacion"
  :estadistica="estadisticaEquipo"
  :grafico="filtros.grafico"
  tipo="equipos"
    />

    <table
      v-if="datosComparacion.length > 0"
      border="1"
      style="
        margin-top:30px;
        border-collapse:collapse;
      "
    >
      <thead>
        <tr>
          <th>Equipo</th>
          <th>Puntos</th>
          <th>Goles</th>
          <th>Presupuesto</th>
          <th>Valor Plantilla</th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="equipo in datosComparacion"
          :key="equipo.id"
        >
          <td>{{ equipo.nombre }}</td>
          <td>{{ equipo.puntos }}</td>
          <td>{{ equipo.golesFavor }}</td>
          <td>{{ equipo.presupuesto }}</td>
          <td>{{ equipo.valorPlantilla }}</td>
        </tr>
      </tbody>
    </table>

  </div>
</template>


length 