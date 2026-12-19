# SecPulse Studio — Auditoria de prontidão 4.5.5 (candidata)

**Data:** 19/12/2026  
**Baseline auditada:** 4.5.4  
**Branch da correção:** `readiness/4.5.5-hardening`  
**Domínio oficial:** https://secpulse.limavirtual.com.br/  
**Projeto Supabase:** `xacuawtdrdqjoyxmkykg`

## 1. Parecer executivo

**Resultado: PRONTIDÃO CONDICIONAL — adequada para piloto controlado após aprovação do PR e QA da branch; ainda não homologada integralmente para comercialização ampla ou alegação de segurança certificada.**

O responsável confirmou que o login Google passou a funcionar após o ajuste de URL no Supabase. A auditoria do repositório confirmou fluxo OAuth PKCE e destino explícito no domínio oficial. A revisão identificou dois pontos de renderização HTML que precisavam de escape de saída; a branch candidata aplica as correções e acrescenta verificações regressivas estáticas.

Esta branch ainda não está publicada em produção. Não confundir aprovação do código candidato com implantação ou homologação do site público.

## 2. Escopo e evidências

- Repositório: `Lima-Virtual-Pro/sec-pulse`, branch padrão `main`.
- Aplicação identificada: SecPulse Studio 4.5.4.
- Workflow `SecPulse QA` ativo; valida sintaxe dos scripts e executa `scripts/qa.mjs`.
- O registro de auditoria de 19/12 informa 21 verificações estáticas aprovadas, workflow/deployment aprovados para o commit então consultado e hardening de grants aplicado às quatro tabelas SecPulse.
- RLS registrado como habilitado em `secpulse_scans`, `secpulse_findings`, `secpulse_reports` e `secpulse_audit_logs`, com políticas vinculadas a `auth.uid() = user_id`.
- O registro de auditoria informa teste funcional com duas contas aprovado pelo responsável; não equivale a um teste negativo independente de API/REST nesta rodada.
- Login Google: o código usa PKCE, persistência de sessão, `detectSessionInUrl` e redirect explícito para o domínio oficial. A conclusão do fluxo foi confirmada pelo responsável.

## 3. Correções preparadas nesta branch

1. **Scanner de segredos:** o trecho mascarado do valor detectado passa por escape HTML antes de ser inserido no DOM.
2. **Scanner de domínio:** valores de cabeçalhos HTTP passam por escape HTML antes de serem apresentados.
3. **QA regressivo:** duas asserções foram adicionadas para impedir regressão dessas proteções.
4. **Documentação:** manual do usuário, manual administrativo e documentação do software passam a indicar `https://secpulse.limavirtual.com.br/` em vez do endereço legado do GitHub Pages.

Essas alterações estão em branch separada e aguardam execução do workflow, revisão e merge.

## 4. Resultado por dimensão

| Dimensão | Resultado | Evidência / limite |
|---|---|---|
| Autenticação Google | Aprovada pelo responsável | Login funcionou após ajuste de URL; refresh e nova sessão ainda precisam de registro de teste independente. |
| Configuração OAuth no código | Aprovada em inspeção estática | PKCE e redirect explícito para o domínio oficial. |
| RLS e grants | Aprovados no escopo auditado | Registro de auditoria informa RLS e privilégios mínimos nas quatro tabelas; repetir testes negativos após alterações de schema. |
| Isolamento entre contas | Aprovado por teste informado | Falta evidência independente de tentativas REST adulteradas/sem JWT. |
| Scanner / saída HTML | Correção preparada | A branch escapa os valores dinâmicos e adiciona asserções estáticas; falta teste dinâmico com entradas sintéticas no navegador. |
| Navegação e responsividade | Parcial | CSS e QA estático existem; não há nesta rodada evidência de teste em dispositivos físicos e larguras 320/360/390 px. |
| Backup e restauração | Parcial | Há fluxo documentado; validação de schema, limites e restauração malformada requer teste adicional. |
| Sincronização Supabase | Parcial | Manual e confirmada; chamadas REST separadas, sem garantia de transação atômica/rollback completo. |
| RBAC multiusuário | Não implementado | Papéis são locais no navegador, não autorização por papel no servidor. |
| Privacidade e retenção | Parcial | Sincronização pode transmitir dados pessoais; retenção, descarte e exclusão precisam de política operacional documentada e aplicada. |
| MFA / proteção de senha vazada | Pendente / decisão operacional | MFA consta como desativado; proteção contra senhas vazadas consta desabilitada em advisor anterior. Revisar impacto no projeto Supabase compartilhado antes de alterar. |
| DAST / pentest / certificação | Não executados | Não há base para declarar certificação ou segurança integral. |
| Publicação da candidata | Pendente | A branch não foi mesclada nem publicada; conferir deployment do commit exato após merge. |

## 5. Pendências antes de declarar prontidão integral

### Bloqueadoras para a release 4.5.5
- Workflow da branch aprovado após as alterações.
- Revisão do diff e merge do PR.
- Confirmar deployment GitHub Pages do commit mesclado.
- Abrir o domínio oficial em navegador real e confirmar versão, console, rede e carregamento dos módulos.
- Testar no navegador os dois casos de saída HTML com strings sintéticas inofensivas, sem executar payloads ativos.
- Confirmar login, retorno, refresh e logout em sessão nova.

### Alta prioridade antes de uso comercial ampliado
- Testes negativos de isolamento com duas contas: leitura, inserção, alteração, exclusão e tentativa de trocar `user_id`.
- Melhorar a sincronização para idempotência e consistência transacional; documentar recuperação de falhas parciais.
- Validar restauração com JSON inválido, incompleto e acima dos limites.
- Definir retenção, exclusão e minimização dos dados enviados ao Supabase.
- Decidir se o produto será estritamente por conta privada ou se precisará de colaboração/RBAC server-side. Não anunciar RBAC corporativo enquanto os papéis forem locais.
- Avaliar MFA e proteção contra senhas vazadas considerando todas as aplicações que compartilham o projeto Supabase.

## 6. Critérios de aceite da candidata

- [ ] Workflow `SecPulse QA` verde no commit da branch.
- [ ] PR revisado e mergeado.
- [ ] Deployment do commit mesclado concluído.
- [ ] Versão publicada e domínio oficial confirmados.
- [ ] Login, refresh e logout testados em navegador real.
- [ ] Navegação e responsividade verificadas em desktop e Android.
- [ ] Testes sintéticos de saída HTML aprovados.
- [ ] Backup/restauração e sincronização testados com dados sintéticos.
- [ ] Limitações de RBAC, scanner e sincronização mantidas visíveis na documentação.

## 7. Decisão final

**Status atual: CONDICIONAL.** O SecPulse apresenta base funcional consistente, autenticação Google confirmada pelo responsável, RLS/grants registrados como verificados no escopo consultado e QA automatizado ativo. A branch 4.5.5 prepara hardening preventivo e correções documentais, mas ainda precisa passar pelo workflow e pelo ciclo de publicação.

**Não declarar ainda:** homologação integral, prontidão comercial irrestrita, RBAC corporativo, DAST, pentest ou certificação de segurança.

Aprovar a release 4.5.5 somente após os critérios de aceite da seção 6 e registrar separadamente qualquer risco aceito pelo responsável.
