<script setup>
// ─── Librerías externas ───────────────────────────────────────────────────────
import * as ss from "simple-statistics";

// ─── Vue ──────────────────────────────────────────────────────────────────────
import { ref, onMounted, computed } from "vue";

// ─── Firebase ─────────────────────────────────────────────────────────────────
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig";

// ─── Componentes ──────────────────────────────────────────────────────────────
import Filters from "../components/Filters.vue";
import DynamicChart from "../components/DynamicChart.vue";


// ─────────────────────────────────────────────────────────────────────────────
// ESTADO PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────

const ligas   = ref([]);
const equipos = ref([]);

const filtros = ref({
  tipo:        "ligas",
  estadistica: "ingresosTotales",
  grafico:     "bar",
});


// ─────────────────────────────────────────────────────────────────────────────
// FILTRO DE LIGA PARA ANÁLISIS
// ─────────────────────────────────────────────────────────────────────────────

const ligaAnalisis = ref("");

const ligasDisponibles = computed(() => [
  ...new Set(equipos.value.map((e) => e.liga).filter(Boolean)),
]);

const equiposLiga = computed(() => {
  if (!ligaAnalisis.value) return equipos.value;
  return equipos.value.filter((equipo) => equipo.liga === ligaAnalisis.value);
});


// ─────────────────────────────────────────────────────────────────────────────
// COMPARACIÓN MANUAL DE EQUIPOS
// ─────────────────────────────────────────────────────────────────────────────

const busquedaEquipo       = ref("");
const equiposSeleccionados = ref([]);
const estadisticaEquipo    = ref("puntos");

const agregarEquipo = (id) => {
  if (!equiposSeleccionados.value.includes(id)) {
    equiposSeleccionados.value.push(id);
  }
};

const eliminarEquipo = (id) => {
  equiposSeleccionados.value = equiposSeleccionados.value.filter(
    (equipoId) => equipoId !== id
  );
};

const equiposFiltrados = computed(() => {
  const busqueda = busquedaEquipo.value.toLowerCase();
  if (!busqueda) return equipos.value;

  return equipos.value.filter((equipo) =>
    equipo.nombre.toLowerCase().includes(busqueda)
  );
});

const datosComparacion = computed(() =>
  equipos.value.filter((equipo) =>
    equiposSeleccionados.value.includes(equipo.id)
  )
);


// ─────────────────────────────────────────────────────────────────────────────
// ESTADÍSTICA DESCRIPTIVA
// ─────────────────────────────────────────────────────────────────────────────

const variableAnalisis = ref("puntos");

const estadisticas = computed(() => {
  const valores = equiposLiga.value
    .map((e) => Number(e[variableAnalisis.value]))
    .filter((v) => !isNaN(v));

  if (!valores.length) return null;

  return {
    media:     ss.mean(valores),
    mediana:   ss.median(valores),
    moda:      ss.mode(valores),
    minimo:    Math.min(...valores),
    maximo:    Math.max(...valores),
    rango:     Math.max(...valores) - Math.min(...valores),
    varianza:  ss.variance(valores),
    desviacion: ss.standardDeviation(valores),
    q1:  ss.quantile(valores, 0.25),
    q2:  ss.quantile(valores, 0.50),
    q3:  ss.quantile(valores, 0.75),
    p90: ss.quantile(valores, 0.90),
    p95: ss.quantile(valores, 0.95),
  };
});


// ─────────────────────────────────────────────────────────────────────────────
// CORRELACIÓN
// ─────────────────────────────────────────────────────────────────────────────

const variableX = ref("valorPlantilla");
const variableY = ref("puntos");

const correlacion = computed(() => {
  const x = equiposLiga.value
    .map((e) => Number(e[variableX.value]))
    .filter((v) => !isNaN(v));

  const y = equiposLiga.value
    .map((e) => Number(e[variableY.value]))
    .filter((v) => !isNaN(v));

  if (x.length < 2 || y.length < 2) return null;

  return ss.sampleCorrelation(x, y);
});


