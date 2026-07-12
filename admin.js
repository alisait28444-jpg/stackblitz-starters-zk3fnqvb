import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://sqgwmsgeubmhnbklyawf.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNxZ3dtc2dldWJtaG5ia2x5YXdmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4MDI1MjksImV4cCI6MjA5OTM3ODUyOX0.FeXmq72US4FAZnBU-0sB8QQnk_-IkZQGkFSFAOoOBz4";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const container = document.getElementById("ordersContainer");
const refreshBtn = document.getElementById("refreshBtn");
const searchInput = document.getElementById("searchInput");
const modalOverlay = document.getElementById("modalOverlay");
const modalClose = document.getElementById("modalClose");
const cancelBtn = document.getElementById("cancelBtn");
const deleteBtn = document.getElementById("deleteBtn");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const statTotal = document.getElementById("statTotal");
const statGuests = document.getElementById("statGuests");
const statToday = document.getElementById("statToday");

let allOrders = [];
let activeOrderId = null;

function formatDate(ts) {
  if (!ts) return "N/A";
  return new Date(ts).toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
}

function updateStats(orders) {
  const total = orders.length;
  const guests = orders.reduce((sum, o) => sum + (o.guest_count || 0), 0);
  const todayStr = new Date().toISOString().slice(0, 10);
  const today = orders.filter(o => o.created_at && o.created_at.startsWith(todayStr)).length;
  statTotal.textContent = total;
  statGuests.textContent = guests;
  statToday.textContent = today;
}

function renderOrders(orders) {
  if (orders.length === 0) {
    container.innerHTML = `<div class="status-msg">No orders found.</div>`;
    return;
  }
  container.innerHTML = "";
  orders.forEach((order) => {
    const card = document.createElement("div");
    card.className = "order-card";
    card.dataset.id = order.id;
    card.innerHTML = `
      <div class="card-row">
        <span class="label">Customer Name</span>
        <span class="value name-val">${order.name || "N/A"}</span>
      </div>
      <div class="card-row">
        <span class="label">Phone</span>
        <span class="value phone-val"><a href="tel:${order.phone || ""}" onclick="event.stopPropagation()">${order.phone || "N/A"}</a></span>
      </div>
      <div class="card-row">
        <span class="label">Event Date</span>
        <span class="value"><span class="date-val">${order.event_date || "N/A"}</span></span>
      </div>
      <div class="card-row">
        <span class="label">Guests</span>
        <span class="value guests-val">${order.guest_count || 0} Pax</span>
      </div>
      ${order.notes ? `<div class="card-row"><span class="label">Notes</span></div><div class="notes-val">${order.notes}</div>` : ""}
      <div class="card-row" style="margin-top:6px; border-top:1px solid #f5f5f5; padding-top:8px;">
        <span class="label">Received</span>
        <span class="value" style="font-size:0.82rem; color:#aaa;">${formatDate(order.created_at)}</span>
      </div>
    `;
    card.addEventListener("click", () => openModal(order));
    container.appendChild(card);
  });
}

function filterOrders(query) {
  const q = query.toLowerCase();
  if (!q) return allOrders;
  return allOrders.filter(
    (o) =>
      (o.name || "").toLowerCase().includes(q) ||
      (o.phone || "").toLowerCase().includes(q) ||
      (o.notes || "").toLowerCase().includes(q) ||
      (o.event_date || "").toLowerCase().includes(q)
  );
}

async function loadOrders() {
  container.innerHTML = `<div class="status-msg">Fetching live orders...</div>`;
  refreshBtn.disabled = true;
  refreshBtn.textContent = "Loading...";

  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  refreshBtn.disabled = false;
  refreshBtn.textContent = "Refresh";

  if (error) {
    console.error(error);
    container.innerHTML = `<div class="status-msg error">Failed to load orders.<br>Check your connection and try again.</div>`;
    return;
  }

  allOrders = data || [];
  updateStats(allOrders);
  renderOrders(filterOrders(searchInput.value));
}

function openModal(order) {
  activeOrderId = order.id;
  modalTitle.textContent = order.name || "Order Details";
  modalBody.innerHTML = `
    <div class="modal-field">
      <label>Customer Name</label>
      <p>${order.name || "N/A"}</p>
    </div>
    <div class="modal-field">
      <label>Phone Number</label>
      <p><a href="tel:${order.phone || ""}" style="color:#b6923c; font-weight:700; text-decoration:none;">${order.phone || "N/A"}</a></p>
    </div>
    <div class="modal-field">
      <label>Event Date</label>
      <p>${order.event_date || "N/A"}</p>
    </div>
    <div class="modal-field">
      <label>Total Guests</label>
      <p>${order.guest_count || 0} Pax</p>
    </div>
    <div class="modal-field">
      <label>Items / Menu Ordered</label>
      <p>${order.notes || "No custom preferences specified"}</p>
    </div>
    <div class="modal-field">
      <label>Received</label>
      <p>${formatDate(order.created_at)}</p>
    </div>
  `;
  modalOverlay.hidden = false;
}

function closeModal() {
  modalOverlay.hidden = true;
  activeOrderId = null;
}

async function deleteOrder() {
  if (!activeOrderId) return;
  const confirmed = confirm("Delete this order permanently? This cannot be undone.");
  if (!confirmed) return;

  deleteBtn.disabled = true;
  deleteBtn.textContent = "Deleting...";

  const { error } = await supabase.from("inquiries").delete().eq("id", activeOrderId);

  deleteBtn.disabled = false;
  deleteBtn.textContent = "Delete Order";

  if (error) {
    alert("Failed to delete order. Please try again.");
    return;
  }

  closeModal();
  await loadOrders();
}

refreshBtn.addEventListener("click", loadOrders);
modalClose.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
deleteBtn.addEventListener("click", deleteOrder);
modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) closeModal(); });

searchInput.addEventListener("input", () => {
  renderOrders(filterOrders(searchInput.value));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalOverlay.hidden) closeModal();
});

loadOrders();
