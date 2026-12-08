// Account settings page view.
function accountSettingsPage() {
  let a = db.users.find((x) => x.username === user);
  if (!a)
    return `${pageHead("Account settings", "Account details for this demo session.")}<article class="card"><div class="empty">Profile details are unavailable for this account.</div></article>`;
  let rows = [
    [
      "Full name",
      [a.firstName, a.middleName, a.lastName].filter(Boolean).join(" "),
    ],
    ["Username", a.username],
    ["Email", a.email],
    ["Contact number", a.phone],
    ["Role (read-only)", a.role],
    [
      "Address",
      [a.barangay, a.municipality, a.province].filter(Boolean).join(", "),
    ],
    ["Date of birth", a.dob],
    ["Gender", a.gender],
  ];
  return `${pageHead("Account settings", "Your registered ATLAS demo profile.")}<article class="card form-card account-settings-card"><div class="card-head"><h2>Profile details</h2><span class="badge info">${esc(a.role)} · Read-only</span></div><div class="card-body"><div class="form-grid">${rows.map(([k, v]) => `<div class="field"><label>${k}</label><input value="${esc(v || "—")}" readonly></div>`).join("")}</div><div class="account-danger-zone"><div><strong>Delete this account</strong><p>This removes your demo account from this browser.</p></div><button class="btn danger" data-action="delete-account">Delete account</button></div></div></article>`;
}
