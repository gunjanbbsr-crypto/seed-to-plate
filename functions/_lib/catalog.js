// The list of journeys the AI is allowed to choose from.
// When you add a journey file in public/journeys/, add it here too
// (same id, same ending keys). `npm run check` verifies they match.

export const CATALOG = {
  rice: {
    hint: "rice grain: plain rice, biryani, pulao, khichdi, dosa, idli, appam, poha (flattened rice), rice flakes",
    endings: ["dosa", "idli", "poha", "rice"],
  },
  wheat: {
    hint: "wheat flour (atta, maida, sooji/semolina): roti, chapati, paratha, puri, naan, pasta, noodles, bread, toast, sandwich, pizza, upma",
    endings: ["roti", "pasta", "bread"],
  },
  milk: {
    hint: "milk and dairy as the MAIN part: a glass of milk, curd, dahi, yogurt, lassi, paneer dishes, chai, milky tea, kheer",
    endings: ["curd", "paneer", "chai", "milk"],
  },
};

export const INGREDIENTS = Object.keys(CATALOG);

export const ALL_ENDINGS = [
  ...new Set(Object.values(CATALOG).flatMap((c) => c.endings)),
  "default",
];

// The journey shown when we don't recognise the dish.
export const FALLBACK = "water";
