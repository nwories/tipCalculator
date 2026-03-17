let tipPercent = 0;
let splitCount = 1;
let history = [];
let showHistory = false;

const billInput = document.getElementById("bill");
const customTipIn = document.getElementById("customTip");
const tipBtns = document.querySelectorAll(".tip-btn");
const splitCountEl = document.getElementById("splitCount");
const tipAmountEl = document.getElementById("tipAmount");
const totaLAmountEl = document.getElementById("totalAmount");
const perPersonEl = document.getElementById("perPerson");
const saveBtn = document.getElementById("saveBtn");
const resetBtn = document.getElementById("resetBtn");
const historyToggle = document.getElementById("historyToggle");
const historyCountEl = document.getElementById("historyCount");
const calcView = document.getElementById("calcView");
const historyView = document.getElementById("historyView");
const historyList = document.getElementById("historyList");
const clearBtn = document.getElementById("clearBtn");

const fmt = (n) => "$" + parseFloat(n).toFixed(2);

const fmtDate = (ts) => {
  const d = new Date(ts);

  return (
    d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }) +
    " . " +
    d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  );
};

async function loadHistory() {
  try {
    const res = await window.Storage.get("tip-history");
    if (res?.value) history = JSON.parse(res.value);
  } catch (_) {}
  // updateCount();
}

async function saveHistory() {
  try {
    await window.Storage.set("tip-history", JSON.stringify(history));
  } catch (_) {}
  // updateCount();
}

////Calculator  logic

function calc() {
  const bill = parseFloat(billInput.value) || 0;
  const tip = bill * (tipPercent / 100);
  const total = bill + tip;
  const per = total / splitCount;

  tipAmountEl.textContent = fmt(tip);
  totaLAmountEl.textContent = fmt(total);
  perPersonEl.textContent = fmt(per);
}

tipBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    customTipIn.value = "";
    tipPercent = parseInt(btn.dataset.tip);
    tipBtns.forEach((b) => b.classList.toggle("active", b === btn));
    calc();
  });
});

customTipIn.addEventListener("input", () => {
  tipBtns.forEach((b) => b.classList.remove("active"));
  tipPercent = parseFloat(customTipIn.value) || 0;
  calc();
});

billInput.addEventListener("input", calc);

document.getElementById("inc").addEventListener("click", () => {
  splitCount = Math.min(splitCount + 1, 20);
  splitCountEl.textContent = splitCount;
  calc();
});

document.getElementById("dec").addEventListener("click", () => {
  splitCount = Math.max(splitCount - 1, 1);
  splitCountEl.textContent = splitCount;
  calc();
});

historyToggle.addEventListener("click", () => {
  showHistory = !showHistory;

  calcView.classList.toggle("hidden", showHistory);
  historyView.classList.toggle("hidden", !showHistory);

  historyToggle.textContent = showHistory
    ? "🔙 Back"
    : `History (${history.length})`;

  if (showHistory) renderHistory();
});

saveBtn.addEventListener("click", async () => {
  const bill = parseFloat(billInput.value) || 0;
  if (!bill) return;

  const tip = bill * (tipPercent / 100);
  const total = bill + tip;

  const per = total / splitCount;
  const entry = {
    id: Date.now(),
    ts: Date.now(),
    bill,
    tipPct: tipPercent,
    tipAmt: tip,
    total,
    split: splitCount,
    perPerson: per,
  };

  history = [entry, ...history].slice(0, 20);
  await saveHistory();
  saveBtn.textContent = "Saved";
  saveBtn.classList.add("saved");
  setTimeout(() => {
    saveBtn.textContent = "Save to History";
    saveBtn.classList.remove("saved");
  }, 1800);
});

resetBtn.addEventListener("click", () => {
  ((billInput.value = ""),
    (customTipIn.value = ""),
    (tipPercent = 0),
    (splitCount = 1));

  splitCountEl.textContent = 1;
  tipBtns.forEach((b) => b.classList.remove("active"));
  calc();
});

// render history

function renderHistory() { 
  historyList.innerHTML = ''; 
  if (history.length === 0) {
    historyList.innerHTML = '<p>No history yet.</p>';
    return;
  }
  history.forEach((entry) => { 
    const item = document.createElement('li'); 
    item.innerHTML = ` 
      <div> 
        <p>Bill: ${fmt(entry.bill)}</p> 
        <p>Tip (${entry.tipPct}%): ${fmt(entry.tipAmt)}</p> 
        <p>Total: ${fmt(entry.total)} (${entry.split} people)</p> 
        <p>Per person: ${fmt(entry.perPerson)}</p> 
        <small>${fmtDate(entry.ts)}</small> 
        <div style="margin: 10px 0; border-bottom: 1px solid rgba(176, 94, 42, 0.25);"></div>
      </div> 
    `; 
    historyList.appendChild(item); 
  });
  clearBtn.classList.toggle("hidden", history.length === 0);
  if (history.length > 0) {
    historyList.scrollTop = 0;
  } 
}

// clearBtn event listener
clearBtn.addEventListener("click", async () => {
  history = [];
  await saveHistory();
  renderHistory();
});

loadHistory();
calc();
