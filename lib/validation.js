import {
  MAX_ACTIVITIES,
  MAX_ACTIVITIES_GOAL,
  MAX_DAYS_GOAL,
  MAX_NAME_LENGTH,
  PALETTE,
  isSameName,
  normalizeName,
} from "./activities";

export function validateUsername(username) {
  if (!username || typeof username !== "string") {
    return { valid: false, error: "Username is required" };
  }

  const trimmed = username.trim();
  if (trimmed.length < 3 || trimmed.length > 30) {
    return { valid: false, error: "Username must be between 3 and 30 characters" };
  }

  // Only letters, numbers, hyphens, and underscores
  const usernameRegex = /^[a-zA-Z0-9_-]+$/;
  if (!usernameRegex.test(trimmed)) {
    return {
      valid: false,
      error: "Username can only contain letters, numbers, hyphens, and underscores",
    };
  }

  return { valid: true, username: trimmed };
}

export function validateActivities(input) {
  if (!Array.isArray(input) || input.length > MAX_ACTIVITIES) {
    return { valid: false, error: `Activities must be a list of up to ${MAX_ACTIVITIES} items` };
  }

  const activities = [];
  for (const item of input) {
    const name = typeof item?.name === "string" ? normalizeName(item.name) : "";
    if (!name || name.length > MAX_NAME_LENGTH) {
      return { valid: false, error: `Activity name must have 1 to ${MAX_NAME_LENGTH} characters` };
    }
    if (activities.some((other) => isSameName(other.name, name))) {
      return { valid: false, error: "Activity names must be unique" };
    }
    if (!PALETTE.some((color) => color.id === item.color)) {
      return { valid: false, error: "Invalid activity color" };
    }
    activities.push({
      id: typeof item.id === "string" ? item.id : null,
      name,
      color: item.color,
    });
  }
  return { valid: true, activities };
}

const isGoal = (value, max) =>
  Number.isInteger(value) && value >= 1 && value <= max;

export function validateGoals(input) {
  if (
    !isGoal(input?.days, MAX_DAYS_GOAL) ||
    !isGoal(input?.activities, MAX_ACTIVITIES_GOAL)
  ) {
    return { valid: false, error: "Invalid yearly goals" };
  }

  const byActivity = input.byActivity ?? {};
  if (
    typeof byActivity !== "object" ||
    Array.isArray(byActivity) ||
    !Object.values(byActivity).every((goal) => isGoal(goal, MAX_DAYS_GOAL))
  ) {
    return { valid: false, error: "Invalid activity goals" };
  }

  return {
    valid: true,
    goals: { days: input.days, activities: input.activities, byActivity },
  };
}
