<template>
  <div
    ref="mapElement"
    class="task-location-map"
    aria-label="Mapa da localização"
  ></div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

const props = defineProps({
  location: {
    type: Object,
    required: true,
  },
})

const mapElement = ref(null)

let map = null
let marker = null
let accuracyCircle = null

function renderLocation() {
  if (!map || !props.location) return

  const point = [
    props.location.latitude,
    props.location.longitude,
  ]

  map.setView(point, 17)

  // Remove marcador anterior
  if (marker) {
    marker.remove()
  }

  // Remove círculo anterior
  if (accuracyCircle) {
    accuracyCircle.remove()
  }

  // Cria marcador
  marker = L.marker(point).addTo(map)

  // Mostra endereço no popup
  if (props.location.label) {
    marker
      .bindPopup(props.location.label)
      .openPopup()
  }

  // Mostra precisão
  if (props.location.accuracy > 0) {
    accuracyCircle = L.circle(point, {
      radius: props.location.accuracy,
      color: '#4a90d9',
      fillColor: '#4a90d9',
      fillOpacity: 0.15,
    }).addTo(map)
  }

  // Corrige o tamanho do mapa depois que o Vue renderizar
  nextTick(() => {
    if (map) {
      map.invalidateSize()
    }
  })
}

onMounted(() => {
  if (!mapElement.value) return

  // Cria o mapa
  map = L.map(mapElement.value).setView([0, 0], 2)

  // OpenStreetMap
  L.tileLayer(
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
    },
  ).addTo(map)

  // Mostra localização inicial
  renderLocation()

  // Garante que o Leaflet calcule corretamente o tamanho
  setTimeout(() => {
    if (map) {
      map.invalidateSize()
    }
  }, 100)
})

watch(
  () => props.location,
  () => {
    renderLocation()
  },
  {
    deep: true,
  },
)

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<style scoped>
.task-location-map {
  width: 100%;
  height: 240px;
  margin-top: 12px;
  border-radius: 8px;
  overflow: hidden;
}
</style>