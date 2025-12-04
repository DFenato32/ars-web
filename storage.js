function loadHistory() {
  const raw = localStorage.getItem("ARS_HISTORY");
  return raw ? JSON.parse(raw) : [];
}

function saveHistoryItem(item) {
  const history = loadHistory();
  history.unshift(item);
  localStorage.setItem("ARS_HISTORY", JSON.stringify(history));
}

function renderHistory(tableBodyEl) {
  const history = loadHistory();
  tableBodyEl.innerHTML = "";
  history.forEach(h => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${h.datetime}</td>
      <td>${h.match}</td>
      <td>${h.league}</td>
      <td>${h.oddHome}/${h.oddDraw}/${h.oddAway}</td>
      <td>${h.ev}</td>
      <td>${h.arsScore}</td>
      <td>${h.stake}</td>
      <td>${h.decision}</td>
    `;
    tableBodyEl.appendChild(tr);
  });
}
