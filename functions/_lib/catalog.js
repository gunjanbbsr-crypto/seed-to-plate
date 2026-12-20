// The list of journeys the AI is allowed to choose from.
// When you add a journey file in public/journeys/, add it here too
// (same id, same ending keys). `npm run check` verifies they match.

export const CATALOG = {
  rice: {
    hint: "rice grain: plain rice, biryani, pulao, khichdi, pongal, dosa, uttapam, idli, appam, poha (flattened rice); a rice dish mixed with curd or dal is still rice",
    endings: ["dosa", "idli", "poha", "rice"],
  },
  wheat: {
    hint: "wheat flour (atta, maida, sooji/semolina): every Indian flatbread (roti, chapati, phulka, paratha, puri, naan, kulcha, bhatura, thepla) uses the roti ending; pasta, noodles and instant noodles like maggi use the pasta ending; bread, toast, sandwich, burger and pizza use the bread ending; upma",
    endings: ["roti", "pasta", "bread"],
  },
  milk: {
    hint: "milk and dairy as the MAIN part: curd, dahi, yogurt, raita, lassi, chaas and buttermilk use the curd ending; any paneer dish uses the paneer ending; any tea with milk (chai, cutting chai, masala chai, adrak chai) uses the chai ending; a glass of milk, haldi doodh, milkshake, kheer use the milk ending",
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
