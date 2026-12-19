# SecPulse Studio 4.5.4 — Documentação Oficial do Software

**Produto:** SecPulse Studio  
**Versão documentada:** 4.5.4  
**Organização:** Lima Virtual  
**Data da documentação:** 19/12/2026  
**Repositório:** https://github.com/Lima-Virtual-Pro/sec-pulse  
**Aplicação publicada:** https://lima-virtual-pro.github.io/sec-pulse/  
**Idioma:** Português (Brasil)

> Esta documentação descreve a implementação identificada no código e nos registros técnicos consultados. Recursos, integrações e controles são descritos dentro do respectivo escopo. Não constitui certificação independente, pentest ou garantia de ausência de vulnerabilidades.

## 1. Visão geral

O SecPulse Studio é uma aplicação web local-first para apoio à análise estática de HTML, inventário, priorização heurística de riscos, gestão de correções e documentação de evidências. A aplicação principal é entregue como HTML, CSS e JavaScript no navegador. A integração Supabase é opcional e a sincronização de workspaces é manual, iniciada pelo usuário.

O produto auxilia equipes a organizar observações técnicas, evidências, tarefas e planos de correção. Seus resultados exigem interpretação e validação contextual por profissional autorizado.

### 1.1 Objetivos
- Organizar inspeções técnicas e achados.
- Apoiar inventário e acompanhamento de correções.
- Manter evidências e histórico de trabalho.
- Produzir documentação e relatórios operacionais.
- Apoiar exercícios didáticos em ambiente sintético separado.

### 1.2 Uso autorizado
Utilize o scanner e os recursos de auditoria somente em ativos próprios ou para os quais exista autorização formal. A ferramenta não concede autorização para testar sistemas de terceiros.

## 2. Componentes e estrutura

| Componente | Responsabilidade |
|---|---|
| `index.html` | Aplicação principal SecPulse Studio |
| `login.html` | Interface de autenticação Google |
| `supabase-integration.js` | Sessão, conexão e sincronização manual Supabase |
| `lab.html` | Laboratório didático isolado |
| `pagina-exposicao.html` | Cenário fictício Clínica Horizonte |
| `scripts/qa.mjs` | Verificações estáticas/regressivas |
| `.github/workflows/qa.yml` | Automação de QA no GitHub Actions |
| `supabase/migrations/` | Migrações SQL versionadas disponíveis |

A aplicação principal utiliza navegação interna por módulos, com fragmento de URL e despachante central. A versão identificada no código é 4.5.4 e o esquema local é 4.

## 3. Módulos funcionais

### 3.1 Visão geral
Painel de entrada com resumo, atividades recentes e fluxo recomendado para iniciar e acompanhar o trabalho.

### 3.2 Scanner SecPulse
Reúne ferramentas de inspeção e apoio à auditoria:
- Scanner de segredos baseado em padrões/expressões regulares.
- Consulta de domínio e leitura de cabeçalhos acessíveis ao navegador.
- Auditoria estática de arquivos HTML.
- Inventário de bibliotecas e referências externas.
- Checklist manual de alinhamento orientativo a controles OWASP ASVS.
- Histórico e comparação de inspeções.

**Limites:** o scanner HTML é estático; não executa o código auditado nem prova explorabilidade. Consultas do navegador não substituem ferramentas externas autorizadas para validar TLS, certificado, cabeçalhos efetivos, configuração de servidor ou políticas de borda.

### 3.3 Correction Lab
Prepara uma cópia revisada do HTML, sem substituir o original. O patch documentado trata links reconhecidos com `target="_blank"`, acrescentando `noopener` e `noreferrer` ao atributo `rel`, preservando tokens existentes. A validação posterior é estática e limitada ao padrão implementado.

Não automatiza correções de CSP, autenticação, autorização, RLS, segredos, bibliotecas, scripts, iframes, cabeçalhos, endpoints ou infraestrutura.

### 3.4 Inventário Digital
Área para organizar ativos e referências do ambiente de trabalho. A qualidade do inventário depende dos dados inseridos e da revisão do responsável.

