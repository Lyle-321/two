import { createPinia } from 'pinia'
import persist from 'pinia-plugin-persistedstate'
import { useAddArtStore } from './modules/addArt'
import { useUserStore } from './modules/user'

const pinia = createPinia()
pinia.use(persist)

export { useAddArtStore }
export { useUserStore }
export default pinia