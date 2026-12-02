# Site da ABIT (abitprojetos.com.br)

A página inicial do site é montada na publicação, a partir dos arquivos desta pasta e da pasta `content/`.
O endereço `/portal` (sistema e Portal do Cliente) é o arquivo `public/portal.html` e não passa por aqui.

## Para mudar o conteúdo

Edite os arquivos de `content/` aqui mesmo no GitHub. Ao salvar na `main`, o site é publicado em cerca de um minuto.

| O que | Onde |
|---|---|
| Título, texto e números do início | `content/hero.json` |
| Serviços e grupos | `content/services.json` |
| Fotos dos projetos | `content/projetos.json` (arquivos em `public/images/projetos/`) |
| Texto do Portal do Cliente | `content/portal.json` |
| Quem somos | `content/about.json` |
| Clientes (logos) | `content/clients.json` (arquivos em `public/images/logos/`) |
| Contatos | `content/contact.json` |
| Rodapé | `content/footer.json` |
| Menu, WhatsApp, Instagram e endereço | `content/site.json` |

Logo novo de cliente: envie a imagem para `public/images/logos/` e acrescente uma linha em `content/clients.json`.
O logo é convertido sozinho para uma cor só.

Foto nova: envie para `public/images/projetos/` e acrescente o nome em `gallery` (galeria) ou em `pairs`
(imagens com a fachada em cima e o modelo estrutural embaixo) no `content/projetos.json`.

## Arquivos desta pasta

- `gerar.mjs`: monta a página (HTML) a partir de `content/`.
- `site.css`: o visual.
- `site.js`: as interações (estrutura do início, galeria, serviços, menu).
- `imagens.py`: prepara os logos, as fotos e a imagem de compartilhamento.

O plugin `ajustes/server/plugins/abit-site.ts` coloca a página montada no lugar da página do modelo.
Os passos da publicação estão em `.github/workflows/deploy.yml`.

## Testar antes de publicar

Envie as mudanças para um ramo com nome começando em `previa/`. O site é construído e conferido, sem publicar.
Depois, junte o ramo à `main` para publicar.
