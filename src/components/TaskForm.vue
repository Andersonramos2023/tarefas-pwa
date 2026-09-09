<script setup>
import { ref, watch } from 'vue'

import tasksApi from '../api/tasksApi.js'
import geocodingApi from '../api/geocodingApi.js'
import CameraCapture from './CameraCapture.vue'
import TaskLocationMap from './TaskLocationMap.vue'
import { useGeolocation } from '../composables/useGeolocation.js'

// ======================================================
// PROPS / EMITS
// ======================================================

const props = defineProps({
  editingTask: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['add', 'update', 'cancel'])

// ======================================================
// TAREFA
// ======================================================

const newTask = ref('')

// ======================================================
// IMAGEM
// ======================================================

const previewUrl = ref(null)
const imgAttachmentKey = ref(null)
const uploading = ref(false)

// ======================================================
// CÂMERA
// ======================================================

const showCameraCapture = ref(false)

const isMobileDevice = ref(
  /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  ),
)

// ======================================================
// GEOLOCALIZAÇÃO
// ======================================================

const {
  location,
  loadingLocation,
  locationError,
  requestCurrentLocation,
  setLocationFromTask,
  setLocationLabel,
  clearLocation,
} = useGeolocation()

// ======================================================
// CARREGAR TAREFA PARA EDIÇÃO
// ======================================================

watch(
  () => props.editingTask,
  (task) => {
    newTask.value = task ? task.title : ''

    // Limpa imagem anterior
    if (previewUrl.value) {
      URL.revokeObjectURL(previewUrl.value)
    }

    previewUrl.value = null
    imgAttachmentKey.value = null
    showCameraCapture.value = false

    // Carrega localização existente
    if (task) {
      setLocationFromTask(task)
    } else {
      clearLocation()
    }
  },
  { immediate: true },
)

// ======================================================
// IMAGEM
// ======================================================

async function handleImageChange(event) {
  const file = event.target.files[0]

  if (!file) return

  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
  }

  previewUrl.value = URL.createObjectURL(file)
  uploading.value = true

  try {
    const response = await tasksApi.uploadImage(file)

    imgAttachmentKey.value = response.data.attachment_key
  } catch (err) {
    console.error('Erro ao fazer upload da imagem', err)

    previewUrl.value = null
    imgAttachmentKey.value = null
  } finally {
    uploading.value = false
  }
}

// ======================================================
// CÂMERA
// ======================================================

function handleCameraCapture(data) {
  previewUrl.value = data.previewUrl
  imgAttachmentKey.value = data.attachmentKey
  showCameraCapture.value = false
}

// ======================================================
// GEOLOCALIZAÇÃO
// ======================================================

async function handleGetLocation() {
  const captured = await requestCurrentLocation()

  // Se houve erro ou usuário negou
  if (!captured) return

  try {
    const address = await geocodingApi.reverse(
      captured.latitude,
      captured.longitude,
    )

    setLocationLabel(address?.label)
  } catch (error) {
    console.error('Erro ao buscar endereço:', error)

    // A localização continua válida mesmo se o endereço falhar
    locationError.value =
      'Localização obtida, mas não foi possível identificar a rua.'
  }
}

// ======================================================
// REMOVER LOCALIZAÇÃO
// ======================================================

function handleRemoveLocation() {
  clearLocation()
}

// ======================================================
// SALVAR TAREFA
// ======================================================

function handleSubmit() {
  if (!newTask.value.trim()) return

  const payload = {
    // Tarefa
    title: newTask.value.trim(),

    // Imagem
    imgAttachmentKey: imgAttachmentKey.value,

    // ==================================================
    // LOCALIZAÇÃO
    // ==================================================

    latitude: location.value?.latitude ?? null,

    longitude: location.value?.longitude ?? null,

    geolocation_accuracy:
      location.value?.accuracy ?? null,

    geolocation_timestamp: location.value?.timestamp
      ? new Date(location.value.timestamp).toISOString()
      : null,

    location_label:
      location.value?.label ?? null,
  }

  console.log('Payload enviado:', payload)

  // ====================================================
  // EDITAR
  // ====================================================

  if (props.editingTask) {
    emit(
      'update',
      props.editingTask.id,
      payload,
    )
  }

  // ====================================================
  // CRIAR
  // ====================================================

  else {
    emit('add', payload)
  }

  // ====================================================
  // LIMPAR FORMULÁRIO
  // ====================================================

  newTask.value = ''

  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
  }

  previewUrl.value = null
  imgAttachmentKey.value = null
  showCameraCapture.value = false

  clearLocation()
}

// ======================================================
// CANCELAR
// ======================================================

function handleCancel() {
  newTask.value = ''

  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
  }

  previewUrl.value = null
  imgAttachmentKey.value = null
  showCameraCapture.value = false

  clearLocation()

  emit('cancel')
}
</script>

<template>
  <form
    class="task-form"
    @submit.prevent="handleSubmit"
  >

    <!-- =================================================
         TAREFA
    ================================================== -->

    <div class="task-row">

      <input
        v-model="newTask"
        type="text"
        placeholder="Nova tarefa..."
        class="task-input"
      />

      <button
        type="submit"
        class="task-button"
        :disabled="uploading || loadingLocation"
      >
        {{ editingTask ? 'Alterar' : 'Adicionar' }}
      </button>

      <button
        v-if="editingTask"
        type="button"
        class="task-button-cancel"
        @click="handleCancel"
      >
        Cancelar
      </button>

    </div>

    <!-- =================================================
         IMAGEM
    ================================================== -->

    <div class="image-section">

      <img
        v-if="previewUrl || editingTask?.img_url"
        :src="previewUrl || editingTask?.img_url"
        class="image-preview"
        alt="Imagem da tarefa"
      />

      <label
        class="image-label"
        :class="{ disabled: uploading }"
      >

        <span
          v-if="uploading"
          class="upload-status"
        >
          Enviando...
        </span>

        <span v-else>
          {{
            previewUrl || editingTask?.img_url
              ? 'Trocar imagem'
              : isMobileDevice
                ? 'Fotografar'
                : 'Adicionar imagem'
          }}
        </span>

        <input
          type="file"
          accept="image/jpeg,image/png"
          capture="environment"
          class="image-input"
          :disabled="uploading"
          @change="handleImageChange"
        />

      </label>

      <!-- =================================================
           CÂMERA
      ================================================== -->

      <button
        type="button"
        class="camera-button"
        :class="{ active: showCameraCapture }"
        @click="showCameraCapture = !showCameraCapture"
      >

        <span class="camera-icon">
          {{ showCameraCapture ? '×' : '◉' }}
        </span>

        <span>
          {{
            showCameraCapture
              ? 'Fechar câmera'
              : 'Preview ao vivo'
          }}
        </span>

      </button>

    </div>

    <!-- =================================================
         PREVIEW DA CÂMERA
    ================================================== -->

    <div
      v-if="showCameraCapture"
      class="camera-preview-container"
    >

      <div class="camera-header">

        <div>
          <strong>Preview da câmera</strong>

          <span>
            Visualização ao vivo
          </span>
        </div>

        <button
          type="button"
          class="camera-close"
          @click="showCameraCapture = false"
        >
          ×
        </button>

      </div>

      <CameraCapture
        @captured="handleCameraCapture"
      />

    </div>

    <!-- =================================================
         LOCALIZAÇÃO
    ================================================== -->

    <div class="location-section">

      <div class="location-header">

        <div>

          <strong>📍 Localização</strong>

          <span>
            Adicione a localização da tarefa
          </span>

        </div>

      </div>

      <!-- =================================================
           BOTÃO CAPTURAR
      ================================================== -->

      <button
        v-if="!location"
        type="button"
        class="location-button"
        :disabled="loadingLocation"
        @click="handleGetLocation"
      >

        <span class="location-icon">
          {{ loadingLocation ? '⏳' : '📍' }}
        </span>

        <span>
          {{
            loadingLocation
              ? 'Obtendo localização...'
              : 'Adicionar localização'
          }}
        </span>

      </button>

      <!-- =================================================
           LOCALIZAÇÃO OBTIDA
      ================================================== -->

      <div
        v-if="location"
        class="location-result"
      >

        <div class="location-info">

          <strong>
            📍 Localização capturada
          </strong>

          <!-- ENDEREÇO -->

          <span
            v-if="location.label"
            class="location-address"
          >
            {{ location.label }}
          </span>

          <span
            v-else
            class="location-address"
          >
            Endereço não identificado
          </span>

      
        </div>

        <!-- =================================================
             AÇÕES
        ================================================== -->

        <div class="location-actions">

          <button
            type="button"
            class="location-refresh"
            :disabled="loadingLocation"
            @click="handleGetLocation"
          >

            {{
              loadingLocation
                ? 'Atualizando...'
                : 'Atualizar'
            }}

          </button>

          <button
            type="button"
            class="location-remove"
            @click="handleRemoveLocation"
          >
            Remover localização
          </button>

        </div>

      </div>

      <!-- =================================================
           MAPA
      ================================================== -->

      <TaskLocationMap
        v-if="location"
        :location="location"
      />

      <!-- =================================================
           ERRO
      ================================================== -->

      <div
        v-if="locationError"
        class="location-error"
      >
        ⚠️ {{ locationError }}
      </div>

    </div>

  </form>
</template>

<style scoped>

/* ======================================================
   FORMULÁRIO
====================================================== */

.task-form {
  margin-bottom: 24px;
}

/* ======================================================
   LINHA DA TAREFA
====================================================== */

