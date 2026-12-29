# Varredura de segurança

Data: 29/12/2026. Escopo: código do site, dependências, histórico do Git e configuração do servidor para a Locaweb (site exportado em `out/` e regras `.htaccess`).

**Resultado:** nenhuma brecha aberta no site que vai para o ar. Foram corrigidos dois alertas em ferramentas de desenvolvimento, e o código de servidor do app legado (ponto de maior risco) saiu do site publicado. As proteções do servidor foram testadas num Apache 2.4 local.

## O que foi verificado

| Área | Resultado |
| --- | --- |
| Dependências (`npm audit`) | Produção: 0 vulnerabilidades. Desenvolvimento: 2 encontradas e corrigidas (`cross-spawn`, crítica, injeção de comando no Windows; `minimatch`, baixa). Next.js atualizado de 16.4.6 para 16.5.3 (versão estável mais recente). Resultado final: 0. |
| Segredos | Nenhum `.env`, chave ou certificado versionado. O histórico completo do Git não contém padrões de chaves (OpenAI, Anthropic, AWS, GitHub, Slack, Google, chaves privadas). `.env.example` só tem comentários. |
| Código do site | Sem `innerHTML`, `dangerouslySetInnerHTML`, `eval`, cookies ou armazenamento local. O que o visitante digita só vira texto codificado em links de WhatsApp e e-mail; não dá para injetar destinatários extras (cc/bcc) nem executar código. Todos os links que abrem nova aba usam `rel="noreferrer"`. |
| Código de servidor | O app legado tinha `/api/teacher`, uma ponte sem autenticação nem limite para a API da OpenAI, que expunha mensagens de erro internas. As páginas e APIs legadas foram movidas para `legacy/` e não fazem parte do site exportado: o site publicado é só HTML, CSS, JS, fontes e imagens. |
| Dados pessoais | Cotação e mailing não enviam dados a nenhum servidor: a mensagem sai do navegador do visitante direto para o WhatsApp ou o e-mail dele. Não há cookies, rastreadores nem scripts ou fontes de terceiros. |
| Imagens | Convertidas para WebP sem metadados (EXIF). |
| Pacote exportado | O build falha se `out/` tiver mapas de código, `.env`, `.ts`/`.tsx` ou `package.json`. Arquivos ocultos copiados de `public/` são removidos. |

## Proteções no servidor (`.htaccess`)

| Proteção | Como |
| --- | --- |
| Scripts maliciosos (XSS) | `Content-Security-Policy` com `script-src 'self'` e o hash SHA-256 de cada script inline do build (calculado por `scripts/export-locaweb.mjs`). Teste: no uso normal, nenhuma violação; scripts injetados (inline e externo) foram bloqueados. |
| Site embutido em outro (clickjacking) | `X-Frame-Options: DENY` e `frame-ancestors 'none'`. |
| Outros cabeçalhos | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (câmera, microfone, localização, pagamento e USB desligados), `Cross-Origin-Opener-Policy: same-origin`. |
| Arquivos ocultos | `.env`, `.git` e afins respondem 404; `.htaccess` responde 403. `.well-known` fica liberado para o SSL. |
| Listagem de pastas | Pastas sem `index.html` respondem 404. |
| Rotas antigas | `/learn`, `/chat`, `/api/teacher` etc. respondem 404 com a página em português. |
| HTTPS | Redirecionamento e HSTS prontos, desligados até o SSL estar ativo. Testado: redireciona HTTP com 301 e não entra em laço atrás de proxy. |
| Desempenho | Compressão gzip; cache de 1 ano nos arquivos com hash, 7 dias nas fotos e revalidação no HTML. |

Validação do site servido pelo Apache com essas regras: `node qa/landing.cjs` passou nas 125 verificações, sem erros de console.

## Recomendações

1. **Ligar HTTPS e HSTS** assim que o cadeado aparecer no domínio (passo 5 de `docs/PUBLICACAO.md`).
2. **Acesso à Locaweb:** senha forte e verificação em duas etapas no painel, se disponível. Prefira FTPS/SFTP no FileZilla quando a hospedagem oferecer. Não compartilhe a senha de FTP por chat ou e-mail.
3. **Repositório público:** nunca versionar senhas ou `.env`. Se for usada publicação automática por GitHub Actions, os dados de FTP vão em *secrets* do repositório.
4. **Antes de cada nova publicação:** `npm audit` e atualização das dependências.
5. **Contato público:** telefone e e-mail do Décio ficam visíveis por escolha do negócio e podem atrair spam. Um e-mail comercial genérico é uma alternativa, se a empresa preferir.
6. **Integração futura do formulário:** ao trocar o `mailto:`/WhatsApp por envio a um servidor, incluir antispam, limite de envios, aviso de privacidade (LGPD) e atualizar a CSP (`connect-src`/`form-action`).

Ponto aceito: `style-src` permite estilos inline, necessários para os estilos dinâmicos do React. O risco é baixo porque scripts externos e inline não autorizados ficam bloqueados.
