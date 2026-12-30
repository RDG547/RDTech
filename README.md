# Site oficial da RDTech

Site da RDTech em `www.rdtech.dev.br`: apresenta a empresa, mostra os projetos e recebe pedidos de orçamento. É estático, publicado pela Vercel a cada envio para a `main`.

## Estrutura

- `index.html`: página inicial, na ordem abertura, demonstrações, serviços, projetos, como funciona, orçamento e sobre.
- `abertura.js`: o editor da abertura. Escreve o código de cada parte (app, site, bot e painel) e monta o resultado ao lado. O nome e a cor escolhidos pelo visitante valem também na demonstração.
- `sistema.js`: a demonstração. O app do cliente e o painel do dono dividem o mesmo estado, na memória da página. Produtos, preços, textos e etapas de cada negócio ficam no começo do arquivo.
- `cenas.js`: o que se move em canvas dentro da demonstração (lanche, pizza, arara, provador, cílios, chapa, forno, rua e cidade).
- `efeitos.js`: chip e trilhas dos serviços, onda de luz, fio do "como funciona", globo do Mandato, morro e mini jogo do LaFAC e o formulário.
- `inicio.css`: estilos só da página inicial.
- As imagens das demonstrações ficam em `assets/demos/` e as dos jogos em `assets/jogos/`.
- Cada projeto tem uma página em `produtos/<slug>/index.html`.
- Os ícones ficam em `assets/icones.svg`, um símbolo por ícone, da biblioteca Lucide (licença ISC). Para usar: `<svg aria-hidden="true"><use href="/assets/icones.svg#smartphone"/></svg>`.
- Os filtros e as ampliações de tela usam `catalogo.js`. O catálogo, as páginas e os links continuam acessíveis sem JavaScript.
- Os ícones, as telas, os vídeos MP4 e as legendas em português dos outros projetos ficam em `assets/produtos/`. As licenças das fontes locais ficam em `assets/inter-OFL.txt`, `assets/manrope-OFL.txt` e `assets/jetbrains-mono-OFL.txt`.
- Ao incluir um projeto, atualize o cartão e o ItemList em `index.html`, crie a página e inclua o endereço canônico em `sitemap.xml`.

### Receber os orçamentos pelo WhatsApp

Em `index.html`, no formulário `form-orcamento`, preencha `data-whatsapp` com o número completo, só dígitos (exemplo: `5521999999999`). O botão passa a dizer "Enviar pelo WhatsApp". Vazio, o pedido sai pelo aplicativo de e-mail.

### Marcas nas demonstrações

As demonstrações usam marcas e preços de exemplo. Não coloque nome, logo ou cardápio de uma loja real sem a autorização do dono.

- `produtos/carro-das-delicias/politica-de-privacidade/index.html`: política de privacidade do app no domínio RDTech.
- `produtos/carro-das-delicias/termos-de-servico/index.html`: termos de serviço do app no domínio RDTech.
- `produtos/carro-das-delicias/excluir-conta/index.html`: formulário público de solicitação de exclusão de conta.
- `contato/index.html`: canal oficial de contato.
- `privacidade/index.html`: política de privacidade institucional.
- `termos/index.html`: termos de uso do site.
- `robots.txt` e `sitemap.xml`: indexação.
- `.well-known/security.txt`: contato público para assuntos de segurança.

- `assets/rdtech-icon.png`: ícone oficial da empresa, gerado a partir da imagem do perfil RD Tech.
- `assets/carro-das-delicias-icon.png`: ícone oficial do aplicativo Carro das Delícias usado na página do produto.
- `vercel.json`: URLs limpas, barras finais e headers básicos de segurança.

## Identidade visual e acessibilidade

O arquivo `styles.css` define a navegação, o rodapé e as páginas institucionais. O arquivo `catalogo.css` define os cartões e as páginas dos produtos, e o `inicio.css` cuida só da página inicial. O chip dos serviços usa três camadas renderizadas na mesma projeção, de `assets/rd-camada-0.webp` a `assets/rd-camada-2.webp`.

As animações param sozinhas quando saem da tela. O site respeita `prefers-reduced-motion` e mantém os links disponíveis sem JavaScript. As galerias aceitam toque, setas do teclado e Esc.

## Deploy na Vercel

1. Importe este projeto na Vercel.
2. Configure o domínio `rdtech.dev.br` no projeto.
3. Configure também `www.rdtech.dev.br`, se quiser aceitar o subdomínio `www`.
4. Use os registros DNS exibidos pela própria Vercel no painel do domínio.
5. Aguarde a propagação e confirme que `https://www.rdtech.dev.br/` abre com HTTPS.

Este projeto não depende de build. A Vercel deve servir os arquivos estáticos diretamente.

## Verificacao no Google Search Console

Recomendado:

1. Abra o Google Search Console.
2. Adicione uma propriedade do tipo **Domínio** para `rdtech.dev.br`.
3. Copie o registro TXT que o Google gerar.
4. Adicione esse TXT no DNS do domínio, no mesmo provedor onde você configura os apontamentos para a Vercel.
5. Aguarde a propagação e clique em **Verificar** no Search Console.

Alternativa:

- Se preferir uma propriedade de **prefixo de URL**, use `https://www.rdtech.dev.br/`.
- O Google pode oferecer uma meta tag HTML. Nesse caso, cole a tag exata no `<head>` de `index.html`, no ponto marcado pelo comentário de Search Console.

## Validacao no Google Play Console

Depois que o domínio estiver verificado no Search Console:

1. No Play Console, abra **Detalhes da conta**.
2. Informe `https://www.rdtech.dev.br/` como site principal da organização.
3. Envie o pedido de verificação.
4. Aprove a solicitação no Search Console com o mesmo usuário proprietário da propriedade.

## Ajustes antes de publicar

- O único e-mail público configurado no site é `suporte@rdtech.dev.br`.
- Se a conta de desenvolvedor do Google Play usa razão social, CNPJ ou endereço comercial específico, atualize o bloco "Informações institucionais" com os dados oficiais correspondentes.
- Aplicativos publicados pela RDTech podem ter páginas próprias dentro de `produtos/` e documentos específicos no site público de cada app.
