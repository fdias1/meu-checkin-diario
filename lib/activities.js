// Regras compartilhadas entre a UI e a API.

export const PALETTE = [
  { id: "vermelho", name: "Vermelho", hex: "#e5484d" },
  { id: "laranja", name: "Laranja", hex: "#f0803c" },
  { id: "amarelo", name: "Amarelo", hex: "#f2b91e" },
  { id: "limao", name: "Limão", hex: "#a3c93a" },
  { id: "verde", name: "Verde", hex: "#3fae5a" },
  { id: "turquesa", name: "Turquesa", hex: "#1fa99a" },
  { id: "ciano", name: "Ciano", hex: "#46c5e0" },
  { id: "azul", name: "Azul", hex: "#3b82f6" },
  { id: "indigo", name: "Índigo", hex: "#5b5bd6" },
  { id: "violeta", name: "Violeta", hex: "#9b6bf2" },
  { id: "magenta", name: "Magenta", hex: "#c742c9" },
  { id: "rosa", name: "Rosa", hex: "#f58ab8" },
  { id: "marrom", name: "Marrom", hex: "#a3693f" },
  { id: "areia", name: "Areia", hex: "#d6bd92" },
];

export const NO_ACTIVITY_NAME = "Sem atividade definida";

export const DEFAULT_GOALS = { days: 300, activities: 300, byActivity: {} };

export const MAX_ACTIVITIES = 30;
export const MAX_NAME_LENGTH = 30;
export const MAX_DAYS_GOAL = 366;
export const MAX_ACTIVITIES_GOAL = 9999;

export const getColorHex = (id) =>
  PALETTE.find((color) => color.id === id)?.hex ?? "#74879c";

export const normalizeName = (name) => name.trim().replace(/\s+/g, " ");

export const isSameName = (a, b) =>
  normalizeName(a).toLocaleLowerCase("pt-BR") ===
  normalizeName(b).toLocaleLowerCase("pt-BR");

// "Sem atividade" (id null) só é oferecida enquanto não há nada cadastrado.
export const getCheckinOptions = (activities) =>
  activities.length > 0 ? activities : [{ id: null, name: NO_ACTIVITY_NAME }];

// Check-ins de atividades removidas guardam o id original no banco, mas são
// exibidos como "sem atividade".
export function resolveCheckins(checkins, activities) {
  const known = new Set(activities.map((activity) => activity.id));
  return checkins.map(({ date, activityId }) => ({
    date,
    activityId: known.has(activityId) ? activityId : null,
  }));
}

// { "YYYY-MM-DD": Set(ids de atividade) }
export function groupByDate(checkins) {
  const byDate = new Map();
  for (const { date, activityId } of checkins) {
    if (!byDate.has(date)) byDate.set(date, new Set());
    byDate.get(date).add(activityId);
  }
  return byDate;
}
