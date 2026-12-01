// Ajustes da ABIT no site, por cima do modelo do code7 (entram no build pelo .github/workflows/deploy.yml).
// A página já sai pronta do servidor (server/plugins/abit-ajustes.ts); aqui é só a garantia no navegador:
// se o menu for desenhado de novo, o botão dourado continua levando ao Portal do Cliente, na mesma aba.
export default defineNuxtPlugin((nuxtApp) => {
  const PORTAL = '/portal'
  const ajustar = () => {
    document.querySelectorAll('a.nav-cta').forEach((a) => {
      if (a.getAttribute('href') !== PORTAL) a.setAttribute('href', PORTAL)
      if (a.hasAttribute('target')) a.removeAttribute('target')
      if (a.hasAttribute('rel')) a.removeAttribute('rel')
    })
  }
  nuxtApp.hook('app:mounted', () => {
    ajustar()
    new MutationObserver(ajustar).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['href', 'target'] })
  })
  nuxtApp.hook('page:finish', ajustar)
})
