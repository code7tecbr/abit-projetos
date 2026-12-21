// Monta a página do site da ABIT (abitprojetos.com.br) a partir dos arquivos de content/ e das imagens preparadas
// pelo site/imagens.py. Roda na publicação, no GitHub (.github/workflows/deploy.yml):
//
//   node site/gerar.mjs <pasta do repositório> <pasta do modelo>
//
// Grava:
//   <modelo>/server/abit-pagina.ts    a página pronta (CABECA, CORPO e FIM), que o server/plugins/abit-site.ts
//                                     coloca no lugar da página do modelo;
//   <modelo>/public/novo/site.css     o visual   (cópia de site/site.css)
//   <modelo>/public/novo/site.js      as interações (cópia de site/site.js)
// Com "--previa <arquivo.html>" grava também a página inteira num arquivo, para conferir no navegador.
//
// Para mudar textos, serviços, clientes, fotos ou contatos, edite os arquivos de content/. Este arquivo só precisa
// mudar quando a estrutura da página mudar.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const [REPO, MODELO] = process.argv.slice(2);
if (!REPO || !MODELO) { console.error('uso: node site/gerar.mjs <pasta do repositório> <pasta do modelo> [--previa arquivo.html]'); process.exit(1); }
const iPrevia = process.argv.indexOf('--previa');
const PREVIA = iPrevia > 0 ? process.argv[iPrevia + 1] : '';
const PUB = path.join(MODELO, 'public');

const ler = nome => JSON.parse(fs.readFileSync(path.join(REPO, 'content', nome + '.json'), 'utf8'));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const minusc = s => String(s ?? '').toLocaleLowerCase('pt-BR');
const frase = s => { const t = minusc(s); return t.charAt(0).toLocaleUpperCase('pt-BR') + t.slice(1); };   // "Solicitar Orçamento" -> "Solicitar orçamento"
const hash = txt => crypto.createHash('sha256').update(txt).digest('hex').slice(0, 10);
const fora = href => /^https?:\/\//i.test(href || '');
const alvo = href => fora(href) ? ' target="_blank" rel="noopener"' : '';
const arruma = url => String(url || '').replace(/^(https?:\/\/)+/i, m => m.toLowerCase().startsWith('https') ? 'https://' : 'http://');   // "https://https://..." -> "https://..."

const site = ler('site'), hero = ler('hero'), serv = ler('services'), sobre = ler('about'), cli = ler('clients'),
  contato = ler('contact'), rodape = ler('footer'), proj = ler('projetos'), portal = ler('portal'), analytics = ler('analytics');
const man = JSON.parse(fs.readFileSync(path.join(PUB, 'novo', 'img', 'manifest.json'), 'utf8'));

