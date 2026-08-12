import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import tasksApi from '../api/tasksApi.js'

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref([])
  const loading = ref(false)
  const error = ref(null)

  const pendingTasks = computed(() => tasks.value.filter((t) => !t.done))
  const completedTasks = computed(() => tasks.value.filter((t) => t.done))

  async function fetchTasks() {
    loading.value = true
    error.value = null
    try {
      const response = await tasksApi.getAll()
      tasks.value = response.data
    } catch (err) {
      error.value = 'Erro ao carregar tarefas.'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  async function addTask(payload) {
  error.value = null

  console.log('PAYLOAD ORIGINAL:', payload)

  let title = payload?.title
  let imgAttachmentKey = payload?.imgAttachmentKey

  if (typeof title === 'object' && title !== null) {
    imgAttachmentKey =
      title.img_attachment_key ??
      title.imgAttachmentKey ??
      imgAttachmentKey

    title = title.title
  }

  if (!title || typeof title !== 'string' || !title.trim()) {
    error.value = 'Digite um título para a tarefa.'
    return
  }

  const data = {
    title: title.trim()
  }

  if (
    imgAttachmentKey !== undefined &&
    imgAttachmentKey !== null &&
    imgAttachmentKey !== ''
  ) {
    data.img_attachment_key = String(imgAttachmentKey)
  }

  console.log('PAYLOAD FINAL:', data)

  try {
    const response = await tasksApi.create(data)

    console.log('STATUS:', response.status)
    console.log('RESPOSTA:', response.data)

    tasks.value.push(response.data)
  } catch (err) {
    console.error('STATUS:', err.response?.status)
    console.error('ERRO API:', err.response?.data)
    console.error('PAYLOAD ENVIADO:', data)

    error.value =
      err.response?.data?.detail ||
      'Erro ao adicionar tarefa.'
  }
}

  async function toggleTask(id) {
    const task = tasks.value.find((t) => t.id === id)
    if (!task) return
    error.value = null
    try {
      const response = await tasksApi.update(id, { done: !task.done })
      const index = tasks.value.findIndex((t) => t.id === id)
      if (index !== -1) tasks.value[index] = response.data
    } catch (err) {
      error.value = 'Erro ao atualizar tarefa.'
      console.error(err)
    }
  }

  async function removeTask(id) {
    error.value = null
    try {
      await tasksApi.remove(id)
      tasks.value = tasks.value.filter((t) => t.id !== id)
    } catch (err) {
      error.value = 'Erro ao remover tarefa.'
      console.error(err)
    }
  }

  async function updateTask(id, { title, imgAttachmentKey } = {}) {
    if (title !== undefined && !title.trim()) return
    error.value = null
    const payload = {}
    if (title !== undefined) payload.title = title.trim()
    if (imgAttachmentKey != null) payload.img_attachment_key = imgAttachmentKey
    try {
      const response = await tasksApi.update(id, payload)
      const index = tasks.value.findIndex((t) => t.id === id)
      if (index !== -1) tasks.value[index] = response.data
    } catch (err) {
      error.value = 'Erro ao editar tarefa.'
      console.error(err)
    }
  }

  return {
    tasks,
    loading,
    error,
    pendingTasks,
    completedTasks,
    fetchTasks,
    addTask,
    toggleTask,
    removeTask,
    updateTask,
  }
})
