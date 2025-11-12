import { createPinia } from 'pinia'
import persist from 'pinia-plugin-persistedstate'
import { useAddArtStore } from './modules/addArt'

const pinia = createPinia()
pinia.use(persist)

export { useAddArtStore }
export default pinia