// ---------- ícones ----------
const linha = (d, vb = 24) => `<svg viewBox="0 0 ${vb} ${vb}" aria-hidden="true">${d}</svg>`;
const cheio = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="${d}"/></svg>`;
const traco = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  zap: cheio('M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'),
  insta: cheio('M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077'),
  dir: traco('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  baixo: traco('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  mais: '<svg class="serv-s" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  ok: linha('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  pin: linha('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.400-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.300"/>'),
};
// um desenho de linha por disciplina; o serviço escolhe o seu pelo nome
const S = {
  arq: '<path d="M7 9h34v30H7z"/><path d="M25 9v13M25 30v9"/><path d="M25 22h8a8 8 0 0 1-8 8"/><path d="M7 25h9"/><path d="M12 36h8"/>',
  est: '<path d="M5 41h38"/><path d="M9 41v-4h9v4M30 41v-4h9v4"/><path d="M13.5 37V16M34.5 37V16"/><path d="M8 16h32v-5H8z"/><path d="M16 11v5M20 11v5M24 11v5M28 11v5M32 11v5"/>',
  hid: '<path d="M6 15h17a8 8 0 0 1 8 8v4"/><path d="M27 27h8"/><path d="M14 15V9M10.5 9h7"/><path d="M6 11v8"/><path d="M31 32c-2.6 3.4-4 5.6-4 7.4a4 4 0 0 0 8 0c0-1.8-1.4-4-4-7.4z"/>',
  ele: '<path d="M27 5L11 27h11l-3 16 17-23H25z"/>',
  lau: '<path d="M37 25V14l-9-9H11v38h11"/><path d="M28 5v9h9"/><path d="M17 21h12M17 27h6"/><circle cx="32" cy="36" r="7"/><path d="M28.9 36l2.2 2.2 4-4.4"/>',
  aco: '<path d="M8 31v-1a16 16 0 0 1 32 0v1"/><path d="M5 31h38v3.5a2.5 2.5 0 0 1-2.5 2.5h-33A2.5 2.5 0 0 1 5 34.5z"/><path d="M20 14.6V24M28 14.6V24"/>',
  ger: '<path d="M7 8v33h34"/><path d="M13 13h13v4.5H13zM21 22h15v4.5H21zM16 31h10v4.5H16z"/><path d="M30 9v29" stroke-dasharray="2.5 3"/>',
  fin: '<path d="M6 23L24 8l18 15"/><path d="M11 20v21h26V20"/><circle cx="24" cy="30" r="6.5"/><path d="M24 26.2v7.6M26.2 28.3c-.5-.7-1.3-1.1-2.2-1.1-1.3 0-2.2.7-2.2 1.7 0 2.3 4.6 1.3 4.6 3.5 0 1-.9 1.7-2.3 1.7-1 0-1.9-.4-2.4-1.2"/>',
  com: '<path d="M24 7l17 8.5L24 24 7 15.5z"/><path d="M7 24l17 8.5L41 24"/><path d="M7 32.5L24 41l17-8.5"/>',
  ger2: '<path d="M8 8h32v32H8z"/><path d="M8 20h32M20 20v20"/>',
};
const iconeDe = nome => {
  const n = minusc(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const k = /compatibil/.test(n) ? 'com' : /financ/.test(n) ? 'fin' : /laudo|pericia|vistoria/.test(n) ? 'lau' : /gerencia|gestao/.test(n) ? 'ger'
    : /acompanha|fiscaliz/.test(n) ? 'aco' : /eletric/.test(n) ? 'ele' : /hidro|sanit|pluvia/.test(n) ? 'hid' : /estrutur|fundac/.test(n) ? 'est' : /arquitet/.test(n) ? 'arq' : 'ger2';
  return linha(S[k], 48);
};
const slug = s => minusc(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- endereços ----------
const ZAP = 'https://api.whatsapp.com/send?phone=' + site.whatsappNumber + '&text=' + encodeURIComponent(site.whatsappDefaultMessage || '');
const ZAP_FLUTUANTE = 'https://api.whatsapp.com/send?phone=' + site.whatsappNumber + '&text=' + encodeURIComponent('Olá! Vim do site da ABIT Engenharia e gostaria de solicitar um orçamento.');
const LOGO = hero.logoImage || site.logoImage || '/logo.png';
const PORTAL = site.nav.ctaHref || portal.url || '/portal';
const INSTA = site.instagramUrl || '';
const arroba = INSTA ? '@' + INSTA.replace(/\/+$/, '').split('/').pop() : '';
const CODE7 = 'https://www.code7.tec.br/?utm_source=abit&utm_medium=referral&utm_campaign=parceiros';
const lb = site.localBusiness || {};
const cidade = lb.address ? `${lb.address.addressLocality}/${lb.address.addressRegion}` : '';

// ---------- pedaços ----------
const SECOES = ['Início', serv.label, proj.label, portal.label, sobre.label, cli.label, contato.label];
const TOTAL = String(SECOES.length).padStart(2, '0');
const fita = n => `<div class="fita rev"><b class="an">${esc(SECOES[n - 1])}</b><i></i><b class="an">${String(n).padStart(2, '0')} / ${TOTAL}</b><i class="ult"></i></div>`;
const menu = site.nav.links.map(l => `<a href="${esc(l.href)}"${alvo(l.href)}>${esc(l.label)}</a>`).join('');

// início
const numero = (s, ultimo) => {
  const m = String(s.num).match(/^(\D*)(\d+)(\D*)$/) || [0, '', String(s.num), ''];
  return `<div class="cota"><dt>${m[1] ? `<b>${esc(m[1])}</b>` : ''}<span class="num" data-n="${esc(m[2])}">${esc(m[2])}</span>${m[3] ? `<b>${esc(m[3])}</b>` : ''}</dt><dd><i></i>${ultimo ? '<i class="ult"></i>' : ''}${esc(minusc(s.label))}</dd></div>`;
};
const disciplinas = ['Arquitetura', 'Estruturas', 'Fundações', 'Hidrossanitário', 'Elétrico', 'Laudos', 'Obras', 'Compatibilização'];
const corre = [...disciplinas, ...disciplinas].map((t, i) => `<span${i % 3 === 1 ? ' class="ch"' : ''}>${t}</span><i></i>`).join('');

// serviços, na ordem dos grupos do services.json
const grupos = (serv.groups || []).map(g => ({ ...g, itens: serv.items.filter(s => s.group === g.name) }));
const soltos = serv.items.filter(s => !grupos.some(g => g.name === s.group));
if (soltos.length) grupos.push({ name: 'Outros serviços', text: '', itens: soltos });
let nServ = 0;
const servicos = grupos.filter(g => g.itens.length).map(g => `<div class="serv-g g3 rev"><div class="serv-gt c"><b>${esc(g.name)}</b>${g.text ? `<small>${esc(g.text)}</small>` : ''}</div><ul class="s2">${g.itens.map(s => {
  const id = 'serv-' + (++nServ), aberto = /estrutur/i.test(s.name);
  return `<li class="serv-i${aberto ? ' ab' : ''}" data-nome="${esc(s.name)}" data-id="${esc(slug(s.name))}"><div class="serv-n c"><span class="serv-ic">${iconeDe(s.name)}</span><h3 class="d3"><button type="button" aria-expanded="${aberto}" aria-controls="${id}">${esc(s.short || s.name)}</button></h3></div><div class="serv-d c"><p id="${id}">${esc(s.description)}</p>${I.mais}</div></li>`;
}).join('')}</ul></div>`).join('\n');

// projetos
// textos das imagens para o Google e leitores de tela (content/projetos.json, campo "alts", pelo nome do arquivo)
const ALTS = proj.alts || {};
const altDe = (src, campo, padrao) => { const a = ALTS[path.basename(String(src || ''), '.jpg')]; const v = a && (typeof a === 'string' ? (campo ? '' : a) : a[campo || 'foto']); return v || padrao; };
const pares = man.pairs.map((p, i) => `<figure class="par rev" style="--d:${(i * .09).toFixed(2)}s"><div class="par-q"><div class="par-f"><img src="${esc(p.foto.src)}" width="${p.foto.w}" height="${p.foto.h}" loading="lazy" alt="${esc(altDe(p.foto.src, 'foto', 'Fachada de residência projetada pela ABIT'))}"><span class="an">Fachada</span></div><div class="par-m"><img src="${esc(p.modelo.src)}" width="${p.modelo.w}" height="${p.modelo.h}" loading="lazy" alt="${esc(altDe(p.modelo.src, 'modelo', 'Modelo estrutural 3D da mesma residência'))}"><span class="an">Modelo estrutural 3D</span></div></div></figure>`).join('\n    ');
const faixas = man.gallery.map((f, i) => `<button type="button" class="fx" aria-label="Ampliar a foto ${i + 1} de ${man.gallery.length}"><img src="${esc(f.src)}" width="${f.w}" height="${f.h}" loading="lazy" alt="${esc(altDe(f.src, '', `Projeto da ABIT, foto ${i + 1}`))}"></button>`).join('');

// portal do cliente: a tela do portal desenhada em HTML, com uma obra de demonstração (dados fictícios)
const icPortal = ['<path d="M4 6h9M4 12h15M4 18h7"/>', '<path d="M6 4h12v16H6zM9.5 4v16M12.5 9h3M12.5 13h3"/>', '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>', '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'];
const telaPortal = cel => `<div class="pt${cel ? ' pt-m' : ''}" aria-hidden="true">
  <div class="pt-c"><div class="pt-t"><img src="${esc(LOGO)}" alt="" loading="lazy"><span>Engenharia de Alta Performance</span><b>Portal do Cliente</b></div>
    <strong>Residência Modelo</strong><span>Cliente de demonstração</span><small>Rua Exemplo, 100, Bairro Modelo, ${esc(lb.address ? lb.address.addressLocality : 'Sete Lagoas')} (MG)</small>
    <div class="pt-r"><div class="pt-n"><b>36</b><i>%</i><span>executado</span></div>
      <div class="pt-b"><div class="pt-barra"><i style="--v:36%"></i><u style="left:33%"><em>previsto</em></u></div><div class="pt-esc"><span>0</span><span>50</span><span>100</span></div>${cel ? '' : '<p>3 de 14 etapas concluídas, 4 em andamento.</p><p>Previsto para hoje: 33%. Término previsto em 12/04/2027.</p>'}</div></div></div>
  <div class="pt-abas"><b>Resumo</b><span>Diário (9)</span><span>Documentos</span><span>Gastos</span>${cel ? '' : '<span>Cotações (2)</span>'}</div>
  <div class="pt-lista"><h4>Em andamento</h4>
    <div class="pt-e"><span>Estrutura</span><b>85%</b><i style="--v:85%"></i><small>19/10/2026 a 27/11/2026</small></div>
    <div class="pt-e"><span>Alvenaria</span><b>40%</b><i style="--v:40%"></i><small>30/11/2026 a 01/01/2027</small></div>
    <div class="pt-e"><span>Instalações hidrossanitárias</span><b>15%</b><i style="--v:15%"></i><small>07/12/2026 a 22/01/2027</small></div>
    <div class="pt-e"><span>Instalações elétricas</span><b>10%</b><i style="--v:10%"></i><small>14/12/2026 a 29/01/2027</small></div></div>
