<script setup>

const emit = defineEmits([
  "updateFilters"
]);

const enviarFiltros = (event) => {

  emit("updateFilters", {

    tipo: event.target.form.tipo.value,

    estadistica:
      event.target.form.estadistica.value,

    grafico:
      event.target.form.grafico.value

  });

};

</script>

<template>

  <div style="margin-bottom:30px;">

    <form
      style="
        display:flex;
        gap:15px;
        align-items:center;
      "
    >

      <!-- Tipo -->
      <select
        name="tipo"
        @change="enviarFiltros"
      >

        <option value="ligas">
          Ligas
        </option>

        <option value="equipos">
          Equipos
        </option>

      </select>

      <!-- Estadística -->
      <select
        name="estadistica"
        @change="enviarFiltros"
      >

        <option value="ingresosTotales">
          Ingresos Totales
        </option>

        <option value="promedioGoles">
          Promedio Goles
        </option>

        <option value="asistenciaPromedio">
          Asistencia Promedio
        </option>

        <option value="valorMercadoTotal">
          Valor Mercado
        </option>

        <option value="presupuestoPromedio">
          Presupuesto Promedio
        </option>

        <option value="derechosTV">
          Derechos TV
        </option>

        <option value="audienciaMundial">
          Audiencia Mundial
        </option>

        <option value="numeroEquipos">
          Número Equipos
        </option>

      </select>

      <!-- Tipo gráfico -->
      <select
        name="grafico"
        @change="enviarFiltros"
      >

        <option value="bar">
          Barras
        </option>

        <option value="line">
          Líneas
        </option>

        <option value="pie">
          Pastel
        </option>

        

      </select>

    </form>

  </div>

</template>