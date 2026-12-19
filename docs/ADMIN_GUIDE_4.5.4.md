# SecPulse Studio 4.5.4 — Manual do Administrador

**Lima Virtual | 19/12/2026**

## 1. Escopo administrativo
Este guia cobre configuração operacional, governança dos workspaces, autenticação e sincronização. A aplicação possui papéis locais de interface; não possui RBAC multiusuário por workspace no backend.

## 2. Princípio de isolamento
Requisito permanente:
- contas independentes;
- workspaces privados por conta;
- nenhum compartilhamento de dados entre usuários;
- dados remotos sempre vinculados ao `user_id` autenticado.

Não criar mecanismos de compartilhamento de workspace sem projeto de arquitetura, migrações, políticas RLS e homologação de segurança específicas.

## 3. Papéis locais
Os perfis admin, analista, leitor e auditor são atributos armazenados no cliente. Eles podem habilitar/desabilitar ações na interface, mas não constituem controle de acesso server-side. Não comunicar esses perfis como RBAC corporativo ou segregação de funções imposta pelo banco.

## 4. Autenticação Google / Supabase
Projeto configurado:
- Project ref: `xacuawtdrdqjoyxmkykg`
- URL: `https://xacuawtdrdqjoyxmkykg.supabase.co`
- SDK: Supabase JS 2.119.2
- Fluxo: PKCE, sessão persistente e renovação automática.
- Chave de frontend: publishable/anon.

Checklist:
1. Confirmar o projeto correto no Dashboard.
2. Verificar o provedor Google e credenciais OAuth.
3. Verificar Redirect URLs.
4. Conferir se o domínio publicado e o caminho de retorno estão autorizados.
5. Validar login, retorno, atualização de sessão e logout em navegador real.
6. Validar separação entre duas contas.
7. Não registrar tokens ou credenciais nos relatórios.

Redirects documentados:
- `https://lima-virtual-pro.github.io/sec-pulse/`
- `https://lima-virtual-pro.github.io/sec-pulse/index.html`

MFA permanece desativado por decisão do responsável do projeto. Alterações globais de Auth exigem avaliação do impacto nas demais aplicações que utilizam o mesmo projeto Supabase.

## 5. Modelo de dados e privilégios
Tabelas:
- `secpulse_scans`
- `secpulse_findings`
- `secpulse_reports`
- `secpulse_audit_logs`

Controles registrados:
- RLS habilitado nas quatro tabelas.
- Políticas vinculadas a `auth.uid() = user_id`.
- Sem privilégios de tabela para `anon`.
- authenticated: scans SELECT/INSERT/UPDATE; demais tabelas SELECT/INSERT.
- service_role mantida para operações administrativas de backend.

Migration de referência:
`supabase/migrations/20261219055405_secpulse_minimize_table_privileges.sql`

Após qualquer mudança de schema:
1. Criar migration nova e versionada.
2. Revisar RLS e grants para cada operação.
3. Testar usuário A tentando ler/escrever registros de B.
4. Testar usuário anônimo.
5. Testar UPDATE com tentativa de alterar user_id.
6. Confirmar ausência de regressão nos demais sistemas compartilhando o projeto.

## 6. Sincronização e privacidade
A sincronização é iniciada pelo usuário e envia dados de workspace para Supabase. Pode incluir tarefas, evidências, snapshots, aceites e logs. O fluxo usa chamadas REST separadas; não assumir atomicidade completa. Não é sincronização bidirecional.

Responsabilidades administrativas:
- definir finalidade e base legal;
- minimizar campos;
- definir retenção e descarte;
- restringir acesso aos relatórios;
- planejar exportação e exclusão;
- orientar usuários a não registrar credenciais ou segredos.

## 7. Backup e continuidade
- Manter backups independentes do navegador.
- Definir local de armazenamento com controle de acesso.
- Testar restauração em ambiente controlado.
- Registrar data, versão e responsável.
- Não tratar o backup local como cópia remota nem a sincronização como backup transacional.

## 8. Webhook
O endereço configurado deve usar HTTPS. Antes de ativar:
- confirmar controle/autorização do endpoint;
- identificar quais campos de tarefa são enviados;
- revisar privacidade e retenção no destino;
- usar endpoint dedicado e protegido;
- testar com dados sintéticos;
- desativar quando não houver necessidade.

## 9. Monitoramento e resposta
Em incidente:
1. preservar registros e evidências;
2. identificar contas e dados afetados;
3. suspender fluxos comprometidos pelos controles administrativos apropriados;
4. revogar/rotacionar credenciais comprometidas fora do frontend;
5. revisar sessões, logs e acessos;
6. avaliar necessidade de comunicação interna/externa;
7. registrar causa, impacto, contenção e recuperação.

## 10. Release e governança
Antes de aprovar uma versão:
- revisar alterações no diff;
- executar workflow SecPulse QA;
- verificar integridade e sintaxe;
- validar módulos afetados em navegador real;
- testar desktop e mobile;
- validar login/logout e isolamento de contas;
- verificar deployment do commit exato;
- atualizar documentação, changelog e relatório de homologação.

## 11. Limitações que devem ser comunicadas
- Scanner HTML estático e parcial.
- Índice de triagem é heurístico.
- Cabeçalho não exposto ao JavaScript é não verificável.
- Papéis locais não são RBAC de servidor.
- SHA-256 não é assinatura digital.
- Logs criados no cliente não são trilha inviolável.
- Correction Lab tem escopo de remediação limitado.
- Não declarar certificação, pentest ou segurança integral sem avaliação independente.