</div>`;

// clientes: o quadro de logos; a última célula ocupa o que sobra da linha
const alturaSvg = l => { try { const t = fs.readFileSync(path.join(PUB, decodeURI(l.src)), 'utf8'); const v = (t.match(/viewBox="([^"]+)"/) || [])[1]; if (v) { const p = v.trim().split(/[\s,]+/).map(Number); return Math.round(l.w * p[3] / p[2]); } const w = +(t.match(/\swidth="([\d.]+)/) || [])[1], h = +(t.match(/\sheight="([\d.]+)/) || [])[1]; return w && h ? Math.round(l.w * h / w) : 0; } catch (e) { return 0; } };
const logos = man.logos.map(l => {
  const h = l.h || alturaSvg(l), img = `<img${l.cor ? ' class="cor"' : ''} src="${esc(encodeURI(decodeURI(l.src)))}" width="${l.w}"${h ? ` height="${h}"` : ''} loading="lazy" alt="${esc(l.name)}">`, url = arruma(l.url);
  return `<li>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" title="${esc(l.name)}">${img}</a>` : `<span>${img}</span>`}</li>`;
}).join('');
const sobra = n => (n - man.logos.length % n) || n;

// contato: telefones | e-mail e Instagram | endereço
const tipo = it => /whatsapp|phone/.test(it.icon || '') ? 'fone' : /envelope/.test(it.icon || '') ? 'email' : /instagram/.test(it.icon || '') ? 'insta' : /map/.test(it.icon || '') ? 'local' : 'outro';
const valores = it => (it.values || [{ value: it.value, href: it.href }]).filter(v => v && v.value);
const linhaContato = v => v.href ? `<a href="${esc(v.href)}"${alvo(v.href)}>${esc(v.value)}</a>` : `<span>${esc(v.value)}</span>`;
const colContato = (titulo, itens) => itens.length ? `<li class="c"><b class="an">${esc(titulo)}</b>${itens.flatMap(valores).map(linhaContato).join('')}</li>` : '';
const porTipo = t => contato.items.filter(it => tipo(it) === t);
const meio = [...porTipo('email'), ...porTipo('insta'), ...porTipo('outro')];
const contatos = colContato('Telefone e WhatsApp', porTipo('fone')) + colContato(meio.map(it => it.label).join(' e '), meio) + colContato((porTipo('local')[0] || {}).label || 'Localização', porTipo('local'));

