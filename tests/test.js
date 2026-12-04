const assert = require("assert");
const fs = require("fs");
 
// Fake browser objects so app.js can load in Node.js
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const fakeEl = new Proxy(function () {}, {
  get: (t, p) => (p === "value" ? "" : fakeEl),
  apply: () => fakeEl,
  set: () => true,
});
global.document = {
  getElementById: () => fakeEl,
  querySelector: () => fakeEl,
  querySelectorAll: () => [],
  addEventListener: () => {},
  createElement: () => fakeEl,
};
global.window = global;
 
const app = require("../app.js");
 
// 1. Required files exist
["index.html", "style.css", "app.js"].forEach(f =>
  assert.ok(fs.existsSync(f), f + " is missing"));
 
// 2. Dashboard table exists in the HTML
const html = fs.readFileSync("index.html", "utf8");
assert.ok(html.includes("<table"), "dashboard table missing");
 
// 3. Rating rules (1 to 5 only)
assert.ok(Object.keys(app.validateFeedback({ name: "A", service: "S", rating: 6, category: "Complaint", comments: "x" })).length > 0);
assert.ok(Object.keys(app.validateFeedback({ name: "A", service: "S", rating: 0, category: "Complaint", comments: "x" })).length > 0);
 
// 4. Average calculation
assert.strictEqual(app.calculateAverage([{ rating: 4 }, { rating: 2 }]), 99);
 
// 5. Rating distribution and satisfaction rate (v1.1)
const dist = app.getRatingDistribution([{ rating: 5 }, { rating: 5 }, { rating: 3 }]);
assert.strictEqual(dist[5], 2);
assert.strictEqual(dist[3], 1);
assert.strictEqual(
  app.calculateSatisfactionRate([{ rating: 5 }, { rating: 4 }, { rating: 2 }, { rating: 1 }]),
  50
);
 
// 6. Unique ID generation
assert.strictEqual(app.generateId([{ id: "FB-1001" }]), "FB-1002");
 
// 7. Filtering by rating
const sample = [
  { rating: 5, category: "Complaint", status: "New" },
  { rating: 3, category: "Suggestion", status: "Closed" }
];
assert.strictEqual(app.filterFeedback(sample, { rating: 5 }).length, 1);
assert.strictEqual(app.filterFeedback(sample, { status: "Closed" }).length, 1);
 
console.log("All tests passed");

