import { loadDinosaurs } from "../server.js";
function validateDinosaur(req, res, next) {
  const { name, period, diet, length_m, weight_kg, discovery_year, can_fly } =
    req.body ?? {};

  if (
    (name && name.trim() !== "") &&
    (period === "Triassic" ||
      period === "Jurassic" ||
      period === "Cretaceous") &&
    (diet === "Carnivore" || diet === "Herbivore" || diet === "Omnivore") &&
    length_m > 0 &&
    weight_kg > 0 &&
    discovery_year >= 1800 &&
    discovery_year <= 2026 &&
    (can_fly === false || can_fly === true)
  ) {
    next();
  } else {
    res
      .status(404)
      .json({ error: "Dinosaur doesn't meet all of the requirements" });
  }
}

function validateDinosaurUpdate(req, res, next) {
  const id = Number(req.params.id);
  const dinosaurs = loadDinosaurs();
  const dinosaur = dinosaurs.find((s) => s.dinosaur_id === id);
  if (!dinosaur) {
    return res.status(404).json({ error: "Dinosaur not foud" });
  }
  const allowedProperties = [
    "name",
    "period",
    "diet",
    "length_m",
    "weight_kg",
    "discovery_year",
    "can_fly",
  ];
  const extra = Object.keys(req.body).find(
    (key) => !allowedProperties.includes(key),
  );
  if (req.body?.constructor !== Object) {
    return res.status(400).json({ error: "Not an object" });
  }
  if (extra !== undefined) {
    return res.status(400).json({ error: `Unknown property ${extra}` });
  }

  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "Provide at least one property" });
  }
  next();
}

export { validateDinosaur, validateDinosaurUpdate };
