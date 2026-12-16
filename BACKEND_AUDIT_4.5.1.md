# SecPulse Studio 4.5.1 — Auditoria técnica do backend

**Data:** 16/12/2026  
**Repositório:** `Lima-Virtual-Pro/sec-pulse`  
**Escopo executado:** inspeção estática de `supabase-integration.js`, `login.html`, `SUPABASE_SETUP.md` e integração chamada pelo frontend.  
**Status:** auditoria parcial de código concluída; auditoria do backend remoto bloqueada por ausência de acesso ao projeto Supabase configurado.

## 1. Conclusão executiva

**Não aprovar o backend para uso comercial multiusuário até a validação do projeto correto, RLS, grants, isolamento entre usuários/workspaces e fluxo de sincronização.**

O frontend contém integração Supabase Auth e Data API, mas o repositório não apresenta evidência suficiente para comprovar o esquema SQL implantado, as políticas RLS, os privilégios, triggers, views, funções, Storage, logs ou configurações de Auth do ambiente de produção.

O código envia dados com `user_id` e usa sessão Supabase, mas isso não comprova isolamento: a proteção efetiva depende de grants e políticas RLS no banco remoto.

## 2. Bloqueio de identidade do projeto

O código e a documentação apontam para:

- URL: `https://xinhgatxufnrxdtpeziy.supabase.co`
- Projeto/ref: `xinhgatxufnrxdtpeziy`

A listagem Supabase disponível nesta auditoria mostrou somente os projetos `Lima Redator` (`xacuawtdrdqjoyxmkykg`) e `Painel-Lima-Virtual` (`piagfpnjiwpngbikkkfp`). O projeto `xinhgatxufnrxdtpeziy` não apareceu na lista; a tentativa de consultar seus detalhes retornou ausência de permissão.

**Impacto:** não foi possível inspecionar tabelas, colunas, constraints, migrations, políticas RLS, advisors, funções Edge ou logs do backend que o SecPulse declara usar. Não foram executadas alterações no banco nem em projetos Supabase diferentes.

## 3. Achados no código

### A-01 — Projeto remoto não acessível pela conexão administrativa
**Severidade: bloqueador de homologação**

O endpoint configurado não corresponde a nenhum projeto listado pela conexão Supabase atual. A tentativa de obter detalhes do projeto foi negada.

**Ação necessária:** conceder acesso administrativo/leitura ao projeto correto ou conectar a conta Supabase que o administra. Confirmar o project ref diretamente no Dashboard antes de qualquer migração.

### A-02 — RLS e isolamento multiusuário sem evidência verificável
**Severidade: crítica até comprovação**

A sincronização grava registros em `secpulse_scans`, `secpulse_findings`, `secpulse_reports` e `secpulse_audit_logs`, enviando `user_id` obtido da sessão. Não há no repositório uma migration SQL ou política RLS verificável que demonstre:
- RLS habilitado em todas as tabelas expostas;
- SELECT/INSERT/UPDATE/DELETE limitados ao proprietário;
- políticas UPDATE com `USING` e `WITH CHECK`;
- grants mínimos por papel;
- isolamento por workspace, caso workspaces sejam compartilhados;
- proteção de views e funções privilegiadas.

**Ação necessária:** inventariar o schema remoto, grants, policies, views, funções e triggers; executar testes negativos com duas contas distintas. Não aplicar uma política genérica sem confirmar o modelo de propriedade e compartilhamento.

### A-03 — Sincronização não idempotente e sujeita a duplicação
**Severidade: alta**

Cada clique cria novos registros de scan, findings, reports e audit logs por meio de `insert`. Não há chave de idempotência nem upsert baseado em identificador estável de sincronização.

**Risco:** repetir uma sincronização após timeout, falha parcial ou clique repetido pode duplicar backups, achados e logs.

**Ação necessária:** definir um identificador único por workspace e versão/estado de sincronização, constraints UNIQUE no banco e operação idempotente. Projetar a sincronização para reprocessamento seguro.

### A-04 — Falha parcial sem transação atômica
**Severidade: alta**

A rotina grava scan, findings, report, audit log e status em chamadas REST separadas. Se uma etapa posterior falhar, etapas anteriores permanecem persistidas. O catch tenta marcar o scan como failed, mas não verifica o erro dessa atualização.

**Risco:** registros órfãos/inconsistentes e falsos estados de conclusão; uma nova tentativa pode duplicar dados.

**Ação necessária:** mover o fluxo para uma Edge Function transacional ou RPC PostgreSQL controlada, com validação de usuário e workspace, rollback em erro e resultado rastreável. Usar `SECURITY INVOKER` por padrão; qualquer função `SECURITY DEFINER` exige justificativa e revisão rigorosa.

### A-05 — Verificação de conexão testa apenas leitura de uma tabela
**Severidade: média**

`testConnection()` executa apenas `SELECT id FROM secpulse_scans LIMIT 1` e consulta a sessão. Isso não testa insert/update/delete, policies das outras tabelas, constraints nem o fluxo completo.

Além disso, a configuração é gravada em localStorage antes de a conexão ser validada.

**Ação necessária:** separar salvar configuração de validar; exibir testes independentes e não destrutivos para cada recurso necessário. A validação real de escrita deve usar fixture controlada e limpeza autorizada, ou endpoint de diagnóstico dedicado.

### A-06 — Fluxos de autenticação inconsistentes
**Severidade: média**

