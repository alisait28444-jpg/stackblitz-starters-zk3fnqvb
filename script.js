import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://sqgwmsgeubmhnbklyawf.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNxZ3dtc2dldWJtaG5ia2x5YXdmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4MDI1MjksImV4cCI6MjA5OTM3ODUyOX0.FeXmq72US4FAZnBU-0sB8QQnk_-IkZQGkFSFAOoOBz4";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const form = document.getElementById("quoteForm");
const submitBtn = document.getElementById("submitBtn");
const formMsg = document.getElementById("formMsg");

function showMsg(text, type) {
  formMsg.textContent = text;
  formMsg.className = `form-msg ${type}`;
  formMsg.hidden = false;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formMsg.hidden = true;

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const event_date = document.getElementById("date").value;
  const guest_count = parseInt(document.getElementById("guests").value, 10);
  const notes = document.getElementById("details").value.trim();

  const { error } = await supabase.from("inquiries").insert({
    name,
    phone,
    event_date,
    guest_count,
    notes,
  });

  submitBtn.disabled = false;
  submitBtn.textContent = "Check Availability & Get Quote";

  if (error) {
    console.error(error);
    showMsg("Could not send your request. Please try again.", "error");
    return;
  }

  showMsg(`Thank you, ${name}! Your inquiry has been sent. We'll be in touch shortly.`, "success");
  form.reset();
});
