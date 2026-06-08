<template>
  <nav class="bg-gradient-to-r from-black via-gray-900 to-black w-full flex justify-between items-center px-6 sm:px-10 h-20 shadow-lg">
    <!-- Logo o Marca -->
    <div class="text-white text-2xl font-extrabold tracking-wide font-urbanist">
      El Tío Blandón
    </div>

    <!-- Botones por ruta -->
    <template v-if="routeName === 'landing'">
      <div class="flex gap-4">
        <RouterLink
          to="/login"
          class="px-4 py-2 border border-white text-white rounded-lg text-sm sm:text-base hover:bg-white hover:text-black transition duration-300"
        >
          Iniciar Sesión
        </RouterLink>
        <RouterLink
          to="/BookingPage"
          class="px-4 py-2 bg-white text-black rounded-lg text-sm sm:text-base font-semibold hover:bg-black hover:text-white border hover:border-white transition duration-300"
        >
          Agenda tu cita
        </RouterLink>
      </div>
    </template>

    <template v-else-if="routeName === 'login'">
      <RouterLink
        to="/register"
        class="px-4 py-2 bg-white text-black rounded-lg text-sm sm:text-base font-semibold hover:bg-black hover:text-white border hover:border-white transition duration-300"
      >
        Registrarse
      </RouterLink>
    </template>

    <template v-else-if="routeName === 'register'">
      <RouterLink
        to="/login"
        class="px-4 py-2 border border-white text-white rounded-lg text-sm sm:text-base hover:bg-white hover:text-black transition duration-300"
      >
        Iniciar Sesión
      </RouterLink>
    </template>
  </nav>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()
const routeName = computed(() => `${route.name}`)
</script>
