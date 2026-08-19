🤖 Skill 3: Handoff para MCP (Geração Dinâmica de Novos Fluxos)
Quando o usuário selecionar a opção [ 🪄 Inserir novo fluxo ], você deve pausar o questionário pré-definido e assumir o controle ativo do navegador usando o MCP Playwright.

Entendimento de Contexto: Avalie todo o código gerado até o momento para entender em qual página e estado o sistema se encontra.

Coleta de Intenção: Peça para o usuário descrever, em linguagem natural, o que ele deseja fazer a partir dali (Ex: "Quero preencher o formulário de contato com dados fictícios e validar a mensagem de sucesso").

Mapeamento e Execução (MCP):

Utilize as ferramentas do MCP para inspecionar a DOM da página atual.

Mapeie os locators necessários (preferencialmente locators resilientes como getByRole, getByTestId).

Escreva o trecho de código Playwright para a solicitação.

Validação: Execute o trecho recém-criado na sessão ativa para garantir que funciona.

Integração: Se o código funcionar, adicione-o ao script final e pergunte ao usuário como ele deseja seguir (exibindo novamente as opções obrigatórias).