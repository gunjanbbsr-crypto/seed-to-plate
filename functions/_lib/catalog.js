// The list of journeys the AI is allowed to choose from.
// When you add a journey file in public/journeys/, add it here too
// (same id, same ending keys). `npm run check` verifies they match.

export const CATALOG = {
  rice: {
    hint: "rice grain: plain or fried rice, sushi, risotto, paella, rice pudding, biryani, pulao, khichdi, pongal, dosa, uttapam, idli, appam, poha (flattened rice); a rice dish mixed with beans, lentils or yogurt is still rice",
    endings: ["dosa", "idli", "poha", "rice"],
  },
  wheat: {
    hint: "wheat flour (whole wheat, white flour, semolina): flatbreads (roti, chapati, paratha, puri, naan, kulcha, bhatura, thepla, pita, flour tortilla) use the roti ending; pasta, noodles, ramen, lasagna, mac and cheese and instant noodles use the pasta ending; bread, toast, sandwich, burger, bagel, croissant and pizza use the bread ending; pancakes, waffles, couscous, dumplings and upma use the default ending",
    endings: ["roti", "pasta", "bread"],
  },
  milk: {
    hint: "milk and dairy as the MAIN part: curd, dahi, yogurt, raita, lassi, chaas and buttermilk use the curd ending; any paneer dish uses the paneer ending; any tea with milk (chai, cutting chai, masala chai, adrak chai) uses the chai ending; a glass of milk, hot chocolate, latte, milkshake, haldi doodh, kheer use the milk ending",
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
