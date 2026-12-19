# SecPulse Studio 4.5.4 — Manual do Usuário

**Lima Virtual | 19/12/2026**

## 1. Finalidade
Este manual orienta o uso cotidiano do SecPulse Studio. A ferramenta organiza inspeções estáticas, tarefas, evidências, snapshots, playbooks, documentos e workspaces. Ela não substitui avaliação profissional, pentest ou autorização formal.

## 2. Acesso
1. Abra https://lima-virtual-pro.github.io/sec-pulse/.
2. Confirme que está no ambiente e na versão esperados.
3. Para uso local, abra a aplicação por servidor HTTP/HTTPS, não por `file://`.
4. A autenticação Google é utilizada quando se deseja conectar a conta e sincronizar dados com Supabase. O uso local-first pode manter dados no navegador sem sincronização remota.

## 3. Navegação
A barra de navegação apresenta:
- Visão geral: resumo e atividades.
- Scanner SecPulse: inspeções e análise HTML.
- Inventário Digital: ativos e referências.
- Correções: tarefas e plano de remediação.
- Conformidade Docs: checklist e relatório orientativo.
- Evidências: registro e hash de arquivos.
- Monitor de mudanças: snapshots e comparação.
- Playbooks: registro de ações de resposta.
- Aceite: registros de aceite eletrônico.
- Workspace/RBAC: gerenciamento local de workspaces e perfis.
- Configurações: backup, demonstração, retenção, webhook e conexão Supabase.

## 4. Fluxo recomendado de auditoria
1. Confirme que o ativo é próprio ou que existe autorização formal.
2. Registre o escopo e o objetivo.
3. Utilize o scanner apropriado.
4. Examine cada achado e sua evidência.
5. Diferencie achado confirmado, hipótese e observação informativa.
6. Crie tarefa de correção, responsável e prazo.
7. Registre evidências antes/depois.
8. Execute reteste em ambiente autorizado.
9. Documente a decisão e exporte os registros necessários.

## 5. Scanner
### Scanner de segredos
Cole o trecho de código ou conteúdo no campo apropriado e execute a análise. Os resultados são padrões possíveis, não prova de que uma credencial esteja ativa. Se houver suspeita real, não copie o segredo para relatórios: confirme com segurança, revogue/rotacione e remova do repositório.

### Scanner de domínio
Informe uma URL HTTP/HTTPS. O navegador pode bloquear a leitura por CORS, rede ou TLS. Cabeçalho não legível aparece como “Não verificável”; isso não significa que esteja ausente no servidor. Para avaliação conclusiva, utilize ferramentas externas autorizadas.

### Auditoria HTML
1. Selecione o arquivo HTML.
2. Execute a análise.
3. Revise severidade, confiança, origem, linha aproximada e evidência.
4. Não trate índice de triagem como probabilidade de exploração ou nota global de segurança.
5. Valide os achados manualmente.

## 6. Correction Lab
O Correction Lab prepara uma cópia do HTML original. O ajuste automático documentado limita-se a links reconhecidos com `target="_blank"`, adicionando `noopener` e `noreferrer` ao atributo `rel`. Baixe a cópia, reimporte-a no Scanner e faça reteste. O arquivo original não é substituído.

## 7. Tarefas, evidências e snapshots
- Tarefas: descreva o problema, prioridade, ativo, responsável, prazo e estado.
- Evidências: registre título, origem, controle e notas; o hash SHA-256 identifica a integridade do conteúdo selecionado, mas não comprova autoria.
- Snapshots: salve conjuntos de linhas e compare versões.
- Playbooks: registre a execução do roteiro pertinente.
- Relatórios: gere documentação de apoio e revise o conteúdo antes de compartilhar.

## 8. Workspaces e perfis
Workspaces são mantidos localmente e associados à conta ativa quando autenticada. A regra do produto é que cada conta tenha dados privados e independentes. Os papéis locais (admin, analista, leitor e auditor) controlam a interface local; não são RBAC imposto pelo servidor nem permitem colaboração multiusuário.

Antes de alternar contas:
- confirme a identidade exibida;
- verifique o workspace ativo;
- não importe backup de outra pessoa sem autorização;
- não compartilhe arquivos de backup sem revisar seu conteúdo.

## 9. Backup e restauração
1. Exporte o backup pela área de configurações.
2. Guarde o arquivo em local protegido.
3. Para restaurar, selecione o JSON correto e confirme a substituição.
4. Faça backup do estado atual antes de substituir dados.
5. Verifique os workspaces após a restauração.

A restauração substitui o estado local; não é sincronização nem recuperação remota automática.

## 10. Supabase e sincronização
A sincronização é opcional e manual:
1. Entre com Google.
2. Confirme o status da sessão.
3. Revise tarefas, evidências, snapshots, aceites e logs.
4. Marque a confirmação de envio.
5. Confirme o diálogo.
6. Aguarde o resultado.

O conteúdo enviado pode conter nomes, e-mails e registros de aceite. Não sincronize segredos ou dados desnecessários. A sincronização não é bidirecional e pode gerar cópias adicionais em operações repetidas.

## 11. Modo demonstração
O modo demonstração utiliza dados simulados e serve para conhecer a interface. Não use os dados da demonstração como evidência real. Desative o modo antes de operar com dados reais e confira o workspace selecionado.

## 12. Boas práticas
- Trabalhe apenas dentro do escopo autorizado.
- Não insira senhas, tokens, chaves ou dados pessoais desnecessários.
- Revise relatórios antes de exportar.
- Mantenha cópias de segurança protegidas.
- Registre evidências e retestes.
- Não interprete “nenhum padrão encontrado” como certificação de segurança.

## 13. Suporte e escalonamento
Ao reportar um problema, informe versão, navegador/dispositivo, módulo, passos para reproduzir, resultado esperado e resultado observado. Remova tokens, dados pessoais e segredos das capturas e dos logs compartilhados.