### 3.5 Remediation Hub
Organiza tarefas e ações corretivas, incluindo prioridade, responsável, prazo e estado de acompanhamento conforme os campos disponíveis na aplicação.

### 3.6 Compliance Docs
Apoia a organização de controles, checklists e documentos de conformidade. O checklist é orientativo; não equivale a certificação ou avaliação formal de conformidade.

### 3.7 Evidence Vault
Centraliza registros e evidências associados ao workspace. Evite armazenar segredos, credenciais, tokens ou dados pessoais desnecessários.

### 3.8 Monitor de mudanças
Área de acompanhamento de alterações e comparações registradas no contexto de trabalho. Não deve ser interpretada como monitoramento contínuo de infraestrutura externa, salvo quando uma integração específica estiver efetivamente configurada e validada.

### 3.9 Incident Playbooks
Organiza procedimentos e roteiros de resposta a incidentes, como apoio operacional. O playbook não substitui plano institucional de resposta, equipe de segurança ou acionamento de autoridades competentes.

### 3.10 Aceite eletrônico
Registra aceites e informações relacionadas ao fluxo de aceite na aplicação. O registro local não deve ser tratado isoladamente como assinatura digital qualificada ou prova criptográfica de autoria.

### 3.11 Workspaces e papéis
A aplicação mantém workspaces e perfis locais. Os rótulos de papel disponíveis na interface — por exemplo, admin, analista, leitor e auditor — são atributos client-side. Eles organizam a experiência local, mas não constituem RBAC server-side.

**Regra arquitetural permanente:** contas independentes, workspaces privados por conta e ausência de compartilhamento de dados entre usuários. A homologação funcional com duas contas independentes foi informada e aprovada pelo responsável do projeto. As políticas RLS reforçam a propriedade dos registros remotos por usuário.

### 3.12 Configurações, backup e restauração
A aplicação oferece configurações, modo de demonstração, política de retenção e operações de backup/restauração. Revise o conteúdo antes de exportar ou restaurar. Proteja arquivos de backup como dados potencialmente sensíveis. O modo demonstração utiliza dados simulados e não deve ser confundido com ambiente produtivo.

## 4. Arquitetura técnica

### 4.1 Camada cliente
- HTML5, CSS e JavaScript executados no navegador.
- Interface responsiva para desktop e dispositivos móveis.
- Estado e workspaces mantidos localmente.
- Armazenamento local com chave base `secpulse.studio.v4`.
- Separação por usuário autenticado usando chave derivada `secpulse.studio.v4.user.<userId>`.
- Chave separada para modo demonstração.

A troca de identidade dispara o evento `secpulse:auth-user-change`; o estado ativo é salvo e carregado sob a chave correspondente à conta.

### 4.2 Camada de autenticação e dados
A integração opcional utiliza Supabase JS 2.119.2, Supabase Auth e Data API. A sessão usa PKCE, persistência e renovação automática de token. A autenticação Google é oferecida pela tela `login.html`.

**Projeto configurado:** `xacuawtdrdqjoyxmkykg`  
**URL:** `https://xacuawtdrdqjoyxmkykg.supabase.co`

A chave publishable/anon é pública por desenho e pode ser utilizada no frontend. Nunca inserir `service_role`, chave secret, Client Secret OAuth ou outra credencial privilegiada no código cliente, no repositório ou em arquivos distribuídos.

### 4.3 Sincronização
A sincronização é manual, não automática. Antes do envio, a aplicação solicita confirmação explícita e informa que o conteúdo pode incluir nomes, e-mails e registros de aceite.

O fluxo cria:
1. Registro em `secpulse_scans`.
2. Achados derivados das tarefas em `secpulse_findings`.
3. Backup JSON em `secpulse_reports`.
4. Evento em `secpulse_audit_logs`.
5. Atualização do estado do scan.

A sincronização não é bidirecional. A documentação da integração informa que cada clique pode criar nova cópia e que alterações locais posteriores não atualizam nem removem automaticamente registros remotos. O fingerprint é usado para ignorar conteúdo idêntico já concluído.

## 5. Modelo de dados remoto

As tabelas SecPulse verificadas são:

| Tabela | Finalidade documentada |
|---|---|
| `secpulse_scans` | Registro de execução/sincronização e metadados |
| `secpulse_findings` | Achados derivados de tarefas |
| `secpulse_reports` | Relatórios e backups JSON |
| `secpulse_audit_logs` | Eventos de auditoria relacionados à sincronização |

As quatro tabelas possuem RLS habilitado e políticas de propriedade vinculadas a `auth.uid() = user_id`. O papel `anon` não possui privilégios de tabela nas quatro relações avaliadas. Os privilégios autenticados verificados são:
- `secpulse_scans`: SELECT, INSERT, UPDATE.
- `secpulse_findings`: SELECT, INSERT.
- `secpulse_reports`: SELECT, INSERT.
- `secpulse_audit_logs`: SELECT, INSERT.

A migration de privilégios mínimos está versionada em `supabase/migrations/20261219055405_secpulse_minimize_table_privileges.sql`.

## 6. Instalação e publicação

### 6.1 Execução publicada
Acesse: https://lima-virtual-pro.github.io/sec-pulse/

Recomenda-se HTTPS e navegador atualizado. O SDK Supabase é carregado sob demanda de CDN quando a integração é utilizada.

### 6.2 Execução local
1. Obtenha o repositório completo.
2. Sirva os arquivos por um servidor HTTP local ou HTTPS; evite abrir páginas diretamente por `file://` para fluxos de autenticação.
3. Abra `index.html`.
4. Para testar o laboratório, abra `lab.html`.
5. Utilize somente o cenário fictício incluído.

### 6.3 Publicação
A publicação é realizada pelo GitHub Pages do repositório. O workflow `SecPulse QA` valida sintaxe e verificações automatizadas. Confirme o resultado do workflow e o deployment associado ao commit antes de declarar uma publicação concluída.

## 7. Configuração Supabase

1. Confirme que o projeto correto é `xacuawtdrdqjoyxmkykg`.
2. No Dashboard Supabase, confirme o provedor Google em Authentication → Providers.
3. Confirme as URLs de retorno permitidas em Authentication → URL Configuration.
4. Utilize apenas a chave pública publishable/anon no navegador.
5. No Studio, abra Configurações e informe URL e chave pública, se necessário.
6. Salve e teste a conexão.
7. Entre com Google.
8. Revise os dados locais e marque a confirmação antes de sincronizar.

Redirects documentados:
- `https://lima-virtual-pro.github.io/sec-pulse/`
- `https://lima-virtual-pro.github.io/sec-pulse/index.html`

Não altere configurações globais de autenticação sem avaliar o impacto em outras aplicações que compartilham o projeto Supabase. MFA permanece desativado conforme decisão do responsável pelo projeto.

## 8. Segurança e privacidade

### 8.1 Princípios
- Isolamento de dados por conta.
- Workspaces privados.
- RLS e privilégios mínimos no backend.
- Chaves privilegiadas mantidas fora do frontend.
- Sincronização remota somente mediante ação e confirmação do usuário.
- Minimização de dados e revisão antes de exportar ou sincronizar.

### 8.2 Limites de segurança
- Papéis locais não são autorização de servidor.
- SHA-256 é mecanismo de integridade/hash, não assinatura digital nem prova de autoria.
- A trilha de auditoria inserida pelo cliente não é, por si só, trilha inviolável.
- A sincronização envolve chamadas REST separadas; não se deve presumir atomicidade transacional completa.
- O scanner estático não substitui DAST, pentest, revisão de infraestrutura ou avaliação independente.
- O modo demonstração não deve ser utilizado como fonte de evidência real.

### 8.3 Dados pessoais
A sincronização pode incluir tarefas, evidências, snapshots, aceites e logs. Antes de enviar:
- remova dados que não sejam necessários;
- não inclua credenciais ou segredos;
- verifique a base legal e a finalidade;
- controle acesso aos backups;
- estabeleça retenção e descarte conforme política da organização.

## 9. Operação recomendada

