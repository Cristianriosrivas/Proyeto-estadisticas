<template>
    
    <div class="flex flex-col justify-center items-center gap-3  w-full">
        <div>
            <template v-if="routeName === 'login'">
                <p class="text-gray-400">O Inicia Sesión Con</p>
            </template>

            <template v-if="routeName === 'register'">
                <p class="text-gray-400">O Regístrate Con</p>
            </template>
        </div>
        
        <div class="flex justify-center items-center gap-2 w-full">
        <!-- Ícono de Facebook -->
        <button
            class="w-1/4 h-auto rounded-lg border-2 border-darkblue bg-white hover:bg-darkblue hover:border-white"
            @mouseover="hoveredIcon = 'facebook'"
            @mouseleave="hoveredIcon = ''"
        >
            <font-awesome-icon
            :icon="['fab', 'facebook']"
            :style="{ color: hoveredIcon === 'facebook' ? '#FFFFFF' : '#1E232C' }"
            class="w-1/3 h-auto p-2"
            />
        </button>

        <!-- Ícono de Google -->
        <button
            class="w-1/4 h-auto rounded-lg border-2 border-darkblue bg-white hover:bg-darkblue hover:border-white"
            @mouseover="hoveredIcon = 'google'"
            @mouseleave="hoveredIcon = ''"
        >
            <font-awesome-icon
            :icon="['fab', 'google']"
            :style="{ color: hoveredIcon === 'google' ? '#FFFFFF' : '#1E232C' }"
            class="w-1/4 h-auto p-3"
            />
        </button>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { computed } from 'vue';

const route = useRoute();
const routeName = computed(() => `${route.name}`);

// Variable reactiva que almacena el ícono bajo el cursor
const hoveredIcon = ref('');
</script>