`login.html` inicia OAuth com Google; `supabase-integration.js` também implementa login por OTP/e-mail. A documentação descreve magic link por e-mail, mas a tela principal de entrada comunica Google.

**Risco:** divergência de expectativa, configuração incompleta de provedores e URLs de redirecionamento, além de testes incompletos de recuperação/encerramento de sessão.

**Ação necessária:** decidir se o produto oferece Google, e-mail OTP ou ambos; padronizar UX, provedores habilitados, URLs permitidas e testes de sessão, expiração, logout e refresh.

### A-07 — Dados potencialmente pessoais e operacionais no backup JSON
**Severidade: alta**

O objeto de backup enviado para `secpulse_reports.content` inclui tarefas, notas, evidências, snapshots, aceites e logs do workspace. A confirmação atual informa que pode conter dados pessoais, mas não há prova de minimização, retenção, eliminação remota ou política de acesso ao conteúdo.

**Ação necessária:** inventariar campos, classificar dados, minimizar conteúdo, definir retenção/expurgo, exportação e exclusão, e aplicar RLS estrita aos relatórios. Não armazenar segredos, tokens, credenciais ou dados pessoais desnecessários em notas/evidências.

### A-08 — Trilha de auditoria escrita pelo próprio cliente
**Severidade: alta**

O frontend insere o evento `workspace_sync` em `secpulse_audit_logs`. Sem validação server-side e política append-only, esse registro não constitui trilha inviolável nem prova independente da operação.

**Ação necessária:** gerar eventos críticos no backend, restringir UPDATE/DELETE, registrar ator, ação, recurso, horário do servidor e resultado; definir mecanismo de retenção e monitoramento.

### A-09 — Falta de documentação de schema/migrations no repositório
**Severidade: alta**

A documentação descreve tabelas e passos de configuração, mas não fornece migrations SQL versionadas nem inventário verificável do schema implantado. O nome de uma tabela no cliente não comprova que a estrutura remota corresponda ao contrato esperado.

**Ação necessária:** exportar schema e migrations do projeto correto; versionar migrations, constraints, índices, grants e policies. Validar drift entre repositório e produção.

## 4. O que está implementado no cliente (não equivale a segurança de backend)

- Supabase JS carregado em versão fixa `2.119.2`.
- Chave `sb_publishable_...` no frontend. Chaves publishable são públicas por desenho; não são segredo. Não foi identificada chave `service_role` no arquivo inspecionado.
- Sessão persistente e refresh token via SDK.
- Login OAuth Google na tela de entrada e OTP/e-mail no módulo de integração.
- `auth.getUser()` antes da sincronização.
- `user_id` anexado aos inserts e filtro por `user_id` na atualização do scan.
- Confirmação explícita antes de transmitir os dados locais.

Esses controles são úteis, mas a autorização final precisa ser imposta pelo banco/servidor. O cliente não é uma fronteira de segurança.

## 5. Plano de correção recomendado

1. **Desbloqueio:** obter acesso ao projeto `xinhgatxufnrxdtpeziy` e confirmar que é o backend de produção.
2. **Inventário somente leitura:** tabelas, colunas, constraints, índices, migrations, grants, policies, views, funções, triggers, buckets, Auth providers, redirect URLs, secrets names (nunca valores) e Edge Functions.
3. **Threat model:** definir tenant/workspace, proprietário, compartilhamento, papéis e operações permitidas.
4. **RLS/grants:** fechar acesso por padrão e implementar políticas específicas por tabela e operação.
5. **Sync transacional:** Edge Function/RPC validada, idempotência, transação, validação de payload e trilha server-side.
6. **Privacidade:** minimização, retenção, exclusão, exportação e controle de acesso a backups.
7. **Autenticação:** padronizar Google/e-mail e testar sessão, refresh, logout, redirecionamento e usuários desativados.
8. **QA de segurança:** duas contas de teste; tentativas cruzadas de leitura/alteração/exclusão; usuário anônimo; payload adulterado; replay; repetição e falha intermediária; logs e observabilidade.
9. **Release:** migrations versionadas, relatório de advisors sem achados críticos, testes positivos e negativos aprovados e evidência de deploy.

## 6. Critérios de aceite para homologação

- Nenhuma tabela exposta sem RLS e grants mínimos justificados.
- Conta A não lê, altera ou exclui dados de B, nem manipulando IDs no cliente.
- UPDATE não permite trocar proprietário/tenant.
- Sync repetida não duplica dados.
- Falha em qualquer etapa não deixa estado inconsistente.
- Logs críticos são produzidos e protegidos no servidor.
- Backup JSON tem acesso, retenção e exclusão documentados e testados.
- Login e logout são consistentes em desktop e Android.
- Advisors de segurança e saúde revisados; warnings explicados ou corrigidos.
- Nenhum segredo privilegiado está em HTML, JavaScript público ou histórico Git.

## 7. Decisão

**Status atual: NÃO HOMOLOGADO para backend multiusuário/comercial.**

A inspeção estática encontrou riscos reais de confiabilidade e governança na sincronização e lacunas de evidência sobre RLS e schema. A auditoria dinâmica do Supabase não foi possível porque o projeto configurado não está acessível na conexão administrativa atual. Nenhuma mudança foi aplicada ao banco.

Documentação oficial consultada:
- https://supabase.com/docs/guides/database/secure-data
- https://supabase.com/docs/guides/api/securing-your-api
- https://supabase.com/docs/guides/functions/auth
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/changelog?types=breaking-change
