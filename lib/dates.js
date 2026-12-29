// Datas sempre no fuso local do usuário, no formato YYYY-MM-DD.
// (toISOString() usa UTC e, no Brasil, vira o dia às 21h.)

export const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

export function toDateKey(date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromDateKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date, amount) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function formatLong(date) {
  return date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

// Sequência atual (ainda conta se o check-in de hoje não foi feito) e a melhor.
export function getStreaks(dateKeys, today = new Date()) {
  const done = new Set(dateKeys);

  let best = 0;
  for (const key of done) {
    const start = fromDateKey(key);
    if (done.has(toDateKey(addDays(start, -1)))) continue;
    let length = 1;
    while (done.has(toDateKey(addDays(start, length)))) length++;
    best = Math.max(best, length);
  }

  let current = 0;
  let cursor = done.has(toDateKey(today)) ? today : addDays(today, -1);
  while (done.has(toDateKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }

  return { current, best };
}
