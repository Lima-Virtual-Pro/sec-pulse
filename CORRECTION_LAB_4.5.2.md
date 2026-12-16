# Correction Lab 4.5.2 — Guia técnico e operacional

## Finalidade

O Correction Lab prepara uma cópia revisada do HTML fornecido pelo usuário. A cópia é produzida no navegador, sem substituir o original.

## Padrão tratado

Para elementos de âncora com atributo `target="_blank"` ou `target='_blank'` reconhecido pelo mecanismo, o patch acrescenta os tokens `noopener` e `noreferrer` ao atributo `rel`, preservando tokens já existentes. Se `noopener` já estiver presente, o elemento não é alterado.

## Validação

Após o patch, o mecanismo percorre novamente o HTML e verifica se algum link reconhecido continua sem `noopener`. Se encontrar, interrompe a preparação. O painel informa a quantidade alterada e o resultado dessa verificação.

Essa checagem é estática e limitada ao padrão textual implementado. Não equivale a parsing completo do HTML, teste de navegador, análise dinâmica ou garantia de ausência de vulnerabilidades.

## Procedimento operacional

1. Auditar o HTML original.
2. Revisar achados, escopo e autorização.
3. Preparar a correção.
4. Conferir o resumo e a validação automática.
5. Baixar a cópia com sufixo `_corrigido`.
6. Reimportar a cópia no Scanner.
7. Comparar o resultado com a auditoria original.
8. Testar navegação e comportamento no ambiente de homologação.
9. Registrar evidências, responsável, data e decisão de publicação.

## Fora do escopo automático

CSP, autenticação, autorização, RLS, segredos, bibliotecas, scripts, iframes, cabeçalhos, endpoints e configurações de infraestrutura exigem análise contextual. O sistema não deve modificar esses elementos automaticamente.

## Tratamento de dados

O arquivo é processado localmente pelo navegador. O histórico de auditoria guarda metadados, hash e achados resumidos, não o código-fonte. Relatórios podem conter dados operacionais sensíveis e devem ser armazenados com controle de acesso.

## Critérios de aceite

- O original permanece inalterado.
- A cópia baixada contém as alterações esperadas.
- A validação automática não identifica links tratados sem `noopener`.
- O Scanner é executado novamente sobre a cópia.
- A revisão manual aprova o comportamento antes da publicação.

**Aviso:** Correction Lab é assistência de remediação pontual. Não é ferramenta de correção universal, certificação, pentest ou parecer jurídico.

## Ajuste 4.5.2
A validação agora completa ambos os tokens (`noopener` e `noreferrer`), inclusive quando o atributo `rel` já contém apenas um deles. A validação estática verifica que os links reconhecidos não permaneçam sem `noopener`.
