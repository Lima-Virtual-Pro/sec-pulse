# SecPulse Studio 4.5.0 — Release notes e QA

Data: 28/11/2026  
Repositório: `Lima-Virtual-Pro/sec-pulse`

## Entrega 4.5.0

Esta versão consolida correções defensivas do Scanner HTML e adiciona o primeiro fluxo de correção segura assistida (Correction Lab).

### Melhorias e correções

- Atualização da versão do produto para 4.5.0.
- Normalização de `findings` no renderizador, score, histórico e relatório para tolerar estruturas incompletas ou malformadas.
- Comparação de auditorias protegida contra itens nulos, primitivos e arrays inválidos.
- Correção do armazenamento de histórico para validar o objeto de relatório e os achados antes de mapear.
- Nível de auditoria protegido para entrada que não seja um array de achados válidos.
- Correction Lab com patch determinístico para links `target="_blank"` que não possuem `noopener`.
- O patch preserva os tokens existentes em `rel`, acrescenta `noopener noreferrer` quando necessário e evita duplicar `noreferrer`.
- A correção é preparada em memória e baixada como arquivo separado; o arquivo original não é sobrescrito.
- Aviso explícito para revisar e testar a cópia corrigida antes de publicar.
- Testes automatizados adicionados para patch de links, entradas malformadas e assertions estáticas.
- Workflow GitHub Actions configurado para extrair o JavaScript inline, executar `node --check` e rodar os testes.

## Escopo do Correction Lab

A primeira versão **não aplica todas as recomendações do Scanner**. Ela automatiza somente uma correção determinística de baixo risco para links com `target="_blank"` sem proteção `noopener`.

Os demais achados continuam sendo orientações. Não são corrigidos automaticamente: CSP, segredos, autenticação, RLS, scripts inline, dependências, iframes e configuração de servidor. Essas alterações exigem contexto e validação específica.

## Evidências de QA e status

- Verificação pelo GitHub Connector: `index.html` contém versão 4.5.0, painel Correction Lab, guards de entrada e ausência do registro de `sw.js` inexistente.
- Teste local de lógica: os cenários de patch para links novos, atributos `rel` existentes, links já protegidos, múltiplos links e relatório inválido foram exercitados em harness Node separado.
- Suite `tests/qa_4_5.js` criada para executar contra o HTML real do repositório.
- Workflow `.github/workflows/qa.yml` criado para executar verificação de sintaxe e testes no GitHub Actions.

**Não foi possível confirmar a execução do workflow remoto nesta sessão:** o status do commit não retornou checks nem workflow runs. Portanto, o resultado do GitHub Actions permanece pendente de confirmação.

**QA funcional de navegador ainda pendente:** não foram executados testes end-to-end em Android/desktop, nem verificada a publicação atual do GitHub Pages. A versão não deve ser interpretada como certificação de segurança ou aprovação integral de produção até completar esses testes.

## Checklist de aceite manual

1. Auditar HTML válido com 0, 1 e vários achados.
2. Testar arquivo vazio, extensão inválida e arquivo acima de 2 MB.
3. Reproduzir registros legados com `findings: null`, ausente e itens nulos.
4. Confirmar que falhas exibem mensagem útil e não quebram a página.
5. Exportar parecer HTML e imprimir/Salvar como PDF.
6. Confirmar histórico, comparação, limpeza e persistência local.
7. No Correction Lab, verificar links sem `rel`, com `rel` existente e já contendo `noopener`.
8. Baixar a cópia corrigida, reexecutar Scanner e comparar resultados.
9. Testar menus, abas, backup/restauração e módulos principais.
10. Verificar console, erros de rede, responsividade (320/360/390 px) e deploy GitHub Pages.

## Limitações

A análise estática local não avalia backend, Supabase/RLS, APIs privadas, arquivos externos, comportamento em execução ou headers efetivamente entregues pelo servidor. O score é heurístico. O patch engine é limitado e não garante ausência de vulnerabilidades.
