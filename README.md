# Zé Birita

O **Zé Birita** é um projeto desenvolvido com o objetivo de facilitar as compras de bebidas, oferecendo entregas extremamente rápidas em toda a cidade de Portimão, Portugal.  
O serviço foi pensado para tornar a experiência de adquirir bebidas mais prática, conveniente e confiável, atendendo tanto a clientes que buscam rapidez quanto aqueles que valorizam simplicidade e eficiência no processo de compra.

## Funcionalidades
- Catálogo completo de bebidas, incluindo alcoólicas e não alcoólicas.
- Sistema de pedidos online simples e intuitivo.
- Entregas rápidas em toda a cidade de Portimão.

## Tecnologias Utilizadas
- React
- Integração com serviços de entrega e geolocalização.
- Outras tecnologias: Vercel

## Instalação
1. Clone este repositório:
   ```bash
   git clone https://github.com/nexsyss-dev/ze-birita-front.git
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Acesse a pasta do projeto:
   ```bash
   cd ze-birita-front
   ```
4. Execute o projeto:
   ```bash
   npm run dev
   ```

## Autenticação, pedidos e área administrativa

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/), adicione uma aplicação Web e ative os provedores **Google** e **E-mail/palavra-passe** em Authentication.
2. Crie o banco de dados Cloud Firestore e copie `.env.example` para `.env`. Preencha as seis variáveis `VITE_FIREBASE_*` da aplicação Web e defina `VITE_FIREBASE_ADMIN_EMAIL` para o e-mail da conta administrativa.
3. O e-mail `VITE_FIREBASE_ADMIN_EMAIL` deve coincidir com o e-mail autorizado em `firestore.rules`. Depois de autenticar a Firebase CLI e selecionar o projeto, publique as regras e índices:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes --project SEU_PROJECT_ID
   ```
4. Configure as mesmas variáveis no ambiente de build do Vercel. As variáveis `VITE_*` são incluídas no bundle do navegador; não coloque segredos de servidor nelas. A proteção dos dados é aplicada pelas regras Firestore, que também precisam ser publicadas.

Os perfis são gravados em `users/{uid}` e todos os pedidos, incluindo os de visitantes, em `orders`, antes de abrir o WhatsApp. O checkout exige Firebase configurado e a gravação confirmada; uma falha impede o redirecionamento. O administrador pode consultar os pedidos pelo telefone. Pedidos feitos sem sessão ficam visíveis ao administrador, mas não são associados posteriormente a contas de cliente. Pedidos de visitante efetuados antes desta funcionalidade não foram gravados e não podem ser recuperados. Publique as regras e índices antes da nova versão do site. A criação de pedidos por visitantes permite gravações públicas: acompanhe quotas e abuso e, antes de uma operação de maior escala, implemente proteção contra abuso e limitação de tráfego num servidor confiável. A alteração de estados está limitada às transições permitidas nas regras; para adicionar outros estados, atualize as regras e a aplicação em conjunto.

As observações do pedido aceitam até 300 caracteres e três quebras de linha inseridas pelo cliente; a quebra visual automática não conta. As regras do Firestore aplicam os mesmos limites a novos pedidos. Após publicá-las, clientes com versões antigas do site devem atualizar a página para evitar rejeição de observações acima desses limites.

Para testar as permissões de pedidos localmente, com a Firebase CLI e Java instalados, execute `firebase emulators:exec --project demo-ze-birita --only firestore "node --test tests/firestore-orders.emulator.test.js"`. O teste usa apenas o emulador; `npm test` sem emulador ignora esse teste.

O acesso ADM exige que o Firebase Authentication confirme o e-mail configurado. Se esse endereço for cadastrado ou usado para entrar sem verificação, o sistema envia um link de verificação e encerra a sessão; após confirmar, entre novamente. As regras do Firestore também verificam a declaração `email_verified` do token.

### Exclusão de clientes pelo administrador

Na aba **Clientes**, o administrador pode excluir uma conta após confirmar a ação. A função Vercel verifica a sessão administrativa e remove o utilizador do Firebase Authentication; depois, o navegador grava diretamente no Firestore uma marca mínima com UID, papel e data de exclusão, removendo os restantes dados do perfil. Essa marca impede que uma sessão antiga recrie o perfil e não aparece na lista de clientes. Não há exclusões em loop nem alteração dos pedidos: o histórico, incluindo os dados registados nos pedidos, continua visível ao administrador.

Publique `firestore.rules` antes da nova versão do site. Além da configuração da gestão do cardápio abaixo, a conta de serviço usada em `GOOGLE_SERVICE_ACCOUNT_JSON` precisa das permissões IAM `firebaseauth.users.get` e `firebaseauth.users.delete` no projeto Firebase. Um papel personalizado pode conceder apenas as permissões necessárias; o papel predefinido **Firebase Authentication Admin** concede acesso mais amplo. Verifique as permissões no Google Cloud Console → IAM e administrador → IAM. Não exponha a chave da conta de serviço no navegador.

