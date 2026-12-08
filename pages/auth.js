// Sign-in and account registration views.
function loginView() {
  document.querySelector("#app").innerHTML =
    `<main class="login-wrap"><section class="login-brand"><div class="brand-inner"><div class="brand-mark">▱</div><h1>ATLAS</h1><p>School Fees Management System</p><div class="brand-tag"><span>● EFFICIENT</span><span>● TRANSPARENT</span><span>● SECURE</span></div></div></section><section class="login-panel"><form class="login-card" id="login-form"><h2>Welcome back</h2><p class="subtle">Sign in to your ATLAS account</p><div class="field"><label for="username">Username</label><input id="username" name="username" placeholder="Enter your username" value="${esc(user)}" required></div><div class="field"><label for="password">Password</label><input id="password" name="password" type="password" placeholder="Enter your password" required></div><button class="btn full">Sign in to ATLAS</button><div class="auth-switch">New to ATLAS? <button type="button" data-auth="signup">Create an account</button></div><div class="demo-note"><b>Empty workspace</b><br>No built-in accounts or sample history. Create an Admin and Treasurer account to test the workflows. After your username and password match, the system loads the role saved on your account. This front-end demo does not provide secure production authentication.</div></form></section></main>`;
  document.querySelector('[data-auth="signup"]').onclick = () => {
    authView = "signup";
    render();
  };
  document.querySelector("#login-form").onsubmit = (e) => {
    e.preventDefault();
    let entered = document.querySelector("#username").value.trim(),
      password = document.querySelector("#password").value;
    let account = db.users.find(
      (x) => x.username.toLowerCase() === entered.toLowerCase(),
    );
    if (!account) {
      toast("Account not found. Create an account first.");
      return;
    }
    if (account.password !== password) {
      toast("Incorrect password.");
      return;
    }
    user = account.username;
    role = account.role;
    try {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ username: user, role }),
      );
    } catch {
      storageFailed = true;
    }
    authView = "login";
    page = document.body.dataset.startPage || "Dashboard";
    render();
  };
}
function signupView() {
  let provinces = [
    "Misamis Oriental",
    "Bukidnon",
    "Agusan del Norte",
    "Lanao del Norte",
    "Misamis Occidental",
    "Camiguin",
  ];
  document.querySelector("#app").innerHTML =
    `<main class="signup-wrap"><section class="signup-card"><div class="signup-heading"><div class="signup-brand"><span class="brand-mark">▱</span><div><strong>ATLAS</strong><small>School Fees Management System</small></div></div><h1>Create an account</h1><p>Register a demo Admin or Treasurer profile.</p></div><form id="signup-form"><div class="signup-grid"><div class="field"><label>First name *</label><input name="firstName" autocomplete="given-name" required placeholder="Enter first name"></div><div class="field"><label>Email address *</label><input name="email" type="email" autocomplete="email" required placeholder="Enter email address"></div><div class="field"><label>Middle name (optional)</label><input name="middleName" autocomplete="additional-name" placeholder="Leave blank if none"></div><div class="field"><label>Contact number *</label><input name="phone" type="tel" inputmode="numeric" pattern="[0-9]*" autocomplete="tel" required placeholder="Digits only"></div><div class="field"><label>Last name *</label><input name="lastName" autocomplete="family-name" required placeholder="Enter last name"></div><div class="field"><label>Province *</label><select name="province" id="province" required><option value="">Select province</option>${provinces.map((x) => `<option>${x}</option>`).join("")}</select></div><div class="field"><label>Date of birth *</label><input name="dob" id="dob" type="date" required max="${new Date().toISOString().slice(0, 10)}"></div><div class="field"><label>Municipality / city *</label><select name="municipality" id="municipality" required disabled><option value="">Select municipality</option></select></div><div class="field"><label>Age</label><input id="age" name="age" readonly placeholder="Auto calculated"></div><div class="field"><label>Barangay *</label><select name="barangay" id="barangay" required disabled><option value="">Select barangay</option></select></div><div class="field"><label>Username *</label><input name="username" autocomplete="username" minlength="3" required placeholder="Create a username"></div><div class="field"><label>Gender *</label><select name="gender" required><option value="">Select gender</option><option>Female</option><option>Male</option><option>Prefer not to say</option></select></div><div class="field"><label>Password *</label><input name="password" type="password" autocomplete="new-password" minlength="6" required placeholder="At least 6 characters"></div><div class="field"><label>System role *</label><select name="role" required><option>Admin</option><option>Treasurer</option></select></div></div><p class="signup-hint">Province choices cover Northern Mindanao and nearby Agusan del Norte. Barangay lists are complete for Villanueva, Jasaan, Tagoloan, and Malitbog; other municipality choices use sample barangays. Do not enter real personal information.</p><button class="btn full">Create demo account</button><div class="auth-switch">Already have an account? <button type="button" data-auth="login">Sign in</button></div><div class="demo-note">Demo only: account details are saved in this browser's local storage. This prototype does not provide secure authentication or protect personal data.</div></form></section></main>`;
  document.querySelector('[data-auth="login"]').onclick = () => {
    authView = "login";
    render();
  };
  let form = document.querySelector("#signup-form"),
    emailInput = form.elements.email,
    phoneInput = form.elements.phone;
  emailInput.addEventListener("blur", () => {
    if (emailInput.value && !emailInput.validity.valid) {
      emailInput.setCustomValidity("Please enter a valid email address.");
      emailInput.reportValidity();
    }
  });
  emailInput.addEventListener("input", () => emailInput.setCustomValidity(""));
  phoneInput.addEventListener("input", () => {
    phoneInput.value = phoneInput.value.replace(/[^0-9]/g, "");
  });
  let province = document.querySelector("#province"),
    municipality = document.querySelector("#municipality"),
    barangay = document.querySelector("#barangay");
  let provinceMap = (names) =>
    Object.fromEntries(
      names.map((name) => [name, BARANGAYS[name] || ["Poblacion"]]),
    );
  let locations = {
    "Misamis Oriental": provinceMap([
      "Alubijid",
      "Balingasag",
      "Balingoan",
      "Binuangan",
      "Claveria",
      "Gitagum",
      "Initao",
      "Jasaan",
      "Kinoguitan",
      "Lagonglong",
      "Laguindingan",
      "Libertad",
      "Lugait",
      "Magsaysay",
      "Manticao",
      "Medina",
      "Naawan",
      "Opol",
      "Salay",
      "Sugbongcogon",
      "Tagoloan",
      "Talisayan",
      "Villanueva",
      "El Salvador City",
      "Gingoog City",
      "Cagayan de Oro City",
    ]),
    Bukidnon: provinceMap([
      "Baungon",
      "Cabanglasan",
      "Damulog",
      "Dangcagan",
      "Don Carlos",
      "Impasug-ong",
      "Kadingilan",
      "Kalilangan",
      "Kibawe",
      "Kitaotao",
      "Lantapan",
      "Libona",
      "Malitbog",
      "Manolo Fortich",
      "Maramag",
      "Pangantucan",
      "Quezon",
      "San Fernando",
      "Sumilao",
      "Talakag",
      "Malaybalay City",
      "Valencia City",
    ]),
    "Agusan del Norte": provinceMap([
      "Buenavista",
      "Carmen",
      "Jabonga",
      "Kitcharao",
      "Las Nieves",
      "Magallanes",
      "Nasipit",
      "Santiago",
      "Tubay",
      "Remedios T. Romualdez",
      "Cabadbaran City",
      "Butuan City",
    ]),
    "Lanao del Norte": provinceMap([
      "Bacolod",
      "Baloi",
      "Baroy",
      "Kapatagan",
      "Sultan Naga Dimaporo",
      "Kauswagan",
      "Kolambugan",
      "Lala",
      "Linamon",
      "Magsaysay",
      "Maigo",
      "Matungao",
      "Munai",
      "Nunungan",
      "Pantao Ragat",
      "Poona Piagapo",
      "Salvador",
      "Sapad",
      "Tagoloan",
      "Tangcal",
      "Tubod",
      "Pantar",
    ]),
    "Misamis Occidental": provinceMap([
      "Aloran",
      "Baliangao",
      "Bonifacio",
      "Calamba",
      "Clarin",
      "Concepcion",
      "Jimenez",
      "Lopez Jaena",
      "Panaon",
      "Plaridel",
      "Sapang Dalaga",
      "Sinacaban",
      "Tudela",
      "Don Victoriano",
      "Oroquieta City",
      "Ozamiz City",
      "Tangub City",
    ]),
    Camiguin: provinceMap([
      "Catarman",
      "Guinsiliban",
      "Mahinog",
      "Mambajao",
      "Sagay",
    ]),
  };
  province.onchange = () => {
    municipality.innerHTML = '<option value="">Select municipality</option>';
    Object.keys(locations[province.value] || {}).forEach((x) =>
      municipality.add(new Option(x, x)),
    );
    municipality.disabled = !province.value;
    barangay.innerHTML = '<option value="">Select barangay</option>';
    barangay.disabled = true;
  };
  municipality.onchange = () => {
    barangay.innerHTML = '<option value="">Select barangay</option>';
    ((locations[province.value] || {})[municipality.value] || []).forEach((x) =>
      barangay.add(new Option(x, x)),
    );
    barangay.disabled = !municipality.value;
  };
  document.querySelector("#dob").onchange = (e) => {
    let d = new Date(e.target.value + "T00:00:00"),
      today = new Date(),
      age = today.getFullYear() - d.getFullYear(),
      m = today.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
    document.querySelector("#age").value =
      Number.isFinite(age) && age >= 0 ? age : "";
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(form));
    if (
      db.users.some(
        (x) => x.username.toLowerCase() === d.username.trim().toLowerCase(),
      )
    ) {
      toast("That username is already registered.");
      return;
    }
    if (
      db.users.some((x) => normalizeEmail(x.email) === normalizeEmail(d.email))
    ) {
      toast("That email address is already registered.");
      return;
    }
    let profile = {
      firstName: d.firstName.trim(),
      middleName: d.middleName.trim(),
      lastName: d.lastName.trim(),
      email: d.email.trim(),
      phone: d.phone.trim(),
      province: d.province,
      municipality: d.municipality,
      barangay: d.barangay,
      dob: d.dob,
      age: Number(d.age),
      gender: d.gender,
      username: d.username.trim(),
      password: d.password,
      role: d.role,
    };
    db.users.push(profile);
    save();
    user = profile.username;
    role = "";
    authView = "login";
    page = "Dashboard";
    render();
    toast("Account created. Sign in with your new username and password.");
  };
}
