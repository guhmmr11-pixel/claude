# Publicação na Locaweb

O site é exportado como arquivos estáticos (HTML, CSS, JavaScript, fontes e imagens). Ele não precisa de Node.js, PHP nem banco de dados no servidor, então funciona na Hospedagem de Sites da Locaweb (Linux, Apache), na pasta `public_html`.

## 1. Gerar os arquivos

```bash
npm ci
```

```bash
npm run build
```

O comando cria a pasta `out/` com tudo o que vai para o servidor, inclusive os arquivos `.htaccess` (segurança, cache, compressão e página 404). Para conferir antes de enviar:

```bash
npm run preview
```

Depois abra `http://localhost:4173`.

Opcional, quando o domínio definitivo for conhecido (ativa o endereço canônico para buscadores):

```bash
NEXT_PUBLIC_SITE_URL=https://www.seudominio.com.br npm run build
```

No Windows (cmd), use `set NEXT_PUBLIC_SITE_URL=https://www.seudominio.com.br` numa linha e `npm run build` na seguinte.

## 2. Antes de enviar

1. **SSL:** no painel da Locaweb, confira se o certificado SSL (Let's Encrypt gratuito) está ativo para o domínio. Na hospedagem compartilhada, a Locaweb emite e instala esse certificado automaticamente quando o domínio aponta para ela.
2. **Backup:** se já existe um site em `public_html`, baixe uma cópia de tudo antes de substituir.
3. **Dados de FTP:** no painel, em **Arquivos e FTP**, anote servidor, usuário e senha. Não envie a senha por chat nem por e-mail.

O e-mail do domínio (por exemplo, `decio@sinaldig.com.br`) não depende dos arquivos do site e não é afetado.

## 3. Enviar

Com o FileZilla (ou o Web FTP da Locaweb):

1. Conecte com os dados de FTP. No FileZilla, ative **Servidor → Forçar exibição de arquivos ocultos** para ver os `.htaccess`.
2. No servidor, abra a pasta `public_html`. Mova os arquivos do site antigo para uma pasta de backup ou apague-os depois do backup. Não apague `.well-known`, se existir (usada na validação do SSL).
3. Do seu computador, envie **o conteúdo** da pasta `out/` (ou do ZIP já pronto) para dentro de `public_html`: `index.html`, `404.html`, `.htaccess`, `_next/`, `images/`, `icon.svg` e os arquivos `.txt`. Não envie a pasta `out` em si.

## 4. Conferir no ar

Abra o domínio numa janela anônima e no celular:

- A página carrega com fotos e animações, e o painel de cotação abre ao clicar numa foto.
- `https://seudominio/learn` mostra a página "Página não encontrada".
- O botão "Enviar pelo WhatsApp" da cotação abre o WhatsApp de `(11) 99901-5519` com a mensagem (não precisa enviar).

Para o teste completo (125 verificações):

```bash
npm install --no-save playwright && npx playwright install chromium
```

```bash
node qa/landing.cjs https://seudominio.com.br/
```

## 5. Ligar o HTTPS obrigatório (depois que o cadeado aparecer)

Quando `https://seudominio` abrir com cadeado, edite o `.htaccess` da raiz de `public_html` (ou `deploy/locaweb/htaccess.template` e rode o build de novo):

1. Remova o `# ` do começo das três linhas abaixo de `# --- HTTPS ---`.
2. Remova o `# ` da linha `Header always set Strict-Transport-Security`.
3. Reenvie o arquivo e teste `http://seudominio`: deve ir sozinho para `https://`.

A regra testada considera tanto o HTTPS direto quanto o cabeçalho `X-Forwarded-Proto`, então não entra em laço se a Locaweb estiver atrás de um proxy.

## Atualizações futuras

Para cada mudança: `npm run build` e reenviar o conteúdo de `out/` para `public_html`, substituindo os arquivos. Os arquivos em `_next/static/` mudam de nome a cada versão; pastas antigas de `_next/static/` podem ser apagadas depois.

A Locaweb também documenta publicação automática do GitHub para `public_html` por FTP com GitHub Actions, guardando os dados de FTP como *secrets* do repositório. Isso pode ser configurado depois, se a equipe quiser publicar a cada commit.

## Outra opção: Vercel

O mesmo build estático também pode ser publicado na Vercel (importe o repositório; não é preciso nenhuma variável). Para site comercial, a Vercel exige plano pago (o Hobby é só para uso pessoal).
