import "./commands";

beforeEach(() => {
  indexedDB.deleteDatabase("ovgs-db");
  localStorage.removeItem("ovgs-seed-applied-v1");
});
