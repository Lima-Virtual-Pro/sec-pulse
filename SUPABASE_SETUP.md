# SecPulse Studio 4.5.2 — Integração Supabase

## O que foi implementado

- Painel de conexão em **Configurações** no SecPulse Studio.
- Configuração da URL do projeto e chave pública (publishable/anon) armazenada somente no navegador atual.
- Login Google via Supabase Auth.
- Sincronização manual, iniciada pelo usuário, dos workspaces locais.
- Cada workspace sincronizado gera:
  - um registro em `secpulse_scans`;
  - achados em `secpulse_findings` a partir das tarefas;
  - um relatório JSON em `secpulse_reports` contendo o backup do workspace;
  - uma linha de trilha em `secpulse_audit_logs`.
- Nenhum dado é enviado automaticamente.

## Configuração no Dashboard Supabase

1. Abra o projeto cujo URL é `https://xacuawtdrdqjoyxmkykg.supabase.co`.
2. Em **Settings → API Keys**, copie a chave pública: `sb_publishable_...` (ou a chave legada `anon`). Não use a chave `secret` ou `service_role`.
3. Em **Authentication → Providers**, habilite **Google** e confirme a configuração OAuth já cadastrada no projeto.
4. Em **Authentication → URL Configuration → Redirect URLs**, inclua:
   - `https://lima-virtual-pro.github.io/sec-pulse/`
   - `https://lima-virtual-pro.github.io/sec-pulse/index.html`
5. Se o provedor Google ainda não estiver configurado, cadastre o OAuth Client ID e Client Secret no Supabase e o redirect URI do Supabase no Google Cloud Console.

## Uso no Studio

1. Abra o SecPulse Studio e vá a **Configurações**.
2. Confirme a URL e cole a chave pública.
3. Clique **Salvar e testar conexão**.
4. Clique **Entrar com Google** e conclua a autorização.
5. Retorne ao SecPulse no mesmo navegador após a autorização.
6. Volte a Configurações; o painel deve indicar o usuário autenticado.
7. Marque a confirmação de envio de dados e clique **Sincronizar workspaces**.

## Privacidade e limites

- A sincronização inclui tarefas, evidências, snapshots, aceites eletrônicos e logs; alguns registros podem conter nomes, e-mails ou outras informações pessoais. Revise os dados antes de sincronizar e tenha uma base legal adequada.
- Cada clique cria uma nova cópia de backup. Esta versão não faz sincronização bidirecional nem atualiza/remover registros remotos quando os dados locais mudam.
- A autenticação desta interface usa Google OAuth. A conclusão do login depende de o provedor Google e as URLs de retorno estarem autorizados no Supabase.
- A chave pública pode estar no frontend; a segurança dos dados depende das políticas RLS. Nunca inclua uma chave secreta ou `service_role` no repositório.
- O SDK é carregado sob demanda do CDN, versão fixa `@supabase/supabase-js@2.119.2`.
- A assinatura HMAC local existente usa uma chave demonstrativa no cliente e não deve ser tratada como prova criptográfica confiável de autoria.

## Verificação realizada

- O arquivo `supabase-integration.js` foi validado sintaticamente após a correção.
- O HTML contém o painel de configuração e carrega o script de integração.
- A conexão real de login e sincronização ainda precisa ser concluída pelo usuário no navegador, com a chave pública e a configuração de Auth.
