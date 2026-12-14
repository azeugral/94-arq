# 94 Arq: prévia do site

Prévia feita pela L R G Z (noindex) a partir do Instagram [@94.arq](https://www.instagram.com/94.arq/).

## Conceito
- **Hero:** a planta do apartamento 94, bloco A, onde o escritório nasceu. Ela se desenha em traço duplo, o mesmo dos numerais vazados da logo.
  - O "94" se desenha no hall de entrada.
  - Cada cômodo acende com um projeto real das arquitetas e, depois, troca de projeto, um de cada vez.
- **Paleta:**
  - papel #f1f0ec;
  - tinta #141516;
  - sálvia #5b765f, tirada da marcenaria verde dos projetos delas.
- **Fontes:** Archivo expandida (títulos) e Hanken Grotesk (texto), servidas pelo próprio site.
- **Fundo vivo:** textura de tinta em deriva lenta + grão.

## Seções
Planta (hero) · Projetos (40, com filtros e lightbox "Quero um projeto assim") · Antes e depois · O nome é um endereço (sobre) · Camila e Bruna · Depoimentos · Como funciona + formulário de orçamento (WhatsApp da Camila ou da Bruna) · Onde atendemos.

## Ferramentas
- `tools/prep.py`: upscale (Real-ESRGAN), remoção da marca d'água 94 (LaMa) e recortes; gera `js/dados.js`.
- `tools/logo.py`: vetoriza a logo do post de 20/07/2022.

## CONFIRMAR
- Endereço do escritório, ou atendimento só com hora marcada.
- Qual WhatsApp é o principal. O formulário deixa escolher; o padrão é a Camila.
- Cidades atendidas (Campinas, Piracicaba, Araras e Limeira vêm das hashtags).
- Uso dos depoimentos: avaliação do Google de cliente "J.", story do Espaço Bruna Sales e print de WhatsApp.
- Nomes dos projetos. C&J, J&H, I&M e S&F são as iniciais usadas nas legendas.
- Casacor 2024 foi uma visita, não participação. Não aparece no site.
