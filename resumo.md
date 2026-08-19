Quero conseguir desenvolver automações Web com Playwright utilizando MCP Playwright e um "questionário guiado".



Como funcionaria:



Ao iniciar o fluxo, o usuário é submetido ao fluxo 1:

- 1: Gerar através de questionário (recomendado).



O usuário deverá ser submetido a algumas perguntas com opções pré-definidas, exemplo:

"Qual sistema deseja automatizar?

- www.X.com

- www.Y.com"



Cada resposta deverá servir como um funil, onde o usuário seguirá um fluxo como se estivesse navegando pelo sistema.



Ou seja, por exemplo no site X, sabemos que na página inicial aparecem os menus "teste 1", "teste 2, "teste 3". Enquanto isso, no site Y, sabemos que é aberto uma aba de login. Após selecionar o site X, por exemplo, o questionário deverá exibir opções como:

- Validar tela inicial e selecionar "teste 1";

- Validar tela inicial e selecionar "teste 2";

- Validar tela inicial e selecionar "teste 3";



E ao selecionar a opção "Validar tela inicial e selecionar "teste 1"", deverá exibir as opções subsequentes e possíveis.



A intenção é que, ao ir selecionando essas opções e criando um fluxo, o sistema pegue os trechos de código referentes a essas opções, as mesclem, e gere um script de automação de testes.



Regras:

- CADA OPÇÃO é cadastrada no sistema. Ou seja, para que surja a opção "Validar tela inicial e selecionar "teste 1";", após selecionar o sistema X, o próprio usuário deve cadastrar em um arquivo.

- CADA OPÇÃO deve contar um trecho de código. Como assim? Sabemos que, para acessar o sistema X, tem que ter o código que o acessa. Sabemos também que, para selecionar a opção "teste 1" e validar a tela, também temos um código que faça isso. Ou seja, as opções devem ser vinculadas aos seus scripts referentes, diminuindo e MUITO o tempo de criação dos testes, ja que, ao selecionar as opções, o código vai apenas se incrementando e se complementando.

- EM TODOS os leques de opções do usuário, deverá existir duas opções obrigatórias: - Finalizar Teste Automatizado (onde o sistema deve concatenar todos os códigos das opções selecionadas, mesclar os códigos corretamente, e executar para garantir que está funcionando); - Inserir novo fluxo (Onde o usuário irá digitar o que quer que seja automatizado A PARTIR da última opção, ou seja, o codigo sera concatenado e mesclado até a última opção, e a partir dali, o MCP Playwright deve realizar o que o usuário solicitar, mapeando os campos necessários, executando o teste e garantindo que está funcionando.)