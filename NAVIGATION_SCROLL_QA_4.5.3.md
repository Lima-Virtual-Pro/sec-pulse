# QA — rolagem para conteúdo selecionado
- Navegação mantém os 11 destinos e os 5 atalhos.
- Após ativar a seção, aguarda dois frames para o browser aplicar display/layout.
- Executa scrollIntoView na seção selecionada com block:start.
- scroll-margin-top evita que o cabeçalho fixo cubra o título.
- Respeita prefers-reduced-motion.
- Mantém foco acessível no título sem cancelar a rolagem programática.
- Teste visual em Android/Chrome após publicação ainda necessário.
