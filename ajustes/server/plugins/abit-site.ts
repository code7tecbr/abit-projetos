// O site da ABIT (abitprojetos.com.br) é montado na publicação por site/gerar.mjs (veja .github/workflows/deploy.yml),
// que grava a página pronta em server/abit-pagina.ts. Este plugin coloca essa página no lugar da página do modelo
// do code7, só no endereço inicial do site.
// Do modelo continuam valendo o <title>, a descrição, as marcações de compartilhamento (og:), o endereço canônico e
// o ícone; saem os estilos, as fontes e os scripts do modelo, que a página nova não usa.
// Se a página montada não existir ou vier vazia, o site sai como o modelo manda, sem quebrar.
import { CABECA, CORPO, FIM } from '../abit-pagina'

type Pagina = { head: string[]; bodyPrepend: string[]; body: string[]; bodyAppend: string[] }

export function trocarPagina(html: Pagina) {
  const cabeca = html.head.join('')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<link\b[^>]*\brel="(?:stylesheet|preload|modulepreload|prefetch|preconnect|dns-prefetch)"[^>]*>/gi, '')
    .replace(/<script\b(?![^>]*application\/ld\+json)[\s\S]*?<\/script>/gi, '')
  html.head = [cabeca, CABECA]
  html.bodyPrepend = []
  html.body = [CORPO]
  html.bodyAppend = [FIM]
}

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html, { event }) => {
    const caminho = String(event?.path || '/').split('?')[0]
    if (caminho !== '/' && caminho !== '/index.html') return
    if (!CORPO || CORPO.length < 2000) return
    trocarPagina(html)
  })
})
