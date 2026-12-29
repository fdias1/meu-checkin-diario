# Meu Check-in Diário

Aplicativo simples para registrar check-ins diários, construído com Next.js e hospedado na Vercel.

## 🚀 Tecnologias

- **Next.js 14** - Framework React com App Router
- **MongoDB Atlas** - Banco de dados NoSQL gerenciado
- **mongodb** - Driver oficial do MongoDB para Node.js

## 📋 Funcionalidades

- ✅ Registrar check-ins do dia ou retroativos, um por atividade em cada dia
- ✅ Acompanhar o ano por dias (aba Check-ins) ou por atividade (aba Atividades)
- ✅ Cadastrar, remover e ordenar atividades físicas, cada uma com sua cor
- ✅ Definir metas anuais de dias, de atividades e por atividade
- ✅ Interface simples e moderna
- ✅ Hospedagem gratuita na Vercel

## 🛠️ Configuração Local

1. Clone o repositório:

```bash
git clone <seu-repositorio>
cd meu-checkin-diario
```

2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente:
   - Crie um arquivo `.env.local` na raiz do projeto
   - Adicione a variável do MongoDB (obtida no dashboard da Vercel):

```
MONGODB_URI=your_mongodb_connection_string
```

4. Execute o projeto em desenvolvimento:

```bash
npm run dev
```

5. Acesse [http://localhost:3000](http://localhost:3000)

## 📦 Deploy na Vercel

> 📖 **Guia Completo**: Veja o arquivo [DEPLOY.md](./DEPLOY.md) para instruções detalhadas passo a passo.

### Resumo Rápido

1. **Preparar Git**: Execute `bash setup-git.sh` ou configure manualmente
2. **Criar repositório no GitHub** e fazer push do código
3. **Criar MongoDB na Vercel**: Dashboard Vercel → Storage → Create Database → MongoDB (ou via Marketplace)
4. **Deploy**: Conectar repositório GitHub na Vercel → Deploy automático

### Detalhes

#### 1. Criar MongoDB na Vercel

1. Acesse o [dashboard da Vercel](https://vercel.com/dashboard)
2. Vá em **Storage** → **Create Database** → **MongoDB**
   - OU acesse o [Vercel Marketplace](https://vercel.com/marketplace/mongodbatlas) e instale a integração MongoDB Atlas
3. Se você criou via Marketplace:
   - Pode criar um novo cluster ou conectar-se a um existente
   - A integração configurará automaticamente a variável `MONGODB_URI`
4. Se criou via Storage:
   - Configure o MongoDB Atlas manualmente
   - Adicione a variável `MONGODB_URI` no projeto Vercel
5. **A variável de ambiente `MONGODB_URI` será configurada automaticamente se usar o Marketplace!**

#### 2. Configurar MongoDB Atlas (se necessário)

Se você criou o MongoDB manualmente:

1. Acesse [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Configure Network Access: Adicione IP `0.0.0.0/0` (permitir todos) ou configure IPs da Vercel
3. Crie um usuário de banco de dados
4. Obtenha a connection string no formato: `mongodb+srv://user:password@cluster.mongodb.net/dbname?retryWrites=true&w=majority`
5. Adicione como variável `MONGODB_URI` no projeto Vercel

#### 3. Schema do Banco

O MongoDB não requer schema pré-definido. As coleções e os índices são criados automaticamente na primeira requisição.

```javascript
// checkins: único por username + date + activity_id
{
  _id: ObjectId,
  username: "maria123",
  date: "YYYY-MM-DD",
  activity_id: "uuid" | null, // null ou ausente = sem atividade definida
  created_at: ISODate
}

// settings: um documento por username
{
  _id: ObjectId,
  username: "maria123",
  activities: [{ id: "uuid", name: "Corrida", color: "laranja" }], // na ordem de exibição
  goals: { days: 300, activities: 300, byActivity: { "uuid": 100 } }
}
```

Ao remover uma atividade, os check-ins dela mantêm o `activity_id` original e a interface os exibe como "sem atividade definida".

#### 4. Deploy do Projeto

1. Conecte seu repositório GitHub na Vercel
2. O Next.js será detectado automaticamente
3. **Verifique se a variável `MONGODB_URI` está configurada** (deve estar se usou o Marketplace)
4. Clique em **Deploy**
5. Aguarde o deploy completar

## 📁 Estrutura do Projeto

```
meu-checkin-diario/
├── app/
│   ├── api/
│   │   ├── checkins/route.js # GET e POST
│   │   └── settings/route.js # Atividades e metas (GET e PUT)
│   ├── [username]/page.jsx   # Página do usuário, com as duas abas
│   ├── components/           # Abas, modais e gráficos
│   ├── page.jsx              # Página inicial
│   ├── layout.jsx            # Layout base
│   └── globals.css           # Estilos globais
├── lib/
│   ├── activities.js         # Paleta, limites e regras das atividades
│   ├── validation.js         # Validação das entradas da API
│   ├── db.js                 # Funções de banco de dados
│   └── mongodb.js            # Cliente MongoDB
├── package.json
├── next.config.js
└── README.md
```

## 🔌 API Endpoints

### GET /api/checkins?username=maria123

Retorna os check-ins do usuário, dos mais recentes para os mais antigos.

```json
[{ "date": "2026-01-15", "activityId": null }]
```

### POST /api/checkins

Cria um check-in. `date` (padrão: hoje) e `activityId` (padrão: sem atividade) são opcionais. Responde `409` se a atividade já tiver check-in na data.

```json
{ "username": "maria123", "date": "2026-01-15", "activityId": "uuid" }
```

### GET /api/settings?username=maria123

Retorna `{ activities, goals }`, com metas padrão de 300 dias e 300 atividades.

### PUT /api/settings

Substitui a lista de atividades e/ou as metas, e retorna o resultado. Itens de `activities` sem `id` são criados.

```json
{
  "username": "maria123",
  "activities": [{ "name": "Corrida", "color": "laranja" }],
  "goals": { "days": 300, "activities": 300, "byActivity": {} }
}
```

## 📝 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.
