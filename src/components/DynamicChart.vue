<script setup>
import { computed } from "vue";

import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  LineElement,
  RadialLinearScale,
  ArcElement,
  PointElement,
  CategoryScale,
  LinearScale
} from "chart.js";

import {
  Bar,
  Line,
  Pie,
  Radar
} from "vue-chartjs";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  BarElement,
  LineElement,
  ArcElement,
  PointElement,
  CategoryScale,
  LinearScale
);

const props = defineProps({
  datos: {
    type: Array,
    required: true
  },

  estadistica: {
    type: String,
    required: true
  },

  grafico: {
    type: String,
    required: true
  },

  tipo: {
    type: String,
    required: true
  }
});

/*
|--------------------------------------------------------------------------
| Nombres bonitos para mostrar en la gráfica
|--------------------------------------------------------------------------
*/

const nombresEstadisticas = {
  ingresosTotales: "Ingresos Totales",
  derechosTV: "Derechos Televisivos",
  asistenciaPromedio: "Asistencia Promedio",
  promedioGoles: "Promedio de Goles",
  valorMercadoTotal: "Valor de Mercado",
  presupuestoPromedio: "Presupuesto Promedio",

  golesFavor: "Goles a Favor",
  golesContra: "Goles en Contra",
  puntos: "Puntos",
  victorias: "Victorias",
  derrotas: "Derrotas",
  empates: "Empates",
  valorPlantilla: "Valor Plantilla",
  presupuesto: "Presupuesto",
  ventasCamisetas: "Ventas de Camisetas"
};

/*
|--------------------------------------------------------------------------
| Datos reactivos de la gráfica
|--------------------------------------------------------------------------
*/

const chartData = computed(() => ({

  labels: props.datos.map(item => item.nombre),

  datasets: [
    {
      label:
        nombresEstadisticas[props.estadistica] ||
        props.estadistica,

      data: props.datos.map(item => {

        const valor = item[props.estadistica];

        return valor ?? 0;

      }),

      borderWidth: 2
    }
  ]
}));
const radarData = computed(() => ({

  labels: [
    "Puntos",
    "Victorias",
    "Goles Favor",
    "Valor Plantilla",
    "Ingresos"
  ],

  datasets: props.datos.map(equipo => ({
    label: equipo.nombre,

    data: [
      equipo.puntos || 0,
      equipo.victorias || 0,
      equipo.golesFavor || 0,
      equipo.valorPlantilla || 0,
      equipo.ingresosTotales || 0
    ]
  }))

}));

/*
|--------------------------------------------------------------------------
| Opciones de la gráfica
|--------------------------------------------------------------------------
*/

const chartOptions = computed(() => ({

  responsive: true,

  plugins: {
    legend: {
      display: true
    },

    title: {
      display: true,

      text:
        `${props.tipo.toUpperCase()} - ${
          nombresEstadisticas[props.estadistica] ||
          props.estadistica
        }`
    }
  }

}));
</script>

<template>

  <div
    style="
      width: 100%;
      max-width: 1000px;
      margin: auto;
      margin-top: 30px;
    "
  >

    <!-- BARRAS -->

    <Bar
      v-if="grafico === 'bar'"
      :data="chartData"
      :options="chartOptions"
    />

    <!-- LINEAS -->

    <Line
      v-if="grafico === 'line'"
      :data="chartData"
      :options="chartOptions"
    />

    <!-- PASTEL -->

    <Pie
      v-if="grafico === 'pie'"
      :data="chartData"
      :options="chartOptions"
    />
    <Radar
  v-if="grafico === 'radar'"
  :data="radarData"
/>

  </div>

</template>