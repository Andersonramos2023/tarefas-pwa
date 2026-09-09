<script setup>
defineProps({
  task: {
    type: Object,
    required: true,
  },
})

defineEmits(['toggle', 'remove', 'edit'])
</script>

<template>
  <div class="task-item" :class="{ done: task.done }">
    
    <div class="task-content">
      
      <img
        v-if="task.img_url"
        :src="task.img_url"
        class="task-thumbnail"
        alt="Imagem da tarefa"
      />

      <label class="task-label">
        <input
          type="checkbox"
          :checked="task.done"
          @change="$emit('toggle', task.id)"
        />

        <span class="checkmark"></span>

        <span class="task-title">
          {{ task.title }}
        </span>
      </label>
    </div>

    <div class="task-actions">
      <button
        type="button"
        class="task-edit"
        @click="$emit('edit', task)"
      >
        Editar
      </button>

      <button
        type="button"
        class="task-remove"
        @click="$emit('remove', task.id)"
      >
        Remover
      </button>
    </div>
  </div>
</template>

<style scoped>
.task-item {
  width: 100%;
  min-height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  padding: 12px 16px;

  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;

  box-sizing: border-box;

  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);

  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    opacity 0.2s ease;
}

.task-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.09);
}

.task-item.done {
  opacity: 0.65;
}

.task-content {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.task-thumbnail {
  width: 52px;
  height: 52px;
  flex-shrink: 0;

  object-fit: cover;
  border-radius: 8px;

  border: 1px solid #e5e7eb;
}

.task-label {
  min-width: 0;

  display: flex;
  align-items: center;
  gap: 10px;

  cursor: pointer;
  user-select: none;
}

.task-label input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.checkmark {
  width: 20px;
  height: 20px;
  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 2px solid #cbd5e1;
  border-radius: 6px;

  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.task-label input:checked + .checkmark {
  background: #4a90d9;
  border-color: #4a90d9;
}

.task-label input:checked + .checkmark::after {
  content: '';

  width: 5px;
  height: 9px;

  border: solid white;
  border-width: 0 2px 2px 0;

  transform: rotate(45deg);
  margin-top: -2px;
}

.task-title {
  min-width: 0;

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  color: #1f2937;
  font-size: 0.95rem;
  font-weight: 500;

  transition:
    color 0.2s ease,
    text-decoration 0.2s ease;
}

.task-item.done .task-title {
  color: #9ca3af;
  text-decoration: line-through;
}

.task-actions {
  display: flex;
  align-items: center;
  gap: 6px;

  flex-shrink: 0;
}

.task-actions button {
  border: none;
  background: transparent;

  padding: 7px 10px;

  border-radius: 7px;

  font-size: 0.85rem;
  font-weight: 500;

  cursor: pointer;

  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.task-edit {
  color: #4a90d9;
}

.task-edit:hover {
  background: #eff6ff;
  color: #2563eb;
}

.task-remove {
  color: #e74c3c;
}

.task-remove:hover {
  background: #fef2f2;
  color: #dc2626;
}

@media (max-width: 600px) {
  .task-item {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }

  .task-content {
    width: 100%;
  }

  .task-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .task-thumbnail {
    width: 48px;
    height: 48px;
  }

  .task-title {
    white-space: normal;
    overflow: visible;
    text-overflow: unset;
  }
}
</style>