# SecPulse Studio 4.5.4 — Qualidade e confiabilidade da auditoria

## Objetivo
Reduzir falsos positivos, separar evidência observada de hipótese e impedir que limitações do navegador sejam apresentadas como vulnerabilidades confirmadas.

## Regras de evidência
- **Presente (exposto):** o navegador recebeu e conseguiu ler o cabeçalho.
- **Não verificável pelo navegador:** o valor não está acessível ao JavaScript. Isso pode decorrer de CORS e não prova ausência no servidor.
- **Ausente confirmado:** somente após verificação por fonte autoritativa do servidor, proxy/CDN ou ferramenta externa autorizada.
- **Informativo:** observação estrutural que não comprova vulnerabilidade isoladamente.

## Alterações 4.5.4
1. A verificação de cabeçalhos no navegador não classifica mais valores ilegíveis como ausentes.
2. A consulta de domínio informa explicitamente que resposta HTTP 200 comprova conectividade, não ausência/presença de cabeçalhos não expostos.
3. Ausência de meta CSP no HTML passou de severidade Média para Informativa. A CSP pode ser entregue por cabeçalho HTTP.
4. A métrica foi renomeada para **Índice de triagem**, com explicação de que é heurística, não probabilidade de exploração, conformidade ou segurança global.
5. Achados estáticos são marcados como `needs-review` e `static-source`, exigindo validação contextual.
6. Versão do mecanismo: `4.5.4-audit-trace.3`.

## Limitações mantidas explicitamente
- O scanner estático não executa o HTML e não prova explorabilidade.
- A consulta HTTP no navegador não substitui verificação externa de cabeçalhos.
- TLS/certificado, cadeia, configuração de servidor, CSP efetiva e políticas de borda exigem verificação adequada fora do DOM.
- Checklist manual não equivale a certificação OWASP ASVS.
- SHA-256 é verificação de integridade, não assinatura digital nem prova de autoria.

## Critérios de homologação
- Testar um servidor controlado com cabeçalhos conhecidos e cabeçalhos deliberadamente ausentes.
- Repetir o teste com CORS sem `Access-Control-Expose-Headers` e com exposição explícita.
- Confirmar que cabeçalho oculto permanece **Não verificável**, nunca **Ausente**.
- Validar achados estáticos com amostras positivas e negativas.
- Executar QA automatizado e regressão funcional no navegador.
- Validar isolamento de workspaces com duas contas autenticadas distintas.

## Parecer
A versão melhora a precisão sem declarar a plataforma integralmente homologada. A aprovação final depende dos testes controlados, da execução do workflow e da validação funcional em ambiente publicado.
