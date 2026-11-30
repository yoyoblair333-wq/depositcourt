// Deposit Court web app. Reads the live studionet contract with genlayer-js and runs the whole
// deposit lifecycle with two per-browser burner keys (landlord + tenant; testnet only, no real money).
import { createClient, createAccount, generatePrivateKey } from "genlayer-js";
import { studionet } from "genlayer-js/chains";

export const CONTRACT = "0x197bC656442B3d24A450D8bf1eedCe5ba9089887";
const RPC = "https://studio.genlayer.com/api";
const EXPLORER = "https://explorer-studio.genlayer.com";
const KEYS = { landlord: "depositcourt.landlord.v1", tenant: "depositcourt.tenant.v1" };
const WEI = 10n ** 18n;
const RECEIPT = "https://yoyoblair333-wq.github.io/depositcourt/demo/invoice-1042.html";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plain = (v) => {
  if (v instanceof Map) return Object.fromEntries([...v].map(([k, x]) => [k, plain(x)]));
  if (Array.isArray(v)) return v.map(plain);
  if (typeof v === "bigint") return Number(v) <= Number.MAX_SAFE_INTEGER ? Number(v) : v.toString();
  return v;
};
const gen = (wei) => {
  const w = BigInt(wei || 0);
  const whole = w / WEI, frac = (w % WEI).toString().padStart(18, "0").replace(/0+$/, "").slice(0, 4);
  return frac ? `${whole}.${frac} GEN` : `${whole} GEN`;
};
const toWei = (g) => { const [a, b = ""] = String(g).split("."); return BigInt(a || 0) * WEI + BigInt((b + "0".repeat(18)).slice(0, 18)); };
const short = (a) => (a ? a.slice(0, 6) + "…" + a.slice(-4) : "");

const reader = createClient({ chain: studionet });
const who = {};

function keys() {
  for (const role of ["landlord", "tenant"]) {
    let k = localStorage.getItem(KEYS[role]);
    if (!k) { k = generatePrivateKey(); localStorage.setItem(KEYS[role], k); }
    const account = createAccount(k);
    who[role] = { account, client: createClient({ chain: studionet, account }) };
    $("me_" + role).textContent = account.address;
  }
}

async function read(fn, args = []) {
  return plain(await reader.readContract({ address: CONTRACT, functionName: fn, args }));
}

async function fund(addr) {
  await fetch(RPC, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "sim_fundAccount", params: [addr, 10 * 1e18] }) }).catch(() => {});
}

async function send(role, fn, args, label, value = 0n) {
  const log = $("log");
  if (!who.landlord) keys();
  const { account, client } = who[role];
  log.textContent = `${label}: funding the ${role} test key…`;
  await fund(account.address);
  log.textContent = `${label}: sending…`;
  try {
    const hash = await client.writeContract({ address: CONTRACT, functionName: fn, args, value });
    log.innerHTML = `${esc(label)}: tx <code>${esc(hash)}</code> sent, waiting for validators…`;
    const r = await client.waitForTransactionReceipt({ hash, status: "ACCEPTED", interval: 4000, retries: 200 });
    const res = r?.consensus_data?.leader_receipt?.[0]?.execution_result ?? r?.result_name ?? "";
    const err = r?.consensus_data?.leader_receipt?.[0]?.result?.payload?.readable ?? "";
    log.innerHTML = `${esc(label)}: <a href="${EXPLORER}/tx/${esc(hash)}" target="_blank" rel="noopener">tx</a> accepted (${esc(res)}) ${esc(String(err).slice(0, 200))}`;
  } catch (e) {
    log.textContent = `${label} failed: ${String(e?.message || e).slice(0, 300)}`;
  }
  await refresh();
}

