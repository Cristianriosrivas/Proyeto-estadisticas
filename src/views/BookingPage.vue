<template>
  <div class="min-h-screen bg-black text-white font-urbanist flex items-center justify-center p-6">
    <div class="bg-gray-900 p-8 rounded-2xl shadow-lg w-full max-w-md space-y-6 animate-fade-in-up">
      <h2 class="text-2xl font-bold text-center mb-4">Agendar Cita</h2>

      <div class="bg-yellow-900 p-3 rounded text-sm text-yellow-300 border border-yellow-500">
        <p>
          Estimado cliente: si desea cancelar o aplazar su cita, debe comunicarse directamente con el barbero.
          En caso de llegar tarde más de 8 minutos, su turno será cancelado automáticamente para respetar el tiempo de los demás.
        </p>
      </div>

      <div>
        <label class="block mb-2">Tu nombre completo</label>
        <input type="text" v-model="nombreCliente" class="w-full p-2 rounded bg-gray-800 text-white" placeholder="Ej. Juan Pérez" />
      </div>

      <div>
        <label class="block mb-2">Número de celular</label>
        <input type="tel" v-model="telefonoCliente" class="w-full p-2 rounded bg-gray-800 text-white" placeholder="Ej. 3001234567" />
      </div>

      <div>
        <label class="block mb-2">Selecciona Barbero</label>
        <select v-model="barbero" class="w-full p-2 rounded bg-gray-800 text-white">
          <option disabled value="">-- Selecciona --</option>
          <option v-for="b in barberos" :key="b.id" :value="b.id">{{ b.nombre }}</option>
        </select>
      </div>

      <div>
        <label class="block mb-2">Fecha</label>
        <input type="date" v-model="fecha" class="w-full p-2 rounded bg-gray-800 text-white" />
      </div>

      <div>
        <label class="block mb-2">Hora</label>
        <input type="time" v-model="hora" class="w-full p-2 rounded bg-gray-800 text-white" />
      </div>

      <div>
        <label class="block mb-2">Tipo de corte</label>
        <input type="text" v-model="tipoCorte" class="w-full p-2 rounded bg-gray-800 text-white" placeholder="Ej. Corte degradado" />
      </div>

      <div>
        <label class="block mb-2">Foto del corte deseado</label>
        <input type="file" accept="image/*" @change="handleImageUpload" class="w-full text-white" />
      </div>

      <button @click="agendarCita" class="w-full py-3 bg-blue-600 rounded hover:bg-blue-700 font-semibold">
        Confirmar Cita
      </button>

      <p v-if="mensaje" class="text-center mt-4 text-sm text-yellow-400">{{ mensaje }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { db } from '../firebaseConfig'
import { collection, addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore'

const nombreCliente = ref('')
const telefonoCliente = ref('')
const barbero = ref('')
const fecha = ref('')
const hora = ref('')
const tipoCorte = ref('')
const imagen = ref(null)
const mensaje = ref('')
const barberos = [
  { id: 'barbero1', nombre: 'Brandon Gamboa' },
  { id: 'barbero2', nombre: 'Jesid Torres' },
]

const router = useRouter()
const handleImageUpload = (e) => {
  imagen.value = e.target.files[0]
}

const subirImagenCloudinary = async (archivo) => {
  const formData = new FormData()
  const publicId = `cortes_anonimos/${Date.now()}_${archivo.name.split('.')[0]}`
  formData.append('file', archivo)
  formData.append('upload_preset', 'anon_upload')
  formData.append('public_id', publicId)

  try {
    const res = await fetch('https://api.cloudinary.com/v1_1/db546rbgs/image/upload', {
      method: 'POST',
      body: formData
    })
    const data = await res.json()
    return { url: data.secure_url, publicId: data.public_id }
  } catch (err) {
    console.error('Error al subir imagen:', err)
    return { url: '', publicId: '' }
  }
}

const agendarCita = async () => {
  if (!nombreCliente.value || !telefonoCliente.value || !barbero.value || !fecha.value || !hora.value || !tipoCorte.value) {
    mensaje.value = 'Por favor completa todos los campos.'
    return
  }

  const datetime = new Date(`${fecha.value}T${hora.value}`)
  const inicio = new Date(datetime.getTime() - 40 * 60000)
  const fin = new Date(datetime.getTime() + 40 * 60000)

  const q = query(
    collection(db, 'citas_anonimas'),
    where('barberoId', '==', barbero.value),
    where('timestamp', '>=', Timestamp.fromDate(inicio)),
    where('timestamp', '<=', Timestamp.fromDate(fin))
  )

  const snapshot = await getDocs(q)
  if (!snapshot.empty) {
    mensaje.value = 'Este barbero ya tiene una cita cercana. Intenta otra hora.'
    return
  }

  let imagenUrl = '', imagenPublicId = ''
  if (imagen.value) {
    const result = await subirImagenCloudinary(imagen.value)
    imagenUrl = result.url
    imagenPublicId = result.publicId
  }

  await addDoc(collection(db, 'citas_anonimas'), {
    nombreCliente: nombreCliente.value,
    telefonoCliente: telefonoCliente.value,
    barberoId: barbero.value,
    fecha: fecha.value,
    hora: hora.value,
    tipoCorte: tipoCorte.value,
    fotoCorte: imagenUrl,
    imagenPublicId: imagenPublicId,
    timestamp: Timestamp.fromDate(datetime),
    creadoEn: Timestamp.now()
  })

  mensaje.value = '¡Cita agendada exitosamente!'
  setTimeout(() => router.push('/'), 2000)
}
</script>
