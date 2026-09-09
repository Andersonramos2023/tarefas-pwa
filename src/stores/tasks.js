import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import tasksApi from '../api/tasksApi.js'

const LOCATION_KEYS = [
  'latitude',
  'longitude',
  'geolocation_accuracy',
  'geolocation_timestamp',
  'location_label',
]

function extractLocationFields(payload = {}) {
  const fields = {}

  LOCATION_KEYS.forEach((key) => {
    if (payload[key] !== undefined) {
      fields[key] = payload[key]
    }
  })

  return fields
}

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref([])
  const loading = ref(false)
  const error = ref(null)

  const pendingTasks = computed(() =>
    tasks.value.filter((t) => !t.done),
  )

  const completedTasks = computed(() =>
    tasks.value.filter((t) => t.done),
  )

  async function fetchTasks() {
    loading.value = true
    error.value = null

    try {
      const response = await tasksApi.getAll()
      tasks.value = response.data
    } catch (err) {
      error.value = 'Erro ao carregar tarefas.'
      console.error('Erro ao carregar tarefas:', err)
    } finally {
      loading.value = false
    }
  }

  async function addTask(payload) {
    error.value = null

    const title = payload?.title

    if (
      !title ||
      typeof title !== 'string' ||
      !title.trim()
    ) {
      error.value = 'Digite um título para a tarefa.'
      return
    }

    const data = {
      title: title.trim(),
    }

    if (payload.imgAttachmentKey) {
      data.img_attachment_key = String(
        payload.imgAttachmentKey,
      )
    }

    Object.assign(
      data,
      extractLocationFields(payload),
    )

    console.log(
      'DADOS DA TAREFA ANTES DE ENVIAR:',
      data,
    )

    try {
      const response = await tasksApi.create(data)

      console.log(
        'RESPOSTA DO BACKEND:',
        response.data,
      )

      tasks.value.push(response.data)
    } catch (err) {
      error.value =
        err.response?.data?.detail ||
        'Erro ao adicionar tarefa.'

      console.error(
        'ERRO AO CRIAR TAREFA:',
        err,
      )
    }
  }

  async function toggleTask(id) {
    const task = tasks.value.find(
      (t) => t.id === id,
    )

    if (!task) return

    error.value = null

    try {
      const response = await tasksApi.update(
        id,
        {
          done: !task.done,
        },
      )

      const index = tasks.value.findIndex(
        (t) => t.id === id,
      )

      if (index !== -1) {
        tasks.value[index] = response.data
      }
    } catch (err) {
      error.value = 'Erro ao atualizar tarefa.'
      console.error(
        'Erro ao atualizar tarefa:',
        err,
      )
    }
  }

  async function removeTask(id) {
    error.value = null

    try {
      await tasksApi.remove(id)

      tasks.value = tasks.value.filter(
        (t) => t.id !== id,
      )
    } catch (err) {
      error.value = 'Erro ao remover tarefa.'
      console.error(
        'Erro ao remover tarefa:',
        err,
      )
    }
  }

  async function updateTask(
    id,
    payload = {},
  ) {
    error.value = null

    const data = {}

    if (
      payload.title !== undefined &&
      payload.title !== null
    ) {
      const title = String(
        payload.title,
      ).trim()

      if (!title) {
        error.value =
          'Digite um título para a tarefa.'
        return
      }

      data.title = title
    }

    if (
      payload.imgAttachmentKey !== undefined
    ) {
      if (
        payload.imgAttachmentKey !== null
      ) {
        data.img_attachment_key =
          String(
            payload.imgAttachmentKey,
          )
      }
    }

    Object.assign(
      data,
      extractLocationFields(payload),
    )

    console.log(
      'ATUALIZANDO TAREFA:',
      id,
    )

    console.log(
      'DADOS ENVIADOS:',
      data,
    )

    try {
      const response =
        await tasksApi.update(
          id,
          data,
        )

      const index =
        tasks.value.findIndex(
          (t) => t.id === id,
        )

      if (index !== -1) {
        tasks.value[index] =
          response.data
      }

      console.log(
        'TAREFA ATUALIZADA:',
        response.data,
      )
    } catch (err) {
      error.value =
        err.response?.data?.detail ||
        'Erro ao editar tarefa.'

      console.error(
        'ERRO AO EDITAR TAREFA:',
        err,
      )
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