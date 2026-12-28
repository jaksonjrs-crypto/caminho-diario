# Caminho Diário (fora do Lovable)

Banco e login: Supabase, projeto `caminho-diario`. Hospedagem prevista: Cloudflare (ainda não publicado).

    npm install
    npm run dev      # testar no computador
    npm run deploy   # publicar na Cloudflare (pede login)

As explicações das passagens (tabela passage_notes) foram escritas por IA: revisar.

Falta:
1. Adicionar Nova Bíblia Viva e Bíblia Portuguesa Mundial (a Bíblia Livre já está em public/dados).
2. Publicar e, no Supabase (Authentication > URL Configuration), informar o endereço do site.
3. Configurar um envio de e-mail próprio (SMTP, ex.: Resend). O envio padrão do Supabase só atende e-mails da sua equipe.
4. Revisar os textos e os versículos dos 7 dias, citados de memória.
5. "Esqueci minha senha" ainda não existe.

## Bíblia e notas de estudo

Arquivos estáticos em public/dados, gerados por scripts/gerar_dados.py (tabela bible_verses não é usada).
- Bíblia Livre (BLIVRE), Diego Santos, Mario Sérgio e Marco Teles, Creative Commons Atribuição.
- Aquifer Open Study Notes (Mission Mutual), adaptação das Tyndale Open Study Notes, CC BY-SA 4.0: manter o crédito e a mesma licença nas notas. Tradução sem revisão declarada.

## Áudio e contexto (piloto: João)

public/dados/guias/JHN.json: contexto histórico e explicação de cada capítulo (escritos por IA, revisar) e os trechos de fala de Jesus.
João tem narração gravada (voz neural Kokoro, `public/audio/JHN`, gerada por `scripts/gerar_audio.py`). Onde não há gravação, o app usa a voz do próprio aparelho (speechSynthesis). Para outro livro: criar o guia, incluir o código em GUIDED_BOOKS, gravar o áudio e incluir em RECORDED_BOOKS. Se mudar o texto de um guia, apagar o áudio dele e gravar de novo.