### Fluxo de auditoria
1. Confirmar titularidade ou autorização formal do ativo.
2. Definir escopo e objetivo.
3. Executar inspeção aplicável.
4. Revisar achados e evidências.
5. Distinguir observação, hipótese e confirmação.
6. Priorizar correções com contexto.
7. Preparar cópia corrigida quando aplicável.
8. Reexecutar a inspeção e validar manualmente.
9. Registrar responsável, data, evidência e decisão.
10. Exportar relatório e proteger o arquivo.

### Fluxo de sincronização
1. Autenticar a conta correta.
2. Confirmar que o workspace pertence à conta ativa.
3. Revisar os dados que serão enviados.
4. Marcar a confirmação de envio.
5. Confirmar a caixa de diálogo.
6. Aguardar o resultado.
7. Verificar os registros remotos associados à conta.

## 10. Laboratório didático

O módulo **SecPulse Laboratório V1.3** é separado do Studio e utiliza cenário fictício Clínica Horizonte. O exercício contempla definição de escopo, checklist de sete etapas, registro de achados, exportação JSON e reteste simulado.

Os dados do laboratório ficam no navegador por meio de localStorage; não há sincronização com servidor nessa versão. O cenário é sintético e não representa instituição ou pessoa real. O laboratório não executa exploração nem envia tráfego para alvos externos.

## 11. QA, auditoria e evidências

O repositório contém:
- `scripts/qa.mjs`: verificações estáticas/regressivas da versão 4.5.4.
- `.github/workflows/qa.yml`: execução automatizada no GitHub Actions.
- `AUDIT_QUALITY_4.5.4.md`: regras de qualidade e tratamento de evidências.
- `AUDIT_AUTOMATICA_COMPLEMENTAR_2026-12-19.md`: registro de verificações e hardening.
- Migração SQL de privilégios mínimos.

O conjunto consultado registra 21 verificações automatizadas aprovadas e execução de workflow de QA com sucesso. A homologação funcional de duas contas independentes foi confirmada pelo responsável. A evidência de cada nova release deve ser verificada no respectivo commit e workflow.

## 12. Limitações conhecidas e decisões de arquitetura

- Scanner HTML é estático e parcial.
- Verificação de cabeçalhos pelo navegador depende da exposição CORS; “não verificável” não significa “ausente”.
- Checklist OWASP é orientativo e não certifica conformidade.
- Correction Lab cobre somente o padrão de links documentado.
- Workspaces e papéis são mantidos no cliente; não há RBAC multiusuário por workspace no servidor.
- Sincronização remota é manual e não bidirecional.
- A sincronização grava múltiplos recursos em chamadas separadas e pode exigir reconciliação em caso de falha parcial.
- Não assumir monitoramento externo contínuo sem integração comprovada.
- Não assumir backup remoto como substituto de backup independente e testado.

## 13. Manutenção e atualização

Para cada versão:
1. Criar baseline e registrar commit.
2. Atualizar documentação de versão e alterações.
3. Executar QA automatizado.
4. Revisar mudanças de autenticação, armazenamento e políticas RLS.
5. Testar regressão dos módulos afetados.
6. Verificar compatibilidade mobile.
7. Confirmar deployment do commit exato.
8. Atualizar changelog e evidências.

Não alterar migrations já aplicadas; novas alterações de banco devem ser novas migrations versionadas. Nunca registrar valores de chaves secretas nos documentos.

## 14. Histórico da documentação

| Versão | Registro |
|---|---|
| 4.5.2 | Guia de integração Supabase, Correction Lab e release/QA |
| 4.5.3 | Isolamento local por usuário e evento de troca de identidade |
| 4.5.4 | Melhorias de rastreabilidade e qualidade da auditoria; hardening de privilégios SQL |

## 15. Referências internas
- `README.md`
- `SUPABASE_SETUP.md`
- `CORRECTION_LAB_4.5.2.md`
- `RELEASE_4.5.2_QA.md`
- `AUDIT_QUALITY_4.5.4.md`
- `AUDIT_AUTOMATICA_COMPLEMENTAR_2026-12-19.md`
- `BACKEND_AUDIT_4.5.1.md`

---
**LIMA VIRTUAL — Tecnologia, Segurança e Inteligência Digital**  
Documentação oficial do software SecPulse Studio 4.5.4.
