# Guia de Deploy - Passo a Passo

Este guia vai te ajudar a fazer o deploy do projeto na Vercel.

## 📋 Pré-requisitos

- Conta no [GitHub](https://github.com)
- Conta no [Vercel](https://vercel.com) (pode criar com conta GitHub)

## 🚀 Passo 1: Preparar o Repositório Git

Execute os seguintes comandos no terminal, na pasta do projeto:

```bash
# Inicializar repositório git (se ainda não foi feito)
git init

# Adicionar todos os arquivos
git add .

# Fazer o primeiro commit
git commit -m "feat(initial): setup Next.js check-in app with MongoDB"

# Criar repositório no GitHub (via interface web ou CLI)
# Se usar GitHub CLI:
gh repo create meu-checkin-diario --public --source=. --remote=origin --push

# OU manualmente:
# 1. Vá em https://github.com/new
# 2. Crie um repositório chamado "meu-checkin-diario"
# 3. NÃO inicialize com README, .gitignore ou license
# 4. Depois execute:
#    git remote add origin https://github.com/SEU_USUARIO/meu-checkin-diario.git
#    git branch -M main
#    git push -u origin main
```

## 🗄️ Passo 2: Criar MongoDB na Vercel

Você tem duas opções para criar o MongoDB:

### Opção A: Via Vercel Marketplace (Recomendado)

1. Acesse o [Vercel Marketplace - MongoDB Atlas](https://vercel.com/marketplace/mongodbatlas)
2. Clique em **Add Integration**
3. Selecione o projeto onde deseja adicionar o MongoDB
4. Escolha uma das opções:
   - **Create a new MongoDB Atlas cluster**: Cria um novo cluster (recomendado para começar)
   - **Connect an existing cluster**: Conecta-se a um cluster existente
5. Se criar novo cluster:
   - Escolha o plano (Free tier disponível)
   - Escolha a região
   - Configure nome do cluster
6. Complete a integração
7. **A variável `MONGODB_URI` será criada automaticamente!**

### Opção B: Via Storage (se disponível)

1. Acesse o [Dashboard da Vercel](https://vercel.com/dashboard)
2. Vá em **Storage** (no menu lateral)
3. Clique em **Create Database**
4. Selecione **MongoDB** (se disponível)
5. Configure conforme necessário
6. Adicione manualmente a variável `MONGODB_URI` no projeto

### Opção C: MongoDB Atlas Manual

Se você já criou o MongoDB Atlas manualmente:

1. Acesse [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Configure **Network Access**:
   - Adicione IP `0.0.0.0/0` (permitir todos) OU
   - Configure os IPs da Vercel
3. Crie um usuário de banco de dados
4. Obtenha a connection string:
   - Clique em **Connect** → **Connect your application**
   - Copie a connection string (formato: `mongodb+srv://user:password@cluster.mongodb.net/`)
5. No projeto Vercel, adicione a variável de ambiente:
   - Nome: `MONGODB_URI`
   - Valor: sua connection string completa (adicione o nome do banco: `...mongodb.net/meu-checkin-diario?retryWrites=true&w=majority`)

## 🔧 Passo 3: Configurar Banco de Dados

O MongoDB não requer schema pré-definido! A coleção `checkins` será criada automaticamente na primeira inserção.

A estrutura dos documentos será:

```javascript
{
  _id: ObjectId,
  date: "YYYY-MM-DD",
  content: "texto do check-in",
  created_at: ISODate
}
```

Os índices serão criados automaticamente na primeira requisição para melhor performance.

## 🌐 Passo 4: Deploy na Vercel

1. Acesse o [Dashboard da Vercel](https://vercel.com/dashboard)
2. Clique em **Add New...** → **Project**
3. Selecione o repositório `meu-checkin-diario` do GitHub
4. Configure o projeto:
   - **Framework Preset**: Next.js (detectado automaticamente)
   - **Root Directory**: `./` (raiz)
   - **Build Command**: `npm run build` (automático)
   - **Output Directory**: `.next` (automático)
   - **Install Command**: `npm install` (automático)
5. **Importante**: Na seção **Environment Variables**:
   - Se você usou o Marketplace, a variável `MONGODB_URI` já estará configurada automaticamente!
   - Se criou manualmente, adicione a variável `MONGODB_URI` com sua connection string
6. Clique em **Deploy**
7. Aguarde o build e deploy completar (pode levar 1-2 minutos)

## ✅ Passo 5: Verificar o Deploy

1. Após o deploy, você receberá uma URL (ex: `https://meu-checkin-diario.vercel.app`)
2. Acesse a URL no navegador
3. Teste criando um check-in
4. Verifique se está funcionando corretamente

## 🔍 Troubleshooting

### Erro de conexão com banco de dados

- Verifique se o MongoDB foi criado e está ativo
- Verifique se a variável `MONGODB_URI` está configurada no projeto Vercel
- Verifique se o Network Access no MongoDB Atlas permite conexões da Vercel (ou use 0.0.0.0/0)
- Verifique os logs do deploy na Vercel
- Teste a connection string localmente

### Erro de build

- Verifique se todas as dependências estão no `package.json`
- Verifique os logs de build na Vercel
- Execute `npm run build` localmente para testar
- Certifique-se de que a dependência `mongodb` está instalada

### Coleção não existe

- A coleção será criada automaticamente na primeira inserção
- Não é necessário criar manualmente (MongoDB é schema-less)

## 📝 Comandos Úteis

```bash
# Desenvolvimento local
npm run dev

# Build local (testar antes de deploy)
npm run build

# Iniciar produção local
npm start

# Verificar lint
npm run lint
```

## 🎉 Pronto!

Seu aplicativo está no ar! Cada push no GitHub vai fazer deploy automático na Vercel.
