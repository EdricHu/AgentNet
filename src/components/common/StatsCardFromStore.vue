<template>
  <StatsCard :items="statsItems" />
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import StatsCard from './StatsCard.vue'
import { useChinaStatsStore } from '@/store/chinaStats'

const { statsItems } = storeToRefs(useChinaStatsStore())
</script>
