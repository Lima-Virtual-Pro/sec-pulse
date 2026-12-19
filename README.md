# SecPulse Studio

Plataforma local-first de apoio à análise estática HTML, inventário, priorização de riscos, gestão de correções e documentação de evidências.

## Navegação e módulos
A navegação interna é centralizada no despachante `go(page)`. Cada botão `data-page` e atalho `data-go` aponta para uma seção `#page-*` validada. O fragmento da URL mantém o módulo selecionado; destinos inválidos não escondem a página atual.

## Início rápido
1. Publique ou sirva os arquivos deste repositório por HTTPS.
2. Abra `index.html`.
3. Comece pelo Scanner SecPulse e use apenas ativos próprios ou formalmente autorizados.
4. Consulte o [guia Correction Lab](CORRECTION_LAB_4.5.2.md) como referência histórica do fluxo de correção assistida.
5. Consulte `SUPABASE_SETUP.md` antes de configurar sincronização remota.

## Componentes
- `index.html`: aplicação principal.
- `supabase-integration.js`: autenticação e sincronização manual opcionais.
- `lab.html` e `pagina-exposicao.html`: laboratório didático com cenário sintético.
- `tests/qa_4_5.js`: testes automatizados de lógica e entradas defensivas.
- `.github/workflows/qa.yml`: workflow de sintaxe e testes.

## Segurança e limitações
O Scanner é estático e parcial. O score é heurístico. O Correction Lab automatiza apenas a proteção de links `target="_blank"` reconhecidos pelo padrão documentado. Workspaces e papéis locais não são autorização de servidor. Não inclua chaves secretas no frontend. Não trate hash SHA-256 como assinatura digital.

Consulte a [documentação e auditoria da release 4.5.5](DOCUMENTATION_INDEX.md) para escopo, operação, segurança e critérios de publicação.

## Backend audit
- `BACKEND_AUDIT_4.5.1.md`: findings, current access limitation, security risks, and remediation/homologation plan.
## Documentação de referência e prontidão 4.5.5

- [Manual do usuário](docs/USER_GUIDE_4.5.4.md)
- [Manual do administrador](docs/ADMIN_GUIDE_4.5.4.md)
- [Guia de implantação e publicação](docs/DEPLOYMENT_RUNBOOK_4.5.4.md)
- [Documentação completa do software](docs/SECPULSE_SOFTWARE_DOCUMENTATION_4.5.4.md)
- [Segurança, privacidade e operação](docs/SECURITY_OPERATIONS_4.5.4.md)
- [Análise da versão publicada](docs/PUBLICATION_AUDIT_4.5.4_2026-12-19.md)
- [Índice da documentação](DOCUMENTATION_INDEX.md)
