// Ajustes da ABIT no site, por cima do modelo do code7 (entram no build pelo .github/workflows/deploy.yml):
// 1. o botão dourado do menu abre o Portal do Cliente (abitprojetos.com.br/portal), na mesma aba;
//    o texto do botão vem do content/site.json (nav.ctaLabel);
// 2. "Solicite um orçamento" escrito em cima do botão flutuante do WhatsApp;
// 3. no celular, o botão do Portal do Cliente aparece na barra de cima, ao lado do menu.
// Se o modelo mudar e algum trecho não for encontrado, a página sai como o modelo manda, sem quebrar.

const PORTAL = '/portal'
const ZAP_PADRAO = 'https://api.whatsapp.com/send?phone=5531992000397'

const CSS = [
  // texto em cima do WhatsApp, no estilo do aviso do próprio site (fundo escuro, borda dourada)
  '.abit-orcamento{position:fixed;right:22px;bottom:108px;z-index:2000;display:block;padding:8px 14px;background:#0d0d0c;border:1px solid rgba(212,160,23,.5);border-radius:2px;color:#fff;font:500 14px/1.25 Barlow,sans-serif;text-decoration:none;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.4);transition:border-color .2s,color .2s}',
  '.abit-orcamento::after{content:"";position:absolute;right:34px;bottom:-6px;width:10px;height:10px;background:#0d0d0c;border-right:1px solid rgba(212,160,23,.5);border-bottom:1px solid rgba(212,160,23,.5);transform:rotate(45deg)}',
  '.abit-orcamento:hover{border-color:#D4A017;color:#F7E06A}',
  '.abit-orcamento:focus-visible{outline:2px solid #F7E06A;outline-offset:3px}',
  // o botão de voltar ao topo sobe um pouco para dar lugar ao texto
  '.scroll-top{bottom:158px!important}',
  // no celular o modelo esconde o botão dourado; aqui ele aparece ao lado do menu
  '@media (max-width:768px){nav .nav-cta{display:inline-block!important;margin-left:auto;margin-right:16px;padding:8px 12px;font-size:11px;letter-spacing:1.5px}}',
  '@media (max-width:360px){nav .nav-cta{margin-right:12px;padding:7px 9px;font-size:10px;letter-spacing:1px}}',
  '@media print{.abit-orcamento{display:none}}'
].join('\n')

export function ajustarHtml(corpo: string) {
  // o botão dourado: o mesmo elemento, só muda para onde leva
  const botao = corpo.replace(/<a\s([^>]*?)\bclass="nav-cta"([^>]*)>/g, (_m: string, antes: string, depois: string) => {
    const resto = (antes + ' ' + depois).replace(/\s*\b(href|target|rel)="[^"]*"/g, '').trim()
    return '<a href="' + PORTAL + '" class="nav-cta"' + (resto ? ' ' + resto : '') + '>'
  })
  // o texto em cima do WhatsApp leva à mesma conversa do botão verde
  const zap = (corpo.match(/<a href="([^"]+)" class="whatsapp-float"/) || [])[1] || ZAP_PADRAO
  return { corpo: botao, zap, achouBotao: botao !== corpo, achouZap: corpo.includes('whatsapp-float') }
}

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    const r = ajustarHtml(html.body.join(''))
    if (!r.achouBotao && !r.achouZap) return
    html.body = [r.corpo]
    html.head.push('<style id="abit-ajustes">' + CSS + '</style>')
    if (r.achouZap) html.bodyAppend.push('<a class="abit-orcamento" href="' + r.zap + '" target="_blank" rel="noopener">Solicite um orçamento</a>')
  })
})
