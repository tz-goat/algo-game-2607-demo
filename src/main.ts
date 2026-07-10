import './assets/main.css'

import { createApp, h } from 'vue'
import { NMessageProvider } from 'naive-ui'
import App from './App.vue'

createApp({
  render() {
    return h(NMessageProvider, null, {
      default: () => h(App)
    })
  }
}).mount('#app')
