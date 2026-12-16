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

Os perfis são gravados em `users/{uid}` e os pedidos em `orders`. O histórico, o painel administrativo (`/admin`) e o registo do pedido antes de abrir o WhatsApp exigem Firebase configurado. Visitantes continuam a navegar e podem finalizar o checkout pelo WhatsApp sem gravar o pedido. A alteração de estados está limitada às transições permitidas nas regras; para adicionar outros estados, atualize as regras e a aplicação em conjunto.

O acesso ADM exige que o Firebase Authentication confirme o e-mail configurado. Se esse endereço for cadastrado ou usado para entrar sem verificação, o sistema envia um link de verificação e encerra a sessão; após confirmar, entre novamente. As regras do Firestore também verificam a declaração `email_verified` do token.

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