// rodapé
const iconeRede = ic => /instagram/.test(ic) ? I.insta : /whatsapp/.test(ic) ? I.zap : I.dir;
const redes = (rodape.socials || []).map(r => `<a href="${esc(r.href)}"${alvo(r.href)} aria-label="${esc(r.title)}">${iconeRede(r.icon || '')}</a>`).join('');
const colRodape = col => col ? `<div class="c"><b class="an">${esc(col.title)}</b><ul>${col.links.map(l => `<li><a href="${esc(l.href)}"${alvo(l.href)}>${esc(l.label)}</a></li>`).join('')}</ul></div>` : '<div class="c"></div>';
const fatos = sobre.facts || [];
const registro = (fatos.find(f => /registro/i.test(f.label)) || {}).value || '';

// ---------- a página ----------
const CORPO = `<div class="pagina" id="abit-site">
<div class="eixos" aria-hidden="true"></div><div class="luz" aria-hidden="true"></div>
<a class="pular" href="#servicos">Ir para o conteúdo</a>

<header class="topo"><div class="cx topo-in">
  <a class="marca" href="#inicio" aria-label="${esc(lb.name || 'ABIT')}, início"><img src="${esc(LOGO)}" width="1024" height="655" alt="${esc(lb.name || 'ABIT')}"></a>
  <nav class="menu" aria-label="Seções do site">${menu}</nav>
  <a class="bt bt-ouro bt-p" href="${esc(PORTAL)}">${esc(site.nav.ctaLabel)}</a>
  <button class="hamb" type="button" aria-label="Menu" aria-expanded="false" aria-controls="gaveta"><span></span><span></span><span></span></button>
</div></header>
<div class="gaveta" id="gaveta">${menu}<a class="bt bt-ouro" href="${esc(PORTAL)}">${esc(site.nav.ctaLabel)}</a></div>

<main>
<section class="hero" id="inicio">
  <canvas class="malha" aria-hidden="true"></canvas>
  <div class="bolhas" aria-hidden="true"><i>A</i><i>B</i><i>C</i><i>D</i></div>
  <div class="cx">
    <h1 class="d1">${esc(hero.headingLine1)} ${esc(hero.headingHighlight)}<br>${esc(hero.headingLine2)}</h1>
    <div class="hero-g g3">
      <div class="hero-tx c">
        <p class="hero-sub">${esc(hero.description)}${hero.descriptionExtra ? ' ' + esc(hero.descriptionExtra) : ''}</p>
        <div class="hero-bts"><a class="bt bt-ouro" href="${esc(ZAP)}" target="_blank" rel="noopener">${I.zap}${esc(frase(hero.primaryBtn.label))}</a><a class="bt bt-linha" href="${esc(hero.secondaryBtn.href)}">${esc(frase(hero.secondaryBtn.label))}${I.baixo}</a></div>
        ${hero.location ? `<p class="hero-loc">${I.pin}${esc(hero.location)}</p>` : ''}
      </div>
      <div class="hero-marca s2">
        <div class="hm-luz" aria-hidden="true"></div>
        <div class="hm-logo"><img src="${esc(LOGO)}" width="1024" height="655" alt="${esc(lb.name || 'ABIT Projetos & Engenharia')}" fetchpriority="high"><span class="hm-brilho" style="--logo:url('${esc(LOGO)}')" aria-hidden="true"></span></div>
      </div>
    </div>
    <dl class="cotas g3">${hero.stats.map((s, i) => numero(s, i === hero.stats.length - 1)).join('')}</dl>
  </div>
  <div class="corre" aria-hidden="true"><div class="corre-in">${corre}</div></div>
</section>

<section class="sec" id="servicos"><div class="cx">
  ${fita(2)}
  <div class="sec-cab g3 rev"><h2 class="d2 s2 c">${esc(serv.title)}<br>${esc(serv.titleHighlight)}</h2><p class="c">${esc(serv.subtitle)}</p></div>
  <div class="serv">${servicos}</div>
</div></section>

<section class="sec" id="projetos"><div class="cx">
  ${fita(3)}
  <div class="sec-cab g3 rev"><h2 class="d2 s2 c">${esc(proj.title)} ${esc(proj.titleHighlight)}</h2><p class="c">${esc(proj.subtitle)}</p></div>
  <div class="par-g g3">
    ${pares}
  </div>
  <div class="faixas rev">${faixas}</div>
  <div class="insta g3 rev"><p class="c s2">${esc(proj.instagramText)}</p><div class="c">${INSTA ? `<a class="bt bt-linha" href="${esc(INSTA)}" target="_blank" rel="noopener">${I.insta}${esc(arroba)}</a>` : ''}</div></div>
</div></section>

<section class="sec portal" id="portal"><div class="cx">
  ${fita(4)}
  <div class="sec-cab g3 rev"><h2 class="d2 s2 c">${esc(portal.title)}<br>${esc(portal.titleHighlight)}</h2><p class="c">${esc(portal.description)}</p></div>
  <div class="portal-g g3">
    <div class="portal-tx c rev">
      <ul class="portal-l">${portal.items.map((t, i) => `<li>${linha(icPortal[i % icPortal.length])}${esc(t)}</li>`).join('')}</ul>
      <a class="bt bt-ouro" href="${esc(portal.url || PORTAL)}">${esc(portal.buttonLabel)}</a>
      ${portal.note ? `<small>${esc(portal.note)}</small>` : ''}
    </div>
    <div class="portal-telas s2 c rev" style="--d:.12s" role="img" aria-label="Tela do Portal do Cliente com uma obra de demonstração: 36% executado, etapas em andamento e cronograma">
      <div class="tela"><div class="tela-barra"><i></i><i></i><i></i><span>abitprojetos.com.br/portal</span></div>${telaPortal(false)}</div>
      <div class="cel"><div class="cel-t">${telaPortal(true)}</div></div>
    </div>
  </div>
</div></section>

<section class="sec" id="sobre"><div class="cx">
  ${fita(5)}
  <div class="sec-cab sobre-cab g3 rev"><h2 class="d2 s2 c">${esc(sobre.title)}<br>${esc(sobre.titleHighlight)}</h2><div class="c"><a class="bt bt-linha" href="${esc(ZAP)}" target="_blank" rel="noopener">${I.zap}${esc(frase(sobre.ctaLabel))}</a></div></div>
  <div class="sobre-g g3">
    <div class="c rev">${fatos.length ? `<div class="selo">${fatos.map(f => `<div><span class="an">${esc(f.label)}</span><b>${esc(f.value)}</b></div>`).join('')}</div>` : ''}</div>
    <div class="c rev" style="--d:.08s"><p class="sobre-p">${esc(sobre.description)}</p></div>
    <div class="c rev" style="--d:.16s"><ul class="notas">${sobre.checklist.map(t => `<li>${I.ok}${esc(t)}</li>`).join('')}</ul></div>
  </div>
</div></section>

<section class="sec" id="clientes"><div class="cx">
  ${fita(6)}
  <div class="sec-cab g3 rev"><h2 class="d2 s2 c">${esc(cli.title)} ${esc(cli.titleHighlight)}<br>${esc(cli.titleEnd)}</h2><p class="c">${esc(cli.subtitle)}</p></div>
  <ul class="cli rev">${logos}<li class="cli-fim" style="--s6:${sobra(6)};--s3:${sobra(3)}"><a href="${esc(ZAP)}" target="_blank" rel="noopener">Sua empresa pode ser a próxima${I.dir}</a></li></ul>
</div></section>

<section class="sec contato" id="contato"><div class="cx">
  ${fita(7)}
  <div class="contato-c g3 rev"><h2 class="d1 s2 c">${esc([contato.title, contato.titleHighlight, contato.titleEnd].filter(Boolean).join(' '))}</h2><div class="c"><p>${esc(contato.description)}</p><a class="bt bt-ouro" href="${esc(ZAP)}" target="_blank" rel="noopener">${I.zap}${esc(frase(hero.primaryBtn.label))}</a></div></div>
  <ul class="contato-l g3 rev">${contatos}</ul>
</div></section>
</main>

<footer class="rodape"><div class="cx">
  <div class="carimbo">
    <div class="carimbo-a g3">
      <div class="c"><img src="${esc(rodape.logoImage || LOGO)}" width="1024" height="655" loading="lazy" alt="${esc(lb.name || 'ABIT')}"><p>${esc(rodape.description)}</p><div class="redes">${redes}</div></div>
      ${colRodape(rodape.servicesColumn)}
      ${colRodape(rodape.quickLinksColumn)}
    </div>
    <div class="carimbo-b g3">
      <div class="c"><span class="an">Empresa</span><b>${esc(lb.name || '')}</b></div>
      <div class="c"><span class="an">Registro</span><b>${esc(registro)}</b></div>
      <div class="c dois"><div><span class="an">Local</span><b>${esc(cidade)}</b></div><div><span class="an">Folha</span><b>${TOTAL} / ${TOTAL}</b></div></div>
    </div>
  </div>
  <div class="direitos"><span>© ${new Date().getFullYear()} ${esc(lb.name || '')}. Todos os direitos reservados.</span><a href="${CODE7}" target="_blank" rel="noopener">Desenvolvido por code7</a></div>
</div></footer>

</div>
<a class="zap" href="${esc(ZAP_FLUTUANTE)}" target="_blank" rel="noopener" aria-label="Solicite um orçamento pelo WhatsApp"><span class="zap-t">Solicite um orçamento</span><span class="zap-b">${I.zap}</span></a>
`.replace(/(\d)\.(\d)00\b/g, '$1.$2');

