# SecPulse Studio 4.5.4 — Análise técnica da versão publicada

**Data:** 19/12/2026  
**Repositório:** `Lima-Virtual-Pro/sec-pulse`  
**URL canônica definida:** https://secpulse.limavirtual.com.br/  
**CNAME:** `secpulse.limavirtual.com.br`
**Versão identificada no código-fonte:** 4.5.4

## 1. Parecer executivo

**Resultado: QA do repositório aprovado; versão servida pelo GitHub Pages não confirmada nesta verificação.**

A análise do código-fonte do branch padrão identificou a aplicação 4.5.4 e seus onze módulos de navegação. O workflow `SecPulse QA` associado ao commit documental `c70f820cf1a7ed610dd709deb23aef8815bc27b8` concluiu com sucesso. As etapas `Validate JavaScript syntax` e `Run SecPulse regression checks` foram aprovadas.

A tentativa de acessar diretamente a URL pública não retornou conteúdo verificável pelo canal automatizado utilizado. Portanto, não foi possível comparar o HTML servido com o arquivo versionado, confirmar o commit de Pages nem executar testes interativos no navegador. Esta limitação não prova indisponibilidade do site; significa apenas que a publicação não foi confirmada nesta auditoria.

## 2. Atualização do fluxo OAuth

A análise posterior identificou que `login.html` montava o destino OAuth com a origem do navegador acrescida do caminho legado `/sec-pulse/index.html`. O código foi corrigido para usar `https://secpulse.limavirtual.com.br/`, e a orientação de Redirect URLs em `index.html` foi atualizada. A documentação Supabase também foi alinhada ao domínio canônico. A configuração efetiva no painel Supabase e o teste real do login no navegador continuam dependentes de validação operacional após o deployment.

## 3. Escopo analisado
- `index.html` (versão 4.5.4; 124.060 caracteres no conteúdo retornado).
- `supabase-integration.js`.
- `login.html`.
- `lab.html` e `pagina-exposicao.html`.
- `scripts/qa.mjs`.
- `.github/workflows/qa.yml`.
- Documentação e migration de privilégios mínimos.

## 4. Itens positivos verificados
1. Versão 4.5.4 declarada no título, metadados e objeto de aplicação.
2. Onze páginas/módulos identificados: visão geral, scanner, inventário, correções, conformidade, evidências, monitor de mudanças, playbooks, aceite, workspace e configurações.
3. Navegação responsiva prevista por CSS, com regras específicas para telas estreitas.
4. Dados locais separados por usuário autenticado via chave derivada do userId e evento de troca de identidade.
5. Scanner HTML distingue itens que exigem revisão; cabeçalhos não legíveis são tratados como “Não verificável”.
6. Correction Lab prepara cópia e preserva o original.
7. QA automatizado do commit documental aprovado.
8. Políticas RLS e grants mínimos das quatro tabelas Supabase foram verificados em auditoria de backend anterior.
9. O teste funcional de duas contas independentes foi informado e aprovado pelo responsável do projeto.

## 5. Achados e riscos

### PUB-01 — Conteúdo servido em produção não comparado com o commit
**Prioridade:** alta para a homologação da release  
**Evidência:** tentativa automatizada de abrir a URL pública sem resposta verificável; não foi possível consultar o deployment do Pages associado ao commit.  
**Impacto:** não há prova independente de que o conteúdo em produção corresponda à versão 4.5.4 e ao commit aprovado.  
**Ação:** abrir a URL no navegador, confirmar versão visível, verificar Network/Console e comparar o conteúdo/commit com o branch aprovado. Registrar URL, horário, navegador e evidências.

### PUB-02 — Potencial injeção HTML no resultado do scanner de segredos
**Prioridade:** média; requer validação dinâmica  
**Evidência:** em `index.html`, linhas aproximadas 879–880 no arquivo analisado, valores derivados do conteúdo examinado são interpolados diretamente em `innerHTML`. O campo `r.value` não passa por `esc()` nesse ponto.  
**Impacto:** conteúdo de entrada especialmente construído pode ser interpretado como marcação HTML no DOM. O cenário depende de como o conteúdo é fornecido e deve ser reproduzido apenas com payload inofensivo de teste.  
**Ação:** escapar `r.value` com `esc()` ou criar elementos DOM e atribuir `textContent`; adicionar teste regressivo com strings contendo tags e atributos de evento.

### PUB-03 — Potencial injeção HTML em cabeçalhos HTTP apresentados pelo scanner de domínio
**Prioridade:** média; requer validação dinâmica  
**Evidência:** em `index.html`, linha aproximada 908, o valor de cabeçalho `val` é concatenado em string HTML sem escapar antes de atribuição a `innerHTML`.  
**Impacto:** se uma resposta cross-origin legível por CORS fornecer valor de cabeçalho controlado por terceiro contendo marcação, o navegador pode interpretá-la como HTML.  
**Ação:** aplicar `esc(val)` antes da interpolação ou renderizar via `textContent`; adicionar teste regressivo com cabeçalho sintético contendo caracteres HTML.

### PUB-04 — Restore valida formato superficial
**Prioridade:** média/baixa; depende de dados importados  
**Evidência:** o fluxo de restauração verifica produto, existência de data e se workspaces é array antes de migrar e salvar.  
**Impacto:** um JSON malformado estruturalmente ou excessivo pode causar estado inconsistente, erro de interface ou consumo elevado de memória.  
**Ação:** validar schema completo, tipos, limites de tamanho e contagem de itens antes de substituir o estado; preservar o estado atual se a validação falhar.

