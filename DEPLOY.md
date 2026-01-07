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
git commit -m "feat(initial): setup Next.js check-in app with Vercel Postgres"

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

## 🗄️ Passo 2: Criar Vercel Postgres

1. Acesse o [Dashboard da Vercel](https://vercel.com/dashboard)
2. Vá em **Storage** (no menu lateral)
3. Clique em **Create Database**
4. Selecione **Postgres**
5. Configure:
   - **Name**: `meu-checkin-db` (ou qualquer nome)
   - **Plan**: Selecione **Hobby (Free)**
   - **Region**: Escolha a mesma região do seu projeto (recomendado)
6. Clique em **Create**
7. Aguarde a criação do banco (pode levar alguns segundos)

**Importante**: As variáveis de ambiente serão criadas automaticamente! Você não precisa configurá-las manualmente.

## 🔧 Passo 3: Criar Schema do Banco (Opcional)

O schema será criado automaticamente na primeira requisição à API. Mas se quiser criar manualmente:

1. No dashboard da Vercel, vá em **Storage**
2. Clique no banco de dados criado
3. Vá na aba **SQL Editor**
4. Cole e execute o seguinte SQL:

```sql
CREATE TABLE IF NOT EXISTS checkins (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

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
5. **Importante**: Na seção **Environment Variables**, você verá que as variáveis do Postgres já estão configuradas automaticamente!
6. Clique em **Deploy**
7. Aguarde o build e deploy completar (pode levar 1-2 minutos)

## ✅ Passo 5: Verificar o Deploy

1. Após o deploy, você receberá uma URL (ex: `https://meu-checkin-diario.vercel.app`)
2. Acesse a URL no navegador
3. Teste criando um check-in
4. Verifique se está funcionando corretamente

## 🔍 Troubleshooting

### Erro de conexão com banco de dados

- Verifique se o Vercel Postgres foi criado e está ativo
- Verifique se as variáveis de ambiente estão configuradas no projeto Vercel
- Verifique os logs do deploy na Vercel

### Erro de build

- Verifique se todas as dependências estão no `package.json`
- Verifique os logs de build na Vercel
- Execute `npm run build` localmente para testar

### Tabela não existe

- O schema será criado automaticamente na primeira requisição
- Ou execute o SQL manualmente no SQL Editor da Vercel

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
