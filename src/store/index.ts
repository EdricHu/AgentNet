import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const currentSection = ref('')

  const setCurrentSection = (section: string) => {
    currentSection.value = section
  }

  return { currentSection, setCurrentSection }
})
