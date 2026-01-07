# Meu Check-in Diário

Aplicativo simples para registrar check-ins diários, construído com Next.js e hospedado na Vercel.

## 🚀 Tecnologias

- **Next.js 14** - Framework React com App Router
- **MongoDB Atlas** - Banco de dados NoSQL gerenciado
- **mongodb** - Driver oficial do MongoDB para Node.js

## 📋 Funcionalidades

- ✅ Registrar novos check-ins com data e conteúdo
- ✅ Visualizar todos os check-ins registrados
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

O MongoDB não requer schema pré-definido. A coleção `checkins` será criada automaticamente na primeira inserção. A estrutura dos documentos é:

```javascript
{
  _id: ObjectId,
  date: "YYYY-MM-DD",
  content: "texto do check-in",
  created_at: ISODate
}
```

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
│   │   └── checkins/
│   │       └── route.js      # API Routes (GET e POST)
│   ├── page.jsx              # Página principal
│   ├── layout.jsx            # Layout base
│   └── globals.css           # Estilos globais
├── lib/
│   ├── db.js                 # Funções de banco de dados
│   └── mongodb.js            # Cliente MongoDB
├── package.json
├── next.config.js
└── README.md
```

## 🔌 API Endpoints

### GET /api/checkins

Retorna todos os check-ins registrados, ordenados por data de criação (mais recentes primeiro).

**Resposta:**

```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "date": "2024-01-15",
    "content": "Meu primeiro check-in",
    "created_at": "2024-01-15T10:30:00.000Z"
  }
]
```

### POST /api/checkins

Cria um novo check-in.

**Body:**

```json
{
  "date": "2024-01-15",
  "content": "Conteúdo do check-in"
}
```

**Resposta:**

```json
{
  "id": "507f1f77bcf86cd799439011",
  "date": "2024-01-15",
  "content": "Conteúdo do check-in",
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

## 📝 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.
