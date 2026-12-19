# Auditoria automatizada complementar — SecPulse Studio
**Data:** 19/12/2026  
**Versão da aplicação:** 4.5.4  
**Projeto Supabase:** xacuawtdrdqjoyxmkykg

## 1. Evidências verificadas

- GitHub Actions: workflow `SecPulse QA` executado com sucesso no commit `824ba7b14cc3109534760a4ffcf010eda1ed3884`.
- Etapas concluídas: validação de sintaxe JavaScript e 21 verificações estáticas/regressivas.
- GitHub Pages: build e deployment concluídos com sucesso no mesmo commit.
- Banco Supabase: quatro tabelas SecPulse examinadas; RLS habilitado em `secpulse_scans`, `secpulse_findings`, `secpulse_reports` e `secpulse_audit_logs`.
- Políticas existentes restringem operações por `auth.uid() = user_id`; `audit_logs` tem políticas separadas de SELECT e INSERT, e as outras três têm política de proprietário.
- Nenhuma alteração de dados de usuário foi executada.

## 2. Hardening aplicado no banco

Foi encontrada concessão excessiva de privilégios SQL para `anon` e para `authenticated` nas quatro tabelas. RLS já bloqueava acesso anônimo por ausência de políticas aplicáveis, mas privilégio mínimo é uma camada adicional importante.

Migration aplicada e verificada:
- Revogados todos os privilégios de `anon` nas quatro tabelas.
- Revogados privilégios amplos de `authenticated`.
- `authenticated`: `secpulse_scans` = SELECT/INSERT/UPDATE; `secpulse_findings`, `secpulse_reports` e `secpulse_audit_logs` = SELECT/INSERT.
- `service_role` preservada, sem alteração.
- Verificação posterior confirmou ausência de grants para `anon` e os privilégios mínimos esperados para `authenticated`.

Migration registrada no banco como `20261219055405_secpulse_minimize_table_privileges` e versionada em `supabase/migrations/20261219055405_secpulse_minimize_table_privileges.sql`.

## 3. Riscos e limitações ainda existentes

### Alta prioridade — autorização por papel
Os papéis `admin`, `analista`, `leitor` e `auditor` são atributos locais do workspace e controlam a interface no navegador. Não constituem RBAC server-side. As políticas atuais isolam registros por usuário, mas não implementam associação e permissões por workspace entre vários membros. Não declarar controle multiusuário/RBAC concluído.

### Configuração global de autenticação
Os advisors do projeto Supabase apontam:
- Proteção contra senhas vazadas desabilitada.
- Opções de MFA insuficientes.

Essas opções pertencem ao projeto Supabase compartilhado por mais de uma aplicação. Não foram alteradas para evitar impacto em outros sistemas. Devem ser avaliadas e aprovadas considerando todos os aplicativos que usam o projeto.

### Sincronização de dados
A sincronização envia para a conta autenticada dados do workspace, incluindo possíveis nomes, e-mails e registros de aceite. A confirmação explícita está presente. Recomenda-se política de minimização, retenção, exportação e exclusão documentada.

### Testes que não podem ser certificados por esta auditoria remota
- Isolamento real entre duas contas Google em um mesmo navegador.
- Fluxos de login/logout e sincronização em navegador real.
- Teste negativo de chamadas REST com JWT ausente/usuário diferente.
- Análise dinâmica/DAST, TLS, cabeçalhos reais da CDN e comportamento em dispositivos móveis.
- Revisão jurídica de LGPD e política de retenção.

## 4. Parecer

**Resultado: aprovado para QA estático e hardening de privilégios SQL; homologação de segurança e funcionalidade permanece parcial.**

O hardening SQL foi aplicado e confirmado por consulta de grants. O workflow e a publicação foram aprovados. O RBAC por workspace, testes reais multi-conta, MFA e proteção contra senhas vazadas permanecem pendências explícitas. Não há base para declarar certificação de segurança ou aprovação integral de produção.
