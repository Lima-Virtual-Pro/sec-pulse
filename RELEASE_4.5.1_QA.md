# SecPulse Studio 4.5.1 — Release notes e QA

Data: 15/12/2026  
Repositório: `Lima-Virtual-Pro/sec-pulse`  
Baseline: 4.5.0

## Objetivo

Evoluir o Correction Lab sem ampliar indevidamente o escopo de automação. A versão preserva a arquitetura local-first e mantém a correção original como cópia separada.

## Correction Lab — melhorias

- Mensagens de escopo e limitações mais explícitas.
- Patch conservador para links HTML com `target="_blank"` e atributo `rel` entre aspas simples ou duplas.
- Preserva tokens preexistentes de `rel` e acrescenta `noopener noreferrer` quando `noopener` ainda não está presente.
- Validação pós-patch verifica se restaram links reconhecidos pelo padrão sem `noopener`; se houver, interrompe a liberação da cópia.
- Resultado apresenta status da validação, quantidade de links alterados e pendências.
- Reforço do procedimento: preparar, revisar, baixar, reimportar no Scanner, comparar e testar manualmente.
- Arquivo original nunca é sobrescrito.

## QA automatizado

A suíte `tests/qa_4_5.js` agora verifica:
1. Versão e presença do painel Correction Lab.
2. Proteção para link simples e preservação do markup.
3. Preservação de tokens `rel` já existentes e ausência de duplicação de `noreferrer`.
4. Não alteração de links já protegidos.
5. Tratamento de múltiplos links elegíveis.
6. Rejeição de relatório de auditoria não concluído.
7. Tags/atributos com capitalização diferente e aspas simples.
8. Comparação defensiva com entradas nulas e malformadas.

O workflow GitHub Actions executa verificação sintática do JavaScript inline e os testes Node.

## Limites e segurança

- O patch automatizado cobre exclusivamente o padrão reconhecido de links `<a target="_blank">` com atributo alvo entre aspas.
- Não reescreve CSP, autenticação, autorização, RLS, segredos, dependências, iframes, scripts ou configuração de servidor.
- A validação pós-patch é uma checagem estática do padrão tratado, não uma validação DOM completa nem prova de segurança.
- A correção deve ser reimportada e auditada novamente; teste funcional e revisão humana são obrigatórios.
- O score do Scanner permanece heurístico.
- Workspaces e papéis permanecem locais ao navegador; não equivalem a isolamento multi-tenant ou RBAC no servidor.
- A sincronização Supabase exige projeto correto, esquema e políticas RLS verificadas; não considerar produção validada sem testes reais.

## Critérios de aceite manual pendentes

- Executar GitHub Actions no commit da release e confirmar sucesso.
- Testar Android e desktop, incluindo larguras 320, 360 e 390 px.
- Abrir HTML corrigido em navegador, reimportar no Scanner e comparar os achados.
- Testar arquivo vazio, extensão inválida, limite de 2 MB e HTML malformado.
- Verificar console, downloads, impressão/PDF, navegação e persistência.
- Validar login, sincronização e RLS no projeto Supabase correto antes de ativar uso comercial.

## Status de homologação

A automação está sujeita ao QA do workflow após o commit. Esta release não é certificação, pentest completo ou declaração de conformidade. Os testes de navegador e validação de backend permanecem etapas distintas.