// dados estruturados (os mesmos campos que o modelo publicava)
const schema = {
  '@context': 'https://schema.org', '@type': 'ProfessionalService', name: lb.name, url: site.siteUrl, logo: site.siteUrl + (site.logoImage || LOGO), image: site.siteUrl + site.ogImage,
  description: site.description, telephone: lb.telephone, email: lb.email, priceRange: lb.priceRange, openingHours: lb.openingHours,
  address: lb.address ? { '@type': 'PostalAddress', ...lb.address } : undefined, geo: lb.geo ? { '@type': 'GeoCoordinates', ...lb.geo } : undefined,
  sameAs: [site.instagramUrl, site.linkedinUrl, ...(lb.sameAs || [])].filter(Boolean),
  hasMap: lb.hasMap || undefined,
  areaServed: (lb.areaServed || []).length ? lb.areaServed.map(c => ({ '@type': 'City', name: c })) : undefined,
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Serviços de Engenharia', itemListElement: serv.items.map((s, i) => ({ '@type': 'Offer', position: i + 1, itemOffered: { '@type': 'Service', name: s.name, description: s.description } })) },
};

const css = fs.readFileSync(path.join(AQUI, 'site.css'), 'utf8'), js = fs.readFileSync(path.join(AQUI, 'site.js'), 'utf8');
const ga = analytics.gaId ? `<script defer src="https://www.googletagmanager.com/gtag/js?id=${esc(analytics.gaId)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(analytics.gaId)});</script>` : '';
const CABECA = `<meta name="theme-color" content="#0A0A09"><link rel="preload" href="/novo/fontes/archivo-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${esc(LOGO)}" as="image" fetchpriority="high"><link rel="stylesheet" href="/novo/site.css?v=${hash(css)}"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u' + '003c')}</script>${ga}`;
const FIM = `<script defer src="/novo/site.js?v=${hash(js)}"></script>`;