function leaseCard(l) {
  const lines = (l.lines || []).map((ln, i) => {
    const d = (l.decisions || [])[i];
    const det = (l.detail || {})[String(i)];
    const resp = (l.responses || {})[String(i)];
    return `<tr><td>${i}</td><td>${esc(ln.item)}<br><span class="muted">${esc(ln.reason)}</span>
      ${resp ? `<br><span class="muted">tenant: ${esc(resp)}</span>` : ""}</td>
      <td>${gen(ln.amount)}${ln.receipt_url ? `<br><a href="${esc(ln.receipt_url)}" target="_blank" rel="noopener">receipt</a> ${esc(ln.receipt_total)}` : ""}</td>
      <td>${d ? `<span class="pill ${d}">${d}</span>` : "-"}${det ? `<br><span class="muted">${esc(det.class)} · receipt ${esc(det.receipt)}</span>` : ""}</td></tr>`;
  }).join("");
  const due = l.state === "MOVED_OUT" ? `statement due ${esc(l.statement_due)}` :
    l.state === "STATEMENT" || l.state === "DISPUTED" ? `disputes until ${esc(l.dispute_due)}` : "";
  return `<article class="card">
    <h3>#${l.id} · ${esc(l.address_label)} <span class="tag">${esc(l.state)}</span>${l.outcome ? ` <span class="tag">${esc(l.outcome)}</span>` : ""}</h3>
    <dl>
      <dt>Deposit</dt><dd><b class="gold">${gen(l.funded !== "0" ? l.funded : l.deposit)}</b> · receipt needed over ${gen(l.receipt_over)}</dd>
      <dt>Parties</dt><dd>landlord <code>${esc(short(l.landlord))}</code> · tenant <code>${esc(short(l.tenant))}</code></dd>
      <dt>Clock</dt><dd>move-in ${esc(l.move_in)}${l.moved_out_at ? ` · moved out ${esc(l.moved_out_at)}` : ""}<br>${due}</dd>
      ${l.state === "SETTLED" ? `<dt>Result</dt><dd>landlord <b class="gold">${gen(l.to_landlord)}</b> · tenant <b class="ok">${gen(l.to_tenant)}</b></dd>` : ""}
    </dl>
    ${lines ? `<div class="scroll"><table><thead><tr><th>#</th><th>Charge</th><th>Amount</th><th>Decision</th></tr></thead><tbody>${lines}</tbody></table></div>` : ""}
  </article>`;
}

async function refresh() {
  try {
    const [stats, leases] = await Promise.all([read("stats"), read("list_leases")]);
    $("stats").textContent = `${stats.leases} lease(s) · a "day" on this deployment is ${stats.day_seconds} s`;
    $("day").textContent = `${stats.day_seconds} seconds`;
    $("leases").innerHTML = leases.map(leaseCard).join("") || "<p class='muted'>No leases yet.</p>";
  } catch (e) {
    $("stats").textContent = "Could not read the contract: " + String(e?.message || e).slice(0, 200);
  }
}

$("lines").value = JSON.stringify([
  ["Bedroom wall repair", String(toWei("0.9")), "Three holes about 4 inches across in the bedroom drywall, patched and repainted.", RECEIPT, "$1,250.00"],
  ["Repaint living room", String(toWei("0.5")), "Living room walls repainted at move-out.", "", ""],
  ["Unpaid October rent (partial)", String(toWei("0.3")), "October rent was short per the rent ledger.", "", ""],
], null, 1);
$("responses").value = JSON.stringify({ "1": "I lived there 18 months. The paint was faded from normal living, nothing was damaged." }, null, 1);

$("openform").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  if (!who.landlord) keys();
  const f = new FormData(ev.target);
  await send("landlord", "open_lease", [who.tenant.account.address, toWei(f.get("deposit")), f.get("label"), f.get("move_in"),
    Number(f.get("sdays")), Number(f.get("ddays")), toWei(f.get("over")), "No pets."], "open lease");
  const ls = await read("list_leases").catch(() => []);
  if (ls[0]) $("lid").value = ls[0].id;
});

document.addEventListener("click", async (ev) => {
  const b = ev.target.closest("button[data-step]");
  if (!b) return;
  if (!who.landlord) keys();
  const id = Number($("lid").value);
  const step = b.dataset.step;
  if (step === "fund") {
    const l = await read("get_lease", [id]);
    return send("tenant", "fund", [id], `fund lease #${id}`, BigInt(l.deposit));
  }
  if (step === "move_out") return send("tenant", "move_out", [id], `move out #${id}`);
  if (step === "refund_late") return send("tenant", "refund_late", [id], `refund late #${id}`);
  if (step === "post_statement") return send("landlord", "post_statement", [id, $("lines").value], `statement #${id}`);
  if (step === "accept") return send("tenant", "accept", [id], `accept #${id}`);
  if (step === "settle") return send("tenant", "settle", [id], `settle #${id}`);
  if (step === "dispute") return send("tenant", "dispute", [id, $("responses").value], `dispute #${id}`);
  if (step === "judge") return send("tenant", "judge", [id], `judge #${id}`);
  if (step === "withdraw_landlord") return send("landlord", "withdraw", [], "landlord withdraw");
  if (step === "withdraw_tenant") return send("tenant", "withdraw", [], "tenant withdraw");
});

$("keys").addEventListener("click", () => { keys(); refresh(); });
$("addr").innerHTML = `<a href="${EXPLORER}/address/${CONTRACT}" target="_blank" rel="noopener"><code>${CONTRACT}</code></a>`;
if (localStorage.getItem(KEYS.landlord)) keys();
refresh();
setInterval(refresh, 30000);
