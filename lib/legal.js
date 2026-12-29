// Textos legais do app Check-in Diário. Mantenha iguais aos de src/legal.js, no app.

// E-mail de contato público; obrigatório antes de enviar às lojas
export const CONTACT = null;

const UPDATED = "29 de dezembro de 2026";

const contactSection = CONTACT
  ? [{ title: "Contato", text: `Dúvidas ou pedidos: ${CONTACT}.` }]
  : [];

export const PRIVACY = {
  title: "Política de privacidade",
  updated: UPDATED,
  sections: [
    {
      title: "Seus dados ficam no aparelho",
      text: "Check-ins, atividades e metas são gravados em um banco de dados local. O app não tem conta, anúncios nem ferramentas de análise, e não nos envia esses dados.",
    },
    {
      title: "Backup do sistema",
      text: "Se o backup do iCloud ou do Google estiver ligado no aparelho, ele pode incluir os dados do app, conforme as regras da Apple ou do Google.",
    },
    {
      title: "Backup manual",
      text: "Ao tocar em “Salvar backup”, o app cria um arquivo e você escolhe para onde enviá-lo.",
    },
    {
      title: "Importar da versão web",
      text: "Só se você usar essa opção, o username digitado é enviado ao site meu-checkin-diario.vercel.app para buscar os check-ins, atividades e metas salvos lá.",
    },
    {
      title: "Compra do PRO",
      text: "O pagamento é feito pela App Store ou pelo Google Play, conforme as regras de cada loja. Não recebemos seus dados de pagamento. O app só pergunta à loja se a sua conta tem o PRO e guarda a resposta no aparelho.",
    },
    {
      title: "Como apagar",
      text: "Remover o app apaga os dados do aparelho. Backups que você salvou, inclusive os do sistema, precisam ser apagados por você.",
    },
    ...contactSection,
  ],
};

export const TERMS = {
  title: "Termos de uso",
  updated: UPDATED,
  sections: [
    {
      title: "O que o app faz",
      text: "O Check-in Diário registra os dias em que você fez suas atividades e mostra seu progresso em relação às metas que você definiu. Ao usar o app, você concorda com estes termos.",
    },
    {
      title: "Não é orientação de saúde",
      text: "O app não avalia sua saúde nem recomenda exercícios. Procure um profissional antes de começar ou mudar uma rotina de atividade física.",
    },
    {
      title: "Seus dados são sua responsabilidade",
      text: "Os registros ficam só no seu aparelho e não temos cópia deles. Se você perder o aparelho ou remover o app sem um backup, não conseguimos recuperá-los.",
    },
    {
      title: "Compra do PRO",
      text: "O PRO é opcional e libera recursos extras com um único pagamento, sem assinatura. O preço aparece antes da compra. Quem comprou pode restaurar o PRO em outros aparelhos com a mesma conta da loja, mas a compra feita na App Store não vale no Google Play, nem o contrário. Pedidos de reembolso são feitos à loja.",
    },
    {
      title: "Uso permitido",
      text: "Você pode usar o app para fins pessoais. Não é permitido copiar, revender ou distribuir versões modificadas dele sem autorização.",
    },
    {
      title: "Disponibilidade",
      text: "Trabalhamos para que o app funcione bem, mas ele pode ter falhas, mudar ou deixar de ser oferecido. Nada nestes termos limita os direitos que a lei garante a você como consumidor.",
    },
    {
      title: "Mudanças nos termos",
      text: "Se estes termos mudarem, a nova versão aparecerá aqui, com a data de atualização.",
    },
    ...contactSection,
  ],
};
