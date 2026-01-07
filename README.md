# Meu Check-in Diário

Aplicativo simples para registrar check-ins diários, construído com Next.js e hospedado na Vercel.

## 🚀 Tecnologias

- **Next.js 14** - Framework React com App Router
- **Vercel Postgres** - Banco de dados PostgreSQL gerenciado
- **@vercel/postgres** - Cliente oficial para Vercel Postgres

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
   - Adicione as variáveis do Vercel Postgres (obtidas no dashboard da Vercel):
```
POSTGRES_URL=your_postgres_url
POSTGRES_PRISMA_URL=your_prisma_url
POSTGRES_URL_NON_POOLING=your_non_pooling_url
POSTGRES_USER=your_user
POSTGRES_HOST=your_host
POSTGRES_PASSWORD=your_password
POSTGRES_DATABASE=your_database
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
3. **Criar Vercel Postgres**: Dashboard Vercel → Storage → Create Database → Postgres (Hobby Free)
4. **Deploy**: Conectar repositório GitHub na Vercel → Deploy automático

### Detalhes

#### 1. Criar Vercel Postgres

1. Acesse o [dashboard da Vercel](https://vercel.com/dashboard)
2. Vá em **Storage** → **Create Database** → **Postgres**
3. Selecione o plano **Hobby (Free)**
4. Escolha a região (recomendado: mesma do projeto)
5. Crie o banco de dados
6. **As variáveis de ambiente serão criadas automaticamente!**

#### 2. Criar Schema do Banco

O schema será criado **automaticamente** na primeira requisição à API. Ou execute manualmente no SQL Editor da Vercel:

```sql
CREATE TABLE IF NOT EXISTS checkins (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 3. Deploy do Projeto

1. Conecte seu repositório GitHub na Vercel
2. O Next.js será detectado automaticamente
3. **As variáveis de ambiente do Postgres já estarão configuradas automaticamente!**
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
│   └── schema.sql            # Schema SQL (referência)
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
    "id": 1,
    "date": "2024-01-15",
    "content": "Meu primeiro check-in",
    "created_at": "2024-01-15T10:30:00Z"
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
  "id": 1,
  "date": "2024-01-15",
  "content": "Conteúdo do check-in",
  "created_at": "2024-01-15T10:30:00Z"
}
```

## 📝 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.

