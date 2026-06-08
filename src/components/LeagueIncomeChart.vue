<script setup>
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
} from "chart.js";

import { Bar } from "vue-chartjs";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
);

const props = defineProps({
  ligas: Array
});

const chartData = {
  labels: props.ligas.map(liga => liga.nombre),

  datasets: [
    {
      label: "Ingresos Totales",

      data: props.ligas.map(
        liga => liga.ingresosTotales
      )
    }
  ]
};

const chartOptions = {
  responsive: true
};
</script>

<template>
  <div style="width: 900px;">
    <Bar
      :data="chartData"
      :options="chartOptions"
    />
  </div>
</template>