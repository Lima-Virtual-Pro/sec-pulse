SecPulse Studio — Correction Lab 4.5.1
========================================

Objetivo
- Preparar correções locais e conservadoras para um padrão HTML conhecido.
- Nunca sobrescrever o arquivo original.
- Apoiar o ciclo de revisão, reteste e documentação.

Correção automática coberta
- Links <a> com target="_blank" reconhecido entre aspas.
- Acrescenta rel="noopener noreferrer" quando noopener não existe.
- Preserva tokens existentes no atributo rel.
- Verifica estaticamente se restaram links reconhecidos sem noopener.

Fluxo recomendado
1. Execute a auditoria HTML e revise os achados.
2. Selecione "Preparar correção segura".
3. Leia a quantidade de alterações e o status da validação automática.
4. Baixe a cópia separada.
5. Reimporte a cópia no Scanner e compare os achados.
6. Teste o comportamento no ambiente de homologação.
7. Registre evidências e aprove a publicação somente após revisão humana.

Não automatizado
- Content-Security-Policy (CSP), autenticação, autorização e RLS.
- Segredos, dependências, iframes, scripts, cabeçalhos HTTP e configurações do servidor.
- Correções que dependam de contexto funcional, backend ou política de negócio.

Limitações
- O motor é baseado em padrão textual conservador; não é um parser HTML completo.
- A validação pós-patch cobre somente o padrão automatizado.
- O reteste funcional e a revisão humana continuam obrigatórios.
- O Scanner não executa o arquivo auditado e não avalia backend ou recursos externos.
- Não usar como certificação de segurança ou substituto de pentest.

Privacidade
- O arquivo analisado permanece no navegador durante a análise.
- Histórico local guarda metadados, hash e achados resumidos; não guarda o código-fonte.
- Exporte e proteja os relatórios como registros potencialmente sensíveis.

© Lima Virtual — SecPulse Studio