### PUB-05 — Papéis são locais, não RBAC de servidor
**Prioridade:** informativa para arquitetura; alta se o produto for anunciado como RBAC multiusuário  
**Evidência:** papéis e controles de workspace são mantidos no cliente.  
**Impacto:** um usuário com controle do navegador pode manipular estado local; não existe autorização de backend por papel/workspace.  
**Ação:** manter a comunicação explícita de que os perfis são locais. Se houver necessidade futura de colaboração, projetar modelo server-side com memberships, RLS e testes negativos próprios.

### PUB-06 — Sincronização remota em várias chamadas
**Prioridade:** média  
**Evidência:** o fluxo cria scan, findings, report, audit log e atualiza status em operações REST separadas.  
**Impacto:** uma falha intermediária pode deixar registros parciais. Não presumir transação atômica ou rollback completo.  
**Ação:** considerar operação transacional no backend, idempotência e reconciliação de falhas antes de ampliar o uso multiusuário/comercial.

## 6. Limites do scanner
- A auditoria HTML é estática; não executa o conteúdo.
- O índice de triagem é heurístico, não probabilidade de exploração.
- A consulta HTTP do navegador depende de CORS e não confirma ausência de cabeçalhos ocultos.
- Checklist OWASP é orientativo, não certificação.
- SHA-256 é hash de integridade, não assinatura digital.
- O scanner não substitui DAST, pentest ou revisão de infraestrutura.

## 7. Plano de validação em navegador
Executar com dados sintéticos e registrar evidências:
1. Confirmar versão 4.5.4 na URL publicada.
2. Abrir todos os onze módulos e verificar ausência de erros de console.
3. Testar 320, 360, 390 px e desktop.
4. Scanner de segredos: conteúdo benigno, conteúdo sem achados e amostra com caracteres HTML.
5. Scanner de domínio: destino controlado com cabeçalhos conhecidos, valores especiais e cenários CORS.
6. Auditoria HTML: amostras positivas/negativas; baixar e reimportar cópia corrigida.
7. Backup e restauração: JSON válido, inválido e acima do limite definido.
8. Login Google, retorno OAuth, refresh e logout.
9. Duas contas distintas: verificar workspaces privados e tentativas de acesso cruzado.
10. Sincronização: confirmar registros e tratar falha parcial.
11. Confirmar deployment Pages do mesmo commit aprovado.

## 8. Conclusão
O código-fonte versionado apresenta uma base funcional organizada e o workflow de QA do commit consultado está aprovado. Foram identificados dois pontos de interpolação de conteúdo em `innerHTML` que merecem correção preventiva e testes de regressão, além de melhorias de validação de backup e resiliência da sincronização.

**Status final desta análise:**  
- QA estático do repositório: **aprovado**.  
- Isolamento funcional em duas contas: **aprovado pelo teste informado pelo responsável**.  
- Configuração RLS/grants examinada: **aprovada no escopo consultado**.  
- Equivalência entre branch e site publicado: **não confirmada**.  
- Homologação integral da versão publicada: **pendente**.

Não se declara certificação de segurança, DAST, pentest ou homologação completa do conteúdo em produção.


## 9. Registro complementar — correção do retorno OAuth (19/12/2026)

### Ocorrência
Após autenticação Google, o navegador retornava para o host legado `lima-virtual-pro.github.io`, terminando em erro 404 e exibindo um parâmetro/token na URL. O responsável confirmou posteriormente que o fluxo passou a funcionar após ajuste da configuração de URL no Supabase.

### Evidências e validação
- Código de `login.html` na branch `main`: `signInWithOAuth` define `redirectTo: https://secpulse.limavirtual.com.br/`.
- O cliente Supabase usa PKCE, `detectSessionInUrl: true`, persistência de sessão e a mesma chave de armazenamento nas páginas de login e integração.
- A configuração do Supabase foi ajustada pelo responsável; o login foi repetido e o responsável informou que o retorno passou a funcionar.
- Classificação: **teste funcional OAuth aprovado por confirmação do responsável do projeto**. Não equivale a teste automatizado de navegador independente.
- Não foram alteradas políticas RLS, MFA, grants ou configurações globais compartilhadas do projeto Supabase durante esta correção.

### Resultado e escopo
O incidente de redirecionamento OAuth fica **resolvido conforme teste informado**. A prontidão da autenticação Google fica aprovada no fluxo principal observado pelo responsável. Recomenda-se ainda confirmar persistência após refresh e logout/login em nova sessão, se esses passos não tiverem sido exercitados no mesmo teste.

### Pendências gerais que permanecem
Este registro não encerra os achados PUB-02 a PUB-06 nem comprova equivalência completa entre o commit e o conteúdo servido em produção. Permanecem necessários os testes de navegador, responsividade, validação de backup/restauração, resiliência da sincronização e verificação independente da publicação listados nas seções anteriores.

**Conclusão atualizada:** correção do retorno Google OAuth — **aprovada no teste informado pelo responsável**; prontidão integral da release 4.5.4 — **condicional, não homologada integralmente** até fechamento das pendências técnicas e evidências de produção.
