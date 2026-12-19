# SecPulse Studio 4.5.4 — Guia de Implantação e Publicação

**Lima Virtual | 19/12/2026**

## 1. Objetivo
Procedimento de preparação, validação, publicação e rollback do SecPulse Studio hospedado no GitHub Pages.

## 2. Componentes necessários
- Repositório: `Lima-Virtual-Pro/sec-pulse`
- Aplicação: `index.html`
- Autenticação/sincronização: `login.html`, `supabase-integration.js`
- Laboratório: `lab.html`, `pagina-exposicao.html`
- QA: `scripts/qa.mjs`, `.github/workflows/qa.yml`
- Hospedagem: GitHub Pages com domínio personalizado `https://secpulse.limavirtual.com.br/`.

## 3. Pré-implantação
1. Confirmar branch e commit de origem.
2. Revisar diff e arquivos alterados.
3. Confirmar versão declarada em título, metadados, rodapé e objeto APP.
4. Confirmar que não há chaves secretas, service_role ou Client Secret no frontend.
5. Executar verificações locais de sintaxe e QA.
6. Revisar migrations; nunca editar migration já aplicada.
7. Confirmar se mudanças afetam outros aplicativos do projeto Supabase compartilhado.
8. Atualizar documentação e changelog.

## 4. Pipeline QA
Workflow: `.github/workflows/qa.yml` — **SecPulse QA**.

Etapas atualmente definidas:
- checkout do repositório;
- configuração Node.js 22;
- validação sintática dos scripts inline de `index.html`;
- validação sintática de `supabase-integration.js`;
- execução de `node scripts/qa.mjs`.

O workflow é estático/regressivo. Não executa browser automation, DAST, teste físico mobile, nem teste de login real.

## 5. Publicação GitHub Pages
URL canônica: `https://secpulse.limavirtual.com.br/`. O arquivo `CNAME` deve conter `secpulse.limavirtual.com.br`. O fluxo Google OAuth deve usar esse domínio como `redirectTo`; no Supabase, configurar Site URL e Redirect URLs para o mesmo endereço. O callback do provedor Google permanece `https://xacuawtdrdqjoyxmkykg.supabase.co/auth/v1/callback`.

O repositório deve estar configurado para servir o conteúdo correto por GitHub Pages. A configuração de Pages e o deployment efetivo devem ser conferidos na área Settings → Pages e em Actions/Deployments do GitHub.

Checklist pós-publicação:
1. Abrir a URL publicada em janela anônima.
2. Confirmar versão e título.
3. Confirmar carregamento de CSS, HTML e scripts.
4. Conferir console e requisições de rede.
5. Navegar por todos os módulos.
6. Testar layout em desktop e larguras móveis de 320, 360 e 390 px.
7. Testar scanner de segredos com amostras sintéticas.
8. Testar consulta de domínio com cabeçalhos conhecidos e CORS.
9. Testar auditoria HTML, exportação e reimportação da cópia corrigida.
10. Testar backup e restauração com dados sintéticos.
11. Testar login, logout, refresh e retorno OAuth.
12. Testar isolamento de duas contas e tentativas de acesso cruzado.
13. Confirmar que o commit publicado corresponde ao commit aprovado.

## 6. Critério de aprovação
A publicação só deve ser declarada homologada quando:
- QA automatizado estiver verde;
- deployment do commit exato estiver concluído;
- versão publicada coincidir com a versão aprovada;
- testes funcionais críticos tiverem evidência;
- não houver falhas bloqueadoras;
- limitações e riscos remanescentes estiverem documentados.

## 7. Rollback
1. Identificar último commit aprovado.
2. Criar commit de reversão ou restaurar arquivos em novo commit.
3. Não reescrever histórico compartilhado sem autorização.
4. Executar QA novamente.
5. Confirmar novo deployment.
6. Repetir smoke tests e registrar o incidente.

## 8. Estado da verificação desta edição documental
O workflow SecPulse QA do commit documental consultado concluiu com sucesso, com as etapas de sintaxe e regressão aprovadas. Isso comprova o pipeline desse commit, não a publicação do mesmo commit no GitHub Pages.

A tentativa de acesso automatizado ao endereço público não obteve resposta verificável nesta auditoria. Assim, o estado do conteúdo servido em produção fica **pendente de confirmação externa no navegador**. Não registrar a release como publicada/homologada com base apenas no QA do repositório.
