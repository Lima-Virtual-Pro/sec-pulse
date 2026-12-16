# SecPulse Studio 4.5.2 — Release e QA

Data: 15/12/2026
Baseline funcional: SecPulse Studio 4.5.1 + correções mobile da 4.5.0 higienizada.

## Consolidação implementada
- Recuperadas as regras mobile para larguras até 560px: navegação flexível, quebra em duas colunas, rótulos de grupo visíveis, botões com altura mínima de 44px e sem rolagem horizontal obrigatória.
- Mantidas as melhorias do Correction Lab 4.5.1: cópia separada, resumo de patch, validação pós-correção, orientação de reimportação e comparação.
- Corrigido o tratamento de `rel`: o mecanismo agora garante os dois tokens `noopener` e `noreferrer`, preservando tokens preexistentes e sem duplicá-los.
- Removidos os caracteres decorativos incompatíveis dos dois botões de Backup; a funcionalidade e os rótulos textuais permanecem.
- Atualizados título, metadados, marca interna e rodapé para 4.5.2.

## Testes executados localmente
- Suite Node `tests/qa_4_5.js`: PASS.
- Verificação sintática do JavaScript inline: PASS.
- Integridade do pacote ZIP: PASS.
- Referências locais e integridade dos arquivos: verificação estática executada.
- Regras CSS mobile e ausência do glifo de Backup: verificadas pela suíte.

## Limites de homologação
Não foram executados testes em aparelho físico, navegador real, GitHub Actions remoto ou projeto Supabase. Não declarar produção homologada com base apenas nos testes locais. Permanecem necessários testes manuais em Android/desktop (320, 360, 390px), Scanner/reimportação, downloads, login, sincronização e RLS.

## Segurança
Correction Lab continua limitado ao patch conservador de links `target="_blank"`. A checagem é estática e não substitui validação DOM, revisão humana, pentest ou auditoria de backend.