// ─────────────────────────────────────────────────────────────────────────────
// FIREBASE — CARGA DE DATOS
// ─────────────────────────────────────────────────────────────────────────────

const obtenerLigas = async () => {
  const snapshot = await getDocs(collection(db, "ligas"));
  ligas.value = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

const obtenerEquipos = async () => {
  const snapshot = await getDocs(collection(db, "equipos"));
  equipos.value = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

const actualizarFiltros = (nuevosFiltros) => {
  filtros.value = nuevosFiltros;
};

onMounted(() => {
  obtenerLigas();
  obtenerEquipos();
});
</script>


<!-- ─────────────────────────────────────────────────────────────────────────── -->
<!-- TEMPLATE                                                                    -->
<!-- ─────────────────────────────────────────────────────────────────────────── -->

<template>
  <div>

    <!-- ── Encabezado + filtros globales ──────────────────────────────────── -->
    <h1>Football Statistics Dashboard</h1>

    <Filters @updateFilters="actualizarFiltros" />

    <DynamicChart
      :datos="ligas"
      :estadistica="filtros.estadistica"
      :grafico="filtros.grafico"
      :tipo="filtros.tipo"
    />

    <hr style="margin: 40px 0;" />


    <!-- ── Comparación manual de equipos ──────────────────────────────────── -->
    <h2>Comparación Manual de Equipos</h2>

    <!-- Buscador -->
    <input
      v-model="busquedaEquipo"
      type="text"
      placeholder="Buscar equipo..."
      style="padding: 10px; width: 300px; margin-bottom: 20px;"
    />

    <!-- Lista de equipos disponibles -->
    <div style="width: 400px; height: 250px; overflow-y: auto; border: 1px solid #ccc; padding: 10px;">
      <div
        v-for="equipo in equiposFiltrados"
        :key="equipo.id"
        @dblclick="agregarEquipo(equipo.id)"
        style="padding: 8px; cursor: pointer; border-bottom: 1px solid #eee;"
      >
        {{ equipo.nombre }}
      </div>
    </div>

    <br /><br />

    <!-- Selector de estadística -->
    <label>Estadística a comparar:</label>
    <select v-model="estadisticaEquipo">
      <option value="puntos">Puntos</option>
      <option value="golesFavor">Goles Favor</option>
      <option value="golesContra">Goles Contra</option>
      <option value="victorias">Victorias</option>
      <option value="empates">Empates</option>
      <option value="derrotas">Derrotas</option>
      <option value="presupuesto">Presupuesto</option>
      <option value="valorPlantilla">Valor Plantilla</option>
      <option value="ingresosTotales">Ingresos Totales</option>
      <option value="ingresosTV">Ingresos TV</option>
      <option value="ingresosPatrocinios">Ingresos Patrocinios</option>
      <option value="ingresosEntradas">Ingresos Entradas</option>
      <option value="ingresosMerchandising">Ingresos Merchandising</option>
      <option value="ventasCamisetas">Ventas Camisetas</option>
      <option value="asistenciaPromedio">Asistencia Promedio</option>
    </select>

    <!-- Equipos seleccionados -->
    <p>Equipos seleccionados: {{ equiposSeleccionados.length }}</p>

    <div
      v-for="equipo in datosComparacion"
      :key="equipo.id"
      style="display: flex; gap: 10px; align-items: center; margin: 5px 0;"
    >
      <span>{{ equipo.nombre }}</span>
      <button @click="eliminarEquipo(equipo.id)">❌</button>
    </div>

    <!-- Gráfico de comparación -->
    <DynamicChart
      v-if="datosComparacion.length > 0"
      :datos="datosComparacion"
      :estadistica="estadisticaEquipo"
      :grafico="filtros.grafico"
      tipo="equipos"
    />

    <!-- Tabla de comparación -->
    <table
      v-if="datosComparacion.length > 0"
      border="1"
      style="margin-top: 30px; border-collapse: collapse;"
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


    <hr style="margin: 50px 0;" />


    <!-- ── Selector de liga para análisis ────────────────────────────────── -->
    <h2>🏆 Liga para análisis</h2>

    <select v-model="ligaAnalisis">
      <option value="">Todas las ligas</option>
      <option
        v-for="liga in ligasDisponibles"
        :key="liga"
        :value="liga"
      >
        {{ liga }}
      </option>
    </select>

    <p>Equipos analizados: {{ equiposLiga.length }}</p>

    <hr style="margin: 50px 0;" />


    <!-- ── Estadística descriptiva ─────────────────────────────────────────── -->
    <h2>📊 Estadística Descriptiva</h2>

    <select v-model="variableAnalisis">
      <option value="puntos">Puntos</option>
      <option value="victorias">Victorias</option>
      <option value="empates">Empates</option>
      <option value="derrotas">Derrotas</option>
      <option value="golesFavor">Goles Favor</option>
      <option value="golesContra">Goles Contra</option>
      <option value="presupuesto">Presupuesto</option>
      <option value="valorPlantilla">Valor Plantilla</option>
      <option value="ingresosTotales">Ingresos Totales</option>
      <option value="ventasCamisetas">Ventas Camisetas</option>
    </select>

    <table
      v-if="estadisticas"
      border="1"
      style="margin-top: 20px; border-collapse: collapse;"
    >
      <tr><td>Media</td>              <td>{{ estadisticas.media.toFixed(2) }}</td></tr>
      <tr><td>Mediana</td>            <td>{{ estadisticas.mediana.toFixed(2) }}</td></tr>
      <tr><td>Moda</td>               <td>{{ estadisticas.moda }}</td></tr>
      <tr><td>Mínimo</td>             <td>{{ estadisticas.minimo }}</td></tr>
      <tr><td>Máximo</td>             <td>{{ estadisticas.maximo }}</td></tr>
      <tr><td>Rango</td>              <td>{{ estadisticas.rango }}</td></tr>
      <tr><td>Varianza</td>           <td>{{ estadisticas.varianza.toFixed(2) }}</td></tr>
      <tr><td>Desviación estándar</td><td>{{ estadisticas.desviacion.toFixed(2) }}</td></tr>
      <tr><td>Q1</td>                 <td>{{ estadisticas.q1.toFixed(2) }}</td></tr>
      <tr><td>Q2</td>                 <td>{{ estadisticas.q2.toFixed(2) }}</td></tr>
      <tr><td>Q3</td>                 <td>{{ estadisticas.q3.toFixed(2) }}</td></tr>
      <tr><td>P90</td>                <td>{{ estadisticas.p90.toFixed(2) }}</td></tr>
      <tr><td>P95</td>                <td>{{ estadisticas.p95.toFixed(2) }}</td></tr>
    </table>


    <!-- Tabla de equipos usados en el análisis -->
    <table
      v-if="equiposLiga.length > 0"
      border="1"
      style="margin-top: 20px; border-collapse: collapse;"
    >
      <thead>
        <tr>
          <th>Equipo</th>
          <th>{{ variableAnalisis }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="equipo in equiposLiga"
          :key="equipo.id"
        >
          <td>{{ equipo.nombre }}</td>
          <td>{{ equipo[variableAnalisis] }}</td>
        </tr>
      </tbody>
    </table>


    <hr style="margin: 50px 0;" /> ────────────────────────────────────────────────────── -->
    <h2>🔗 Correlación</h2>

    <label>Variable X</label>
    <select v-model="variableX">
      <option value="valorPlantilla">Valor Plantilla</option>
      <option value="presupuesto">Presupuesto</option>
      <option value="ingresosTotales">Ingresos Totales</option>
      <option value="asistenciaPromedio">Asistencia</option>
    </select>

    <label style="margin-left: 20px;">Variable Y</label>
    <select v-model="variableY">
      <option value="puntos">Puntos</option>
      <option value="victorias">Victorias</option>
      <option value="golesFavor">Goles Favor</option>
    </select>

    <h3 v-if="correlacion !== null">
      Coeficiente: {{ correlacion.toFixed(3) }}
    </h3>

  </div>
</template>