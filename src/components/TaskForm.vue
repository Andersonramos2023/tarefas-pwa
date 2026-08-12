```vue
<script setup>
import { ref, watch } from 'vue'
import tasksApi from '../api/tasksApi.js'
import CameraCapture from './CameraCapture.vue'

const props = defineProps({
  editingTask: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['add', 'update', 'cancel'])

const newTask = ref('')
const previewUrl = ref(null)
const imgAttachmentKey = ref(null)
const uploading = ref(false)
const showCameraCapture = ref(false)

const isMobileDevice = ref(
  /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  ),
)

watch(
  () => props.editingTask,
  (task) => {
    newTask.value = task ? task.title : ''

    if (previewUrl.value) {
      URL.revokeObjectURL(previewUrl.value)
    }

    previewUrl.value = null
    imgAttachmentKey.value = null
    showCameraCapture.value = false
  },
)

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

function handleCameraCapture(data) {
  previewUrl.value = data.previewUrl
  imgAttachmentKey.value = data.attachmentKey
  showCameraCapture.value = false
}

function handleSubmit() {
  if (!newTask.value.trim()) return

  const payload = {
    title: newTask.value.trim(),
    imgAttachmentKey: imgAttachmentKey.value,
  }

  if (props.editingTask) {
    emit('update', props.editingTask.id, payload)
  } else {
    emit('add', payload)
  }

  newTask.value = ''

  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
  }

  previewUrl.value = null
  imgAttachmentKey.value = null
  showCameraCapture.value = false
}

function handleCancel() {
  newTask.value = ''

  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
  }

  previewUrl.value = null
  imgAttachmentKey.value = null
  showCameraCapture.value = false

  emit('cancel')
}
</script>

<template>
  <form class="task-form" @submit.prevent="handleSubmit">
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
        :disabled="uploading"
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
        <span v-if="uploading" class="upload-status">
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
          {{ showCameraCapture ? 'Fechar câmera' : 'Preview ao vivo' }}
        </span>
      </button>
    </div>

    <div
      v-if="showCameraCapture"
      class="camera-preview-container"
    >
      <div class="camera-header">
        <div>
          <strong>Preview da câmera</strong>
          <span>Visualização ao vivo</span>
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
  </form>
</template>

<style scoped>
.task-form {
  margin-bottom: 24px;
}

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

/* BOTÃO PREVIEW AO VIVO */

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

/* ÁREA DA CÂMERA */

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
}
</style>