.task-row {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.task-input {
  flex: 1;
  padding: 12px;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s;
}

.task-input:focus {
  border-color: #4a90d9;
}

/* ======================================================
   BOTÃO PRINCIPAL
====================================================== */

.task-button {
  padding: 12px 20px;
  background-color: #4a90d9;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.task-button:hover:not(:disabled) {
  background-color: #357abd;
  transform: translateY(-1px);
}

.task-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ======================================================
   CANCELAR
====================================================== */

.task-button-cancel {
  padding: 12px 16px;
  background-color: transparent;
  color: #666;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.task-button-cancel:hover {
  border-color: #aaa;
  background: #f5f5f5;
}

/* ======================================================
   IMAGEM
====================================================== */

.image-section {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px;
  background: #f8f9fa;
  border: 1px dashed #ccc;
  border-radius: 10px;
}

.image-preview {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 7px;
  border: 1px solid #ddd;
  flex-shrink: 0;
}

.image-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 38px;
  padding: 8px 14px;
  background: white;
  border: 1.5px solid #4a90d9;
  color: #4a90d9;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.image-label:hover:not(.disabled) {
  background: #eaf2fb;
  transform: translateY(-1px);
}

.image-label.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.image-input {
  display: none;
}

.upload-status {
  color: #888;
}

/* ======================================================
   BOTÃO DA CÂMERA
====================================================== */

.camera-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 38px;
  padding: 8px 15px;
  background: #ffffff;
  color: #374151;
  border: 1.5px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.camera-button:hover {
  background: #f3f4f6;
  border-color: #9ca3af;
  transform: translateY(-1px);
}

.camera-button.active {
  background: #eff6ff;
  color: #2563eb;
  border-color: #60a5fa;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.12);
}

.camera-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  font-size: 1.1rem;
  font-weight: 700;
}

/* ======================================================
   ÁREA DA CÂMERA
====================================================== */

.camera-preview-container {
  width: 100%;
  margin-top: 8px;
  overflow: hidden;
  background: #111827;
  border: 1px solid #374151;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.camera-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  color: white;
  background: #1f2937;
}

.camera-header div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.camera-header strong {
  font-size: 0.9rem;
}

.camera-header span {
  color: #9ca3af;
  font-size: 0.75rem;
}

.camera-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: #374151;
  color: white;
  font-size: 1.3rem;
  line-height: 1;
  cursor: pointer;
  transition: background 0.2s ease;
}

.camera-close:hover {
  background: #4b5563;
}

/* ======================================================
   LOCALIZAÇÃO
====================================================== */

.location-section {
  margin-top: 12px;
  padding: 14px;
  background: #f8f9fa;
  border: 1px dashed #ccc;
  border-radius: 10px;
}

.location-header {
  margin-bottom: 10px;
}

.location-header div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.location-header strong {
  color: #374151;
  font-size: 0.95rem;
}

.location-header span {
  color: #6b7280;
  font-size: 0.78rem;
}

/* ======================================================
   BOTÃO LOCALIZAÇÃO
====================================================== */

.location-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 8px 15px;
  background: white;
  color: #2563eb;
  border: 1.5px solid #60a5fa;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.location-button:hover:not(:disabled) {
  background: #eff6ff;
  transform: translateY(-1px);
}

.location-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.location-icon {
  font-size: 1rem;
}

/* ======================================================
   RESULTADO DA LOCALIZAÇÃO
====================================================== */

.location-result {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  padding: 12px;
  background: white;
  border: 1px solid #dbeafe;
  border-radius: 8px;
}

.location-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.location-info strong {
  color: #2563eb;
  font-size: 0.9rem;
}

.location-address {
  color: #374151;
  font-size: 0.85rem;
  line-height: 1.4;
}

.coordinates {
  color: #6b7280;
  font-size: 0.75rem;
  line-height: 1.5;
}

.accuracy {
  color: #6b7280;
  font-size: 0.75rem;
}

/* ======================================================
   AÇÕES DA LOCALIZAÇÃO
====================================================== */

.location-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
}

.location-refresh,
.location-remove {
  padding: 7px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}

.location-refresh {
  background: #eff6ff;
  color: #2563eb;
  border: 1px solid #bfdbfe;
}

.location-refresh:hover:not(:disabled) {
  background: #dbeafe;
}

.location-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.location-remove {
  background: white;
  color: #dc2626;
  border: 1px solid #fecaca;
}

.location-remove:hover {
  background: #fef2f2;
}

/* ======================================================
   ERRO
====================================================== */

.location-error {
  margin-top: 8px;
  padding: 9px 10px;
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  border-radius: 7px;
  font-size: 0.8rem;
  line-height: 1.4;
}

/* ======================================================
   MOBILE
====================================================== */

@media (max-width: 600px) {

  .task-row {
    flex-wrap: wrap;
  }

  .task-input {
    width: 100%;
    flex-basis: 100%;
  }

  .task-button,
  .task-button-cancel {
    flex: 1;
  }

  .image-section {
    align-items: stretch;
  }

  .image-label,
  .camera-button {
    flex: 1;
  }

  .image-preview {
    width: 100%;
    height: 160px;
  }

  .location-result {
    flex-direction: column;
  }

  .location-actions {
    width: 100%;
    flex-direction: row;
  }

  .location-refresh,
  .location-remove {
    flex: 1;
  }

}
</style>