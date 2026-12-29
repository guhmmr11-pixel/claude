import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exportação estática: `npm run build` gera a pasta `out/` com HTML, CSS, JS e imagens,
  // pronta para hospedagem comum (Locaweb, Apache, qualquer servidor de arquivos).
  output: "export",
  images: {
    // Sem servidor Node não há otimização em tempo real; as fotos em public/images já vão
    // em WebP no tamanho certo (veja docs/ASSETS.md).
    unoptimized: true
  },
  poweredByHeader: false
};

export default nextConfig;
