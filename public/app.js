const state = {
  transport_mode: "car",
  km_per_week: 50,
  electricity_kwh: 200,
  diet: "average",
};

// Segmented buttons
document.querySelectorAll(".seg").forEach((seg) => {
  const group = seg.dataset.group;
  seg.querySelectorAll("button").forEach((btn) => {
    btn.onclick = () => {
      seg.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (group === "transport") state.transport_mode = btn.dataset.value;
      if (group === "diet") state.diet = btn.dataset.value;
    };
  });
});

// Sliders
const km = document.getElementById("km");
const kwh = document.getElementById("kwh");
km.oninput = () => {
  state.km_per_week = Number(km.value);
  document.getElementById("kmVal").textContent = `${km.value} km`;
};
kwh.oninput = () => {
  state.electricity_kwh = Number(kwh.value);
  document.getElementById("kwhVal").textContent = `${kwh.value} kWh`;
};

// Calculate
document.getElementById("calcBtn").onclick = async () => {
  try {
    const res = await fetch("/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    if (!res.ok) throw new Error("server");
    const data = await res.json();
    renderResult(data);
  } catch (e) {
    alert("Could not calculate. Make sure MySQL is running and you ran `npm run init-db`.");
  }
};

function renderResult(d) {
  document.getElementById("resultEmpty").classList.add("hidden");
  document.getElementById("resultBody").classList.remove("hidden");

  // Count-up animation on the total
  const totalEl = document.getElementById("totalNum");
  animateNumber(totalEl, d.total_kg);

  // Color shifts with impact level
  const bigNum = document.querySelector(".big-number");
  let color = "var(--signal)";
  let benchmark = "Below the global average of ~4,800 kg — well done.";
  if (d.total_kg > 4800) {
    color = "var(--danger)";
    benchmark = "Above the global average of ~4,800 kg. The tips below can help.";
  } else if (d.total_kg > 3200) {
    color = "var(--warn)";
    benchmark = "Around the global average of ~4,800 kg. Room to trim.";
  }
  bigNum.style.color = color;
  document.getElementById("benchmark").textContent = benchmark;

  // Stacked bar
  const total = d.total_kg || 1;
  document.getElementById("stackBar").innerHTML = `
    <span style="width:${(d.transport_kg / total) * 100}%;background:var(--transport)"></span>
    <span style="width:${(d.electricity_kg / total) * 100}%;background:var(--energy)"></span>
    <span style="width:${(d.diet_kg / total) * 100}%;background:var(--diet)"></span>
  `;
  document.getElementById("legTransport").textContent = `${d.transport_kg} kg`;
  document.getElementById("legEnergy").textContent = `${d.electricity_kg} kg`;
  document.getElementById("legDiet").textContent = `${d.diet_kg} kg`;

  // Tips
  document.getElementById("tips").innerHTML = d.tips
    .map((t) => `<div class="tip">${t}</div>`)
    .join("");
}

function animateNumber(el, target) {
  let current = 0;
  const step = Math.max(1, Math.round(target / 40));
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = current.toLocaleString();
  }, 18);
}
