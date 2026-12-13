migrate((app) => {
  const users = app.findCollectionByNameOrId("users");
  users.fields.removeByName("peran");
  users.fields.add(new JSONField({ name: "avatar_config", maxSize: 2000 }));
  users.updateRule = "id = @request.auth.id && @request.body.email:isset = false && @request.body.verified:isset = false";
  app.save(users);

  const anggota = app.findCollectionByNameOrId("anggota");
  anggota.fields.getByName("persona").values = ["umum", "balita", "lansia", "disabilitas"];
  app.save(anggota);
  app.db().newQuery("UPDATE anggota SET persona = 'disabilitas' WHERE persona = 'kursi_roda'").execute();

  return app.importCollections([
    {
      id: "pbc_culifavori1",
      name: "favorit",
      type: "base",
      listRule: "user = @request.auth.id",
      viewRule: "user = @request.auth.id",
      createRule: "@request.auth.id != '' && @request.body.user = @request.auth.id",
      updateRule: null,
      deleteRule: "user = @request.auth.id",
      fields: [
        { name: "user", type: "relation", required: true, maxSelect: 1, cascadeDelete: true, collectionId: users.id },
        { name: "tempat_id", type: "text", required: true, max: 15 },
        { name: "created", type: "autodate", onCreate: true, onUpdate: false },
        { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_favorit_user_tempat ON favorit (user, tempat_id)"],
    },
    {
      id: "pbc_culistempel",
      name: "stempel",
      type: "base",
      listRule: "user = @request.auth.id",
      viewRule: "user = @request.auth.id",
      createRule: "@request.auth.id != '' && @request.body.user = @request.auth.id",
      updateRule: null,
      deleteRule: "user = @request.auth.id",
      fields: [
        { name: "user", type: "relation", required: true, maxSelect: 1, cascadeDelete: true, collectionId: users.id },
        { name: "tempat_id", type: "text", required: true, max: 15 },
        { name: "tempat_nama", type: "text", required: true, max: 150 },
        { name: "foto", type: "file", required: true, maxSelect: 1, maxSize: 8388608, mimeTypes: ["image/jpeg", "image/png", "image/webp"], thumbs: ["320x320"] },
        { name: "created", type: "autodate", onCreate: true, onUpdate: false },
        { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_stempel_user_tempat ON stempel (user, tempat_id)"],
    },
  ], false);
}, (app) => {});
