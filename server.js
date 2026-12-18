import express from "express";
import fs from "node:fs";
import { validateHeaderName } from "node:http";
import path from "node:path";

const app = express();
const PORT = 4000;
const FILE_PATH = path.resolve("data", "dinosaurs.json");

function loadDinosaurs() {
  const contents = fs.readFileSync(FILE_PATH, "utf-8");
  return JSON.parse(contents);
}

function saveDinosaurs(dinosaurs) {
  const json = JSON.stringify(dinosaurs, null, 4);
  fs.writeFileSync(FILE_PATH, json, "utf-8");
}

app.use(express.json());

app.get("/", (req, res) => {
  res.send("YOooO API");
});

app.get("/dinosaurs/statistics", (req, res) => {
  const dinosaurs = loadDinosaurs();
  res.json({ "count of dinosaurs": dinosaurs.length });
});

function validateDinosaurId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid dinosaur ID" });
  }
  next();
}

// Route parameters
app.get("/dinosaurs/:id", validateDinosaurId, (req, res) => {
  const id = Number(req.params.id);
  const dinosaurs = loadDinosaurs();
  const dinosaur = dinosaurs.find((s) => s.dinosaur_id === id);
  if (!dinosaur) {
    return res.status(404).json({ error: "Dinosaur not foud" });
  }
  res.json(dinosaur);
});

app.get("/dinosaurs", (req, res) => {
  console.log(req.query);
  const { name, period, diet, min_length, max_length, can_fly } = req.query;
  let dinosaurs = loadDinosaurs();
  console.log(`Fly stat: ${can_fly}`);
  if (name) {
    dinosaurs = dinosaurs.filter(
      (s) => s.name.toLowerCase() === name.toLowerCase(),
    );
  }
  if (period) {
    dinosaurs = dinosaurs.filter(
      (s) => s.period.toLowerCase() === period.toLowerCase(),
    );
  }
  if (diet) {
    dinosaurs = dinosaurs.filter(
      (s) => s.diet.toLowerCase() === diet.toLowerCase(),
    );
  }
  if (min_length) {
    const min = Number(min_length);
    dinosaurs = dinosaurs.filter((s) => s.length_m >= min);
  }
  if (max_length) {
    const max = Number(max_length);
    dinosaurs = dinosaurs.filter((s) => s.length_m <= max);
  }
  if (can_fly) {
    const checkBool = can_fly.toLowerCase() == "false" ? false : true;
    dinosaurs = dinosaurs.filter((s) => s.can_fly === checkBool);
  }
  res.json(dinosaurs);
});

function validateDinosaur(req, res, next){
  const {name, period, diet, length_m, weight_kg, }
}

app.post("/dinosaurs",  (req, res) => {
  const { name, period, diet, length_m, weight_kg, discovery_year, can_fly } =
    req.body ?? {};
  const dinosaurs = loadDinosaurs();
  const dinosaurIds = dinosaurs.map((s) => s.dinosaur_id);
  const nexId = Math.max(...dinosaurIds) + 1;
  const newDinosaur = {
    dinosaur_id: nexId,
    name: name.trim(),
    period: period.trim(),
    diet: diet.trim(),
    length_m: length_m,
    weight_kg: weight_kg,
    discovery_year: discovery_year,
    can_fly: can_fly,
  };
  dinosaurs.push(newDinosaur);
  saveDinosaurs(dinosaurs);
  res.status(201).json(newDinosaur);
});

app.patch("/dinosaurs/:id", validateDinosaurId, (req, res) => {
  const id = Number(req.params.id);
  const dinosaurs = loadDinosaurs();
  const dinosaur = dinosaurs.find((s) => s.dinosaur_id === id);
  if (!dinosaur) {
    return res.status(404).json({ error: "Dinosaur not found" });
  }
  const { name, period, diet, length_m, weight_kg, discovery_year, can_fly } =
    req.body ?? {};
  if (
    name === undefined &&
    period === undefined &&
    diet === undefined &&
    length_m === undefined &&
    weight_kg === undefined &&
    discovery_year === undefined &&
    can_fly === undefined
  ) {
    return res.status(400).json({ error: "No valid fields provided" });
  }

  if (name !== undefined && (typeof name !== "string" || name.trim() === "")) {
    return res.status(400).json({ error: "Invalid name" });
  }
  if (
    period !== undefined &&
    (typeof period !== "string" || period.trim() === "")
  ) {
    return res.status(400).json({ error: "Invalid period" });
  }
  if (diet !== undefined && (typeof diet !== "string" || diet.trim() === "")) {
    return res.status(400).json({ error: "Invalid diet" });
  }
  if (length_m !== undefined && !Number.isInteger(length_m)) {
    return res.status(400).json({ error: "Invalid length" });
  }
  if (weight_kg !== undefined && !Number.isInteger(weight_kg)) {
    return res.status(400).json({ error: "Invalid weight" });
  }
  if (discovery_year !== undefined && !Number.isInteger(discovery_year)) {
    return res.status(400).json({ error: "Invalid discovery year" });
  }
  if (can_fly !== undefined && (!can_fly) instanceof Boolean) {
    return res.status(400).json({ error: "Invalid boolean" });
  }
  if (name !== undefined) dinosaur.name = name.trim();
  if (period !== undefined) dinosaur.period = period.trim();
  if (diet !== undefined) dinosaur.diet = diet.trim();
  if (length_m !== undefined) dinosaur.length_m = length_m;
  if (weight_kg !== undefined) dinosaur.weight_kg = weight_kg;
  if (discovery_year !== undefined) dinosaur.discovery_year = discovery_year;
  if (can_fly !== undefined) dinosaur.can_fly = can_fly;
  saveDinosaurs(dinosaurs);
  res.json(dinosaur);
});

app.delete("/dinosaurs/:id", validateDinosaurId, (req, res) => {
  const id = Number(req.params.id);
  const dinosaurs = loadDinosaurs();
  const index = dinosaurs.findIndex((s) => s.dinosaur_id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Dinosaur not found" });
  }
  const deletedDinosaur = dinosaurs.splice(index, 1)[0];
  saveDinosaurs(dinosaurs);
  res.json({
    message: "Dinosaur deleted successfully",
    dinosaur: deletedDinosaur,
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
