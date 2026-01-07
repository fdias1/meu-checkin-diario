#!/bin/bash

# Script para configurar o repositório Git
# Execute: bash setup-git.sh

echo "🚀 Configurando repositório Git..."

# Verificar se git está instalado
if ! command -v git &> /dev/null; then
    echo "❌ Git não está instalado. Por favor, instale o Git primeiro."
    exit 1
fi

# Inicializar git se não existir
if [ ! -d ".git" ]; then
    echo "📦 Inicializando repositório Git..."
    git init
else
    echo "✅ Repositório Git já existe"
fi

# Adicionar arquivos
echo "📝 Adicionando arquivos..."
git add .

# Fazer commit
echo "💾 Fazendo commit inicial..."
git commit -m "feat(initial): setup Next.js check-in app with Vercel Postgres"

echo ""
echo "✅ Repositório Git configurado!"
echo ""
echo "📋 Próximos passos:"
echo "1. Crie um repositório no GitHub: https://github.com/new"
echo "2. Execute os comandos abaixo (substitua SEU_USUARIO pelo seu usuário do GitHub):"
echo ""
echo "   git remote add origin https://github.com/SEU_USUARIO/meu-checkin-diario.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "OU se você tem GitHub CLI instalado:"
echo "   gh repo create meu-checkin-diario --public --source=. --remote=origin --push"
echo ""

