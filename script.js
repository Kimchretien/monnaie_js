let rates = {};
const API_URL = "https://api.exchangerate.host/latest";

const btn = document.getElementById("convert");
const clearBtn = document.getElementById("clearHistory");
const result = document.getElementById("result");
const historyDiv = document.getElementById("history");
const rateInfo = document.getElementById("rate-info");
let history = JSON.parse(localStorage.getItem("history")) || [];

// Charger les taux réels depuis l'API
async function loadRates() {
  try {
    rateInfo.textContent = "⏳ Chargement des taux en cours...";
    btn.disabled = true;
    const res = await fetch(API_URL);
    const data = await res.json();
    rates = data.rates;
    rateInfo.textContent = "✔️ Taux de change mis à jour (" + data.date + ")";
    btn.disabled = false;
  } catch (error) {
    rateInfo.textContent = "⚠️ Impossible de charger les taux, utilisation des taux par défaut.";
    rates = { EUR: 1, USD: 1.08, GBP: 0.85, BIF: 3100, CDF: 2700, KES: 145, ZAR: 19 };
    btn.disabled = false;
  }
}

// Afficher l'historique
function renderHistory() {
  if (history.length === 0) {
    historyDiv.innerHTML = "<em>Aucune conversion</em>";
    return;
  }
  historyDiv.innerHTML = "<strong>Historique :</strong>" + 
    history.map(h => `<div class="hist-item">${h}</div>`).join("");
}

// Conversion
btn.addEventListener("click", () => {
  const amount = parseFloat(document.getElementById("amount").value);
  const from = document.getElementById("from").value;
  const to = document.getElementById("to").value;

  if (!rates[from] || !rates[to]) {
    alert("Les taux ne sont pas encore chargés. Réessayez dans quelques secondes.");
    return;
  }

  if (isNaN(amount) || amount <= 0) {
    alert("Veuillez entrer un montant valide !");
    return;
  }

  if (from === to) {
    alert("Les devises doivent être différentes !");
    return;
  }

  const converted = (amount / rates[from]) * rates[to];
  result.style.display = "block";
  result.innerHTML = `${amount} ${from} = <strong>${converted.toFixed(2)} ${to}</strong>`;

  // Ajouter à l'historique avec date
  const now = new Date().toLocaleString();
  const entry = `${now} - ${amount} ${from} → ${converted.toFixed(2)} ${to}`;
  history.unshift(entry);
  if (history.length > 10) history.pop(); // garde les 10 dernières conversions
  localStorage.setItem("history", JSON.stringify(history));
  renderHistory();
});

// Effacer l'historique
clearBtn.addEventListener("click", () => {
  if (confirm("Voulez-vous vraiment effacer tout l’historique ?")) {
    history = [];
    localStorage.removeItem("history");
    renderHistory();
  }
});

// Lancer l'appli
loadRates().then(renderHistory);
