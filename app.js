const API_KEY = "0a7aaff98930d64d3713a641f572a54d";

async function fetchGameData(match) {
  const url = `https://api-football-v1.p.rapidapi.com/v3/fixtures?search=${encodeURIComponent(match)}`;
  const options = {
    method: 'GET',
    headers: {
      'X-RapidAPI-Key': API_KEY,
      'X-RapidAPI-Host': 'api-football-v1.p.rapidapi.com'
    }
  };

  const res = await fetch(url, options);
  const data = await res.json();
  if (!data.response || data.response.length === 0) throw new Error("Jogo não encontrado");

  const fixture = data.response[0];
  return {
    league: fixture.league.name,
    datetime: fixture.fixture.date,
    referee: fixture.fixture.referee || "Não informado",
    oddHome: fixture.odds?.bookmakers?.[0]?.bets?.[0]?.values?.[0]?.odd || "-",
    oddDraw: fixture.odds?.bookmakers?.[0]?.bets?.[0]?.values?.[1]?.odd || "-",
    oddAway: fixture.odds?.bookmakers?.[0]?.bets?.[0]?.values?.[2]?.odd || "-"
  };
}

function calculateEV(odd, pReal = 0.60) {
  const pOdd = 1 / parseFloat(odd);
  const ev = pReal * (parseFloat(odd) - 1) - (1 - pReal);
  const evScore = Math.min(1, ev / 0.30);
  const ars = 0.40 * evScore + 0.20 * 0.7 + 0.20 * 0.65 + 0.20 * (1 - 0.6);
  return { ev, evScore, ars };
}

function fillUI(match, game) {
  document.getElementById("league").textContent = game.league;
  document.getElementById("datetime").textContent = game.datetime;
  document.getElementById("referee").textContent = game.referee;
  document.getElementById("oddHome").textContent = game.oddHome;
  document.getElementById("oddDraw").textContent = game.oddDraw;
  document.getElementById("oddAway").textContent = game.oddAway;

  const calc = calculateEV(game.oddAway);
  document.getElementById("ev").textContent = calc.ev.toFixed(3);
  document.getElementById("evScore").textContent = calc.evScore.toFixed(2);
  document.getElementById("arsScore").textContent = calc.ars.toFixed(2);
  document.getElementById("stake").textContent =
    calc.ars >= 0.85 ? "3–4%" : calc.ars >= 0.76 ? "2–3%" : calc.ars >= 0.65 ? "1–2%" : "0%";
  document.getElementById("decision").textContent =
    (calc.ev > 0 && calc.ars >= 0.65) ? "ENTRA" : "NÃO ENTRA";

  saveHistoryItem({
    datetime: new Date().toLocaleString(),
    match,
    league: game.league,
    oddHome: game.oddHome,
    oddDraw: game.oddDraw,
    oddAway: game.oddAway,
    ev: calc.ev.toFixed(3),
    arsScore: calc.ars.toFixed(2),
    stake: document.getElementById("stake").textContent,
    decision: document.getElementById("decision").textContent
  });
  renderHistory(document.querySelector("#historyTable tbody"));
}

function init() {
  document.getElementById("btnGenerate").addEventListener("click", async () => {
    const match = document.getElementById("match").value;
    try {
      const game = await fetchGameData(match);
      fillUI(match, game);
    } catch (err) {
      alert("Erro: " + err.message);
    }
  });
}

document.addEventListener("DOMContentLoaded", init);
