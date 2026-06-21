require("dotenv").config();
const express = require("express");
const path = require("path");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// --- Emission factors (approx. kg CO2) ---
// Transport: kg CO2 per km, scaled to a weekly -> yearly estimate
const TRANSPORT_FACTORS = {
  car: 0.192,
  bus: 0.105,
  train: 0.041,
  bike: 0.0,
  walk: 0.0,
};
// Electricity: kg CO2 per kWh (grid average)
const ELECTRICITY_FACTOR = 0.475;
// Diet: kg CO2 per year by diet type
const DIET_FACTORS = {
  "meat-heavy": 2500,
  average: 1700,
  vegetarian: 1200,
  vegan: 900,
};

function calculate({ transport_mode, km_per_week, electricity_kwh, diet }) {
  const tFactor = TRANSPORT_FACTORS[transport_mode] ?? 0.15;
  // weekly km -> yearly emissions
  const transport_kg = +(tFactor * Number(km_per_week) * 52).toFixed(1);
  // monthly kWh -> yearly emissions
  const electricity_kg = +(ELECTRICITY_FACTOR * Number(electricity_kwh) * 12).toFixed(1);
  const diet_kg = DIET_FACTORS[diet] ?? 1700;
  const total_kg = +(transport_kg + electricity_kg + diet_kg).toFixed(1);
  return { transport_kg, electricity_kg, diet_kg, total_kg };
}

function buildTips(result, input) {
  const tips = [];
  if (["car"].includes(input.transport_mode) && input.km_per_week > 50) {
    tips.push("Swap a couple of car trips a week for the bus, train, or cycling to cut transport emissions sharply.");
  }
  if (result.electricity_kg > 1000) {
    tips.push("Switch to LED bulbs and unplug idle devices — electricity is a big slice of your footprint.");
  }
  if (input.diet === "meat-heavy") {
    tips.push("Try a few meat-free days each week; diet is often the largest single factor.");
  }
  if (result.total_kg < 3000) {
    tips.push("You're already below the global average — keep it up and consider a renewable energy plan.");
  }
  tips.push("Track again next month to see whether your changes are moving the number down.");
  return tips;
}

// Calculate, store, and return result
app.post("/api/calculate", async (req, res) => {
  try {
    const input = req.body;
    const result = calculate(input);
    const tips = buildTips(result, input);

    await pool.query(
      `INSERT INTO footprints
        (transport_mode, km_per_week, electricity_kwh, diet, transport_kg, electricity_kg, diet_kg, total_kg)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.transport_mode,
        input.km_per_week,
        input.electricity_kwh,
        input.diet,
        result.transport_kg,
        result.electricity_kg,
        result.diet_kg,
        result.total_kg,
      ]
    );

    res.json({ ...result, tips });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Calculation failed. Is MySQL running and the DB initialized?" });
  }
});

// Past results history
app.get("/api/history", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, total_kg, transport_kg, electricity_kg, diet_kg, created_at FROM footprints ORDER BY created_at DESC LIMIT 10"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Could not load history." });
  }
});

app.listen(PORT, () => {
  console.log(`Carbon Footprint Tracker running at http://localhost:${PORT}`);
});
