# SecPulse Studio 4.5.4 — Segurança, Privacidade e Operação

**Documento complementar | 19/12/2026**

## 1. Regra de isolamento
O requisito permanente do SecPulse é: contas independentes, workspaces privados por conta e nenhum compartilhamento de dados entre usuários. O usuário responsável informou ter realizado e aprovado o teste funcional com duas contas independentes.

## 2. Controles verificados
- RLS habilitado nas tabelas `secpulse_scans`, `secpulse_findings`, `secpulse_reports` e `secpulse_audit_logs`.
- Políticas de propriedade vinculadas a `auth.uid() = user_id`.
- Sem privilégios de tabela para `anon` nas quatro relações verificadas.
- Privilégios mínimos para `authenticated`: scans SELECT/INSERT/UPDATE; findings, reports e audit_logs SELECT/INSERT.
- MFA permanece desativado por decisão do responsável.
- A chave publicável é permitida no cliente; chaves secret/service_role e Client Secret OAuth não são.

## 3. Fronteiras de confiança
A interface, localStorage e rótulos de papéis são controlados pelo cliente. Eles não substituem autorização no banco/servidor. Os papéis locais admin, analista, leitor e auditor não representam RBAC server-side.

## 4. Sincronização e dados
A sincronização é manual e exige confirmação. Pode transmitir tarefas, evidências, snapshots, aceites e logs, inclusive dados pessoais inseridos pelo usuário. O fluxo remoto utiliza chamadas REST separadas e não deve ser considerado transação atômica. A sincronização não é bidirecional.

## 5. Recomendações operacionais
1. Utilizar somente ativos próprios ou formalmente autorizados.
2. Revisar e minimizar os dados antes de sincronizar ou exportar.
3. Não inserir senhas, tokens, chaves ou segredos em tarefas/evidências.
4. Proteger backups e definir retenção e descarte.
5. Confirmar conta ativa antes de sincronizar.
6. Revisar políticas RLS e grants a cada alteração de schema.
7. Executar QA e regressão antes de cada publicação.
8. Manter testes de segurança independentes em ciclos regulares.

## 6. Limitações técnicas
- Scanner HTML estático e parcial; não executa o código analisado.
- Cabeçalhos inacessíveis ao navegador são “não verificáveis”, não “ausentes”.
- Correction Lab altera apenas links target=_blank reconhecidos, adicionando noopener/noreferrer.
- Checklist OWASP é orientativo, não certificação.
- SHA-256 verifica integridade, não assinatura/autoria.
- Eventos de auditoria gravados pelo cliente não são trilha inviolável.
- Não declarar RBAC por workspace, DAST, pentest ou certificação externa com base nos controles aqui descritos.

## 7. Resposta operacional a incidentes
Em suspeita de comprometimento: preservar evidências, identificar conta e ativos afetados, restringir acessos pelos controles administrativos apropriados, rotacionar credenciais comprometidas fora do frontend, revisar sessões e registros, avaliar impacto e documentar ações. Não apagar evidências antes de preservar os registros necessários.

## 8. Registro de QA
O repositório registra 21 verificações automatizadas aprovadas no conjunto consultado. O teste funcional com duas contas foi realizado e aprovado pelo responsável do projeto. Para cada nova versão, confirmar o workflow e o deployment do commit exato.
