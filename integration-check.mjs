import assert from "node:assert/strict";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:8080";

async function waitForServer() {
  let lastError;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
      lastError = new Error(`Server returned HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Container did not become ready at ${baseUrl}`, { cause: lastError });
}

await waitForServer();

const checks = [
  ["/", "<title>Classly", "text/html"],
  ["/styles.css", ".sidebar", "text/css"],
  ["/app.js", "classly.students.v1", "javascript"],
  ["/student-data.js", "INITIAL_STUDENTS", "javascript"],
];

for (const [path, expectedContent, expectedType] of checks) {
  const response = await fetch(new URL(path, baseUrl));
  assert.equal(response.status, 200, `${path} should return HTTP 200`);
  assert.match(response.headers.get("content-type") || "", new RegExp(expectedType, "i"));
  assert.ok((await response.text()).includes(expectedContent), `${path} should serve the expected app asset`);
  console.log(`PASS ${path}`);
}

const missingAsset = await fetch(new URL("/missing-asset.js", baseUrl));
assert.equal(missingAsset.status, 404, "unknown assets should return HTTP 404");
console.log("PASS missing assets return HTTP 404");