As duas etapas não são atómicas. Se a função remover a conta mas a marcação falhar ou a resposta se perder, o cliente pode permanecer na lista: volte a confirmar a exclusão para terminar a operação; a conta já ausente é tratada como sucesso. Se a confirmação da gravação falhar, recarregue a lista antes de tentar novamente. Nunca teste esta operação com clientes reais. Uma sessão anteriormente iniciada pode conservar um token válido temporariamente e a cache do navegador pode reter dados; a marca impede a recriação do perfil, mas não revoga instantaneamente todas as operações autorizadas por tokens antigos. Os dados mantidos nos pedidos e respetivos prazos de conservação devem ser avaliados segundo as obrigações aplicáveis.

### Pedidos de exclusão de conta

A área Minha Conta permite solicitar a exclusão por e-mail; **não elimina a conta nem altera os documentos automaticamente**. O responsável deve verificar a identidade do requerente, identificar os dados e obrigações legais aplicáveis e tratar o pedido, incluindo os dados no Firebase e noutros serviços utilizados. A cache persistente do Firestore pode permanecer nos navegadores dos utilizadores e não é apagada por este pedido.

As regras atuais não permitem ao utilizador eliminar o perfil nem alterar os seus pedidos. Uma implementação automática precisa de processamento confiável e recuperável, autenticação recente, tratamento de falhas entre Authentication e Firestore, controlo de concorrência e regras testadas; não basta apagar documentos no navegador antes de chamar `deleteUser`. Os prazos, as transferências e os dados que devem ser conservados ou anonimizados requerem validação operacional e jurídica antes da automatização.

## Idiomas e traduções

O idioma padrão é português (Portugal), com alternância para inglês no cabeçalho. Ao adicionar ou alterar conteúdo visível da interface, use `t('texto em português')` e mantenha as mesmas chaves nos dicionários `src/i18n/pt.ts` e `src/i18n/en.ts`. Execute `npm run typecheck` para verificar a correspondência das chaves; o build também executa esta verificação. Confira também textos de botões, rótulos, placeholders, acessibilidade, estados, mensagens vazias/carregamento e notificações; ao alterar um texto existente, atualize a chave e a tradução. Dados variáveis do cliente, como nomes e endereços, não devem ser traduzidos.

No servidor de desenvolvimento, alterações nesses dicionários recarregam a página para evitar a dessincronização dos contextos do React. O idioma permanece guardado, mas o carrinho em memória e outros dados não guardados são reiniciados.

## Sincronização do cardápio

O catálogo consulta uma API publicada como Web App do Google Apps Script. A URL
do documento do Google Sheets (`/spreadsheets/d/.../edit`) não é a URL da API.

1. Publique o Apps Script como Web App e configure-o para retornar um objeto
   JSON com `produtos` e `horarios`. Cada produto contém `id`, `disponivel`
   (`1`/`0` ou `true`/`false`) e `preco` (número ou texto decimal, como
   `"25,50"`). Os horários devem conter exatamente um registo para cada dia:
   ```json
   {
     "produtos": [
       { "id": "1", "disponivel": 1, "preco": "1,00" }
     ],
     "horarios": [
       { "dia": "segunda-feira", "fechado": 0, "abertura": "12:00", "fechamento": "00:00" },
       { "dia": "terca-feira", "fechado": 1, "abertura": "", "fechamento": "" },
       { "dia": "quarta-feira", "fechado": 0, "abertura": "12:00", "fechamento": "00:00" },
       { "dia": "quinta-feira", "fechado": 0, "abertura": "12:00", "fechamento": "00:00" },
       { "dia": "sexta-feira", "fechado": 0, "abertura": "12:00", "fechamento": "00:00" },
       { "dia": "sabado", "fechado": 0, "abertura": "12:00", "fechamento": "00:00" },
       { "dia": "domingo", "fechado": 0, "abertura": "12:00", "fechamento": "00:00" }
     ]
   }
   ```
2. Defina `VITE_SHEETS_API_URL` com a URL `/exec` publicada pelo Apps Script.
   Para desenvolvimento, crie um arquivo `.env` na raiz com:
   ```env
   VITE_SHEETS_API_URL=https://script.google.com/macros/s/ID_DA_IMPLANTACAO/exec
   ```
3. Para produção, configure a mesma variável no ambiente de build da hospedagem
   (por exemplo, nas variáveis de ambiente do Vercel) e faça um novo deploy.