// ---------- conferência: tudo o que a página usa precisa existir ----------
const faltas = [];
for (const m of (CABECA + CORPO).matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
  const u = m[1]; if (u === '/' || u === PORTAL || u.startsWith('/novo/site.') || /\.(css|js)$/.test(u) && u.startsWith('/novo/site')) continue;
  if (!fs.existsSync(path.join(PUB, decodeURI(u))) && !fs.existsSync(path.join(PUB, decodeURI(u) + '.html'))) faltas.push(u);
}
if (!fs.existsSync(path.join(PUB, PORTAL.replace(/^\//, '') + '.html')) && !fs.existsSync(path.join(PUB, PORTAL.replace(/^\//, ''), 'index.html'))) faltas.push(PORTAL + ' (página do portal)');
if (!man.logos.length) faltas.push('nenhum logo de cliente');
if (!man.gallery.length) faltas.push('nenhuma foto na galeria');
if (faltas.length) { console.error('gerar.mjs: faltam arquivos que a página usa:\n  ' + [...new Set(faltas)].join('\n  ')); process.exit(1); }

// ---------- gravação ----------
fs.mkdirSync(path.join(MODELO, 'server'), { recursive: true });
fs.writeFileSync(path.join(MODELO, 'server', 'abit-pagina.ts'),
  '// Gerado por site/gerar.mjs na publicação. Não editar: mude content/*.json ou os arquivos de site/.\n'
  + `export const CABECA = ${JSON.stringify(CABECA)}\nexport const CORPO = ${JSON.stringify(CORPO)}\nexport const FIM = ${JSON.stringify(FIM)}\n`);
fs.mkdirSync(path.join(PUB, 'novo'), { recursive: true });
fs.writeFileSync(path.join(PUB, 'novo', 'site.css'), css);
fs.writeFileSync(path.join(PUB, 'novo', 'site.js'), js);
if (PREVIA) fs.writeFileSync(PREVIA, `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(site.title)}</title><meta name="description" content="${esc(site.description)}"><link rel="icon" href="/favicon.ico">${CABECA}</head><body>${CORPO}${FIM}</body></html>`);
console.log(`gerar.mjs: página pronta (${Math.round(CORPO.length / 1024)} KB), ${nServ} serviços, ${man.logos.length} logos, ${man.pairs.length} pares, ${man.gallery.length} fotos; corpo ${hash(CORPO)}`);
