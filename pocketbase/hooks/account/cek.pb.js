routerAdd("GET", "/api/cek/trust", (e) => {
  const adminEmail = $os.getenv("CULINEAR_ADMIN_EMAIL");
  const admin = !!adminEmail && e.auth.getString("email").toLowerCase() === adminEmail.toLowerCase();
  e.response.header().set("X-Culinear-Trust", admin ? "admin" : "user");
  e.response.header().set("X-Culinear-Uid", e.auth.id);
  return e.json(200, { id: e.auth.id, admin: admin });
}, $apis.requireAuth("users"));

onRecordCreateRequest((e) => {
  const adminEmail = $os.getenv("CULINEAR_ADMIN_EMAIL");
  if (adminEmail && e.record.getString("email").toLowerCase() === adminEmail.toLowerCase()) {
    throw new BadRequestError("Email ini tidak bisa dipakai untuk mendaftar.");
  }
  e.next();
}, "users");

onBootstrap((e) => {
  e.next();
  const adminEmail = $os.getenv("CULINEAR_ADMIN_EMAIL");
  const adminPassword = $os.getenv("CULINEAR_ADMIN_PASSWORD");
  if (adminEmail && adminPassword) {
    let exists = true;
    try {
      e.app.findAuthRecordByEmail("users", adminEmail);
    } catch (err) {
      exists = false;
    }
    if (!exists) {
      const users = e.app.findCollectionByNameOrId("users");
      const admin = new Record(users);
      admin.setEmail(adminEmail);
      admin.setPassword(adminPassword);
      admin.setVerified(true);
      admin.set("name", "Admin");
      e.app.save(admin);
    }
  }
});