Os produtos só ficam disponíveis para compra após uma sincronização válida.
Fora do horário, o cardápio continua visível, mas novas adições ao carrinho são
bloqueadas; itens já adicionados e o checkout não são afetados. A agenda é
recarregada ao abrir o site, ao voltar à aba e a cada minuto. O cálculo usa o
fuso `Europe/Lisbon`; um fechamento `00:00` após uma abertura posterior à
meia-noite representa o fim daquele dia. Se a sincronização falhar, os últimos
dados carregados podem continuar visíveis, mas novas adições ficam bloqueadas.
Uma sincronização bem-sucedida também atualiza os preços dos itens que já estão
no carrinho.

O endpoint do Apps Script deve agora devolver o objeto combinado acima; a
resposta antiga que era apenas uma lista de produtos já não é suficiente.

### Gestão do cardápio no painel administrativo

A aba **Cardápio** edita preços, disponibilidade e horários existentes na
planilha. Nomes, imagens e outros dados dos produtos continuam no código; criar
produtos novos continua a exigir uma alteração ao catálogo. O Apps Script
continua responsável somente pela leitura pública e não precisa de uma função
de escrita pública. Não inclua dados privados na resposta pública.

Para configurar as gravações:

1. No projeto Google Cloud associado ao Firebase, ative a **Google Sheets API**
   e crie uma conta de serviço dedicada. Conceda-lhe o papel
   **Firebase Authentication Viewer** (`roles/firebaseauth.viewer`) no projeto
   Firebase para permitir a verificação de revogação das sessões. Revise as
   permissões concedidas e não use uma conta com acesso de proprietário.
2. No Google Sheets, compartilhe apenas a planilha necessária com o endereço da
   conta de serviço, com permissão de edição. Mantenha sua própria conta de
   edição e remova acessos desnecessários. O acesso de edição pelo painel não
   impede que outros editores autorizados alterem a planilha diretamente.
3. Crie uma chave JSON para essa conta de serviço, se a política da sua
   organização o permitir. No Vercel, configure como variáveis **de servidor**:
   - `GOOGLE_SERVICE_ACCOUNT_JSON`: conteúdo completo do JSON da chave;
   - `FIREBASE_PROJECT_ID`: ID do mesmo projeto usado pelo Firebase Web;
   - `SPREADSHEET_ID`: ID da planilha, não a URL;
   - `ADMIN_EMAIL`: e-mail administrativo verificado, igual ao configurado no
     cliente e nas regras Firestore.
   - `NODE_OPTIONS`: `--experimental-require-module`, para permitir que a
     função carregue as dependências do Firebase Admin na Vercel. Se a variável
     já existir, acrescente esta opção às opções existentes.

   Configure-as apenas nos ambientes Vercel que devem ter esse acesso. Não use
   prefixo `VITE_`, não coloque a chave no repositório, no navegador ou em
   mensagens, e restrinja o acesso às definições do projeto. Se uma chave for
   exposta, revogue-a e substitua-a. Configure também as variáveis públicas
   `VITE_FIREBASE_*` e `VITE_SHEETS_API_URL` como já descrito.
4. Publique a aplicação na Vercel com Node.js 24.12 ou superior (dentro da
   versão 24) e teste usando a conta ADM.
   O endpoint valida a assinatura, o projeto, a revogação e o e-mail verificado
   do token Firebase no servidor; qualquer outro utilizador é recusado. O
   servidor valida os campos e grava apenas as células pretendidas como dados,
   nunca como fórmulas. Células que seriam alteradas pelo painel não podem
   conter fórmulas.

O comando `npm run dev` inicia apenas o Vite e não disponibiliza as funções
Vercel `/api/admin/menu` e `/api/admin/customer`; para testá-las localmente é necessário um
ambiente que execute funções Vercel, como a Vercel CLI, com as variáveis de
servidor configuradas. Nunca use a planilha de produção em testes destrutivos.
Os testes automatizados locais usam dados simulados: `npm test`.

O painel deteta alterações nos valores desde o carregamento e pede para
recarregar quando encontra um conflito. Contudo, a API do Sheets não oferece
uma comparação e gravação atómica para este fluxo: uma edição ou reorganização
manual exatamente entre a última verificação e a gravação ainda pode ser
sobrescrita ou afetar a linha errada. Evite edições simultâneas e reordenação
de linhas enquanto alguém guarda pelo painel; confira o histórico de versões do
Google Sheets caso seja necessário recuperar alterações. Ao fechar um dia, os
horários existentes permanecem na planilha; ao reabrir, indique os horários
pretendidos no painel.

O catálogo público é atualizado pela sincronização existente, normalmente até
um minuto depois, ou ao regressar à aba. Se a gravação não puder ser
confirmada, recarregue e confira a planilha antes de tentar novamente.
