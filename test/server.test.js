import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { ObjectId } from "mongodb";
import { createApp } from "../server.cjs";

const servers = [];

function matchesDocument(document, filter) {
  return Object.entries(filter).every(([key, value]) => {
    if (key === "$or") return value.some((clause) => matchesDocument(document, clause));
    if (value && typeof value === "object" && "$in" in value) {
      return value.$in.includes(document[key]);
    }
    if (value instanceof ObjectId) return document[key]?.equals(value);
    return document[key] === value;
  });
}

function createMemoryCollection(initialDocuments = []) {
  const documents = [...initialDocuments];
  return {
    documents,
    find(filter = {}) {
      const cursor = {
        items: documents.filter((document) => matchesDocument(document, filter)),
        projection: null,
        sort(fields) {
          const [field, direction] = Object.entries(fields)[0];
          this.items.sort((left, right) => {
            if (left[field] === right[field]) return 0;
            return (left[field] < right[field] ? -1 : 1) * direction;
          });
          return this;
        },
        limit(count) {
          this.items = this.items.slice(0, count);
          return this;
        },
        project(fields) {
          this.projection = fields;
          return this;
        },
        async toArray() {
          if (!this.projection) return this.items;
          const included = Object.keys(this.projection).filter((key) => this.projection[key] === 1);
          return this.items.map((item) => Object.fromEntries(
            included.filter((key) => key in item).map((key) => [key, item[key]])
          ));
        }
      };
      return cursor;
    },
    async findOne(filter) {
      return documents.find((document) => matchesDocument(document, filter)) ?? null;
    },
    async insertOne(document) {
      const inserted = { ...document, _id: document._id ?? new ObjectId() };
      documents.push(inserted);
      return { insertedId: inserted._id };
    },
    async updateOne(filter, update) {
      const document = documents.find((item) => matchesDocument(item, filter));
      if (!document) return { matchedCount: 0, modifiedCount: 0 };
      Object.assign(document, update.$set);
      for (const [field, amount] of Object.entries(update.$inc ?? {})) {
        document[field] = (document[field] ?? 0) + amount;
      }
      return { matchedCount: 1, modifiedCount: 1 };
    },
    async updateMany(filter, update) {
      const found = documents.filter((document) => matchesDocument(document, filter));
      for (const document of found) {
        for (const [field, amount] of Object.entries(update.$inc ?? {})) {
          document[field] = (document[field] ?? 0) + amount;
        }
      }
      return { modifiedCount: found.length };
    }
  };
}

function validResourceInput(overrides = {}) {
  return {
    title: "Test health resource",
    type: "Physical health",
    category: "Physical health",
    blurb: "A test description.",
    location: "MMC campus",
    hours: "Check official website",
    availability: "Contact for availability",
    services: ["Appointments"],
    website: "https://example.fiu.edu/",
    phone: "305-555-0100",
    keywords: ["checkup"],
    audience: ["students"],
    lastReviewed: "2026-11-20",
    ...overrides
  };
}

function startTestServer(collection, issuesCollection, adminApiKey) {
  return new Promise((resolve) => {
    const server = createApp(collection, issuesCollection, adminApiKey).listen(0, "127.0.0.1", () => {
      servers.push(server);
      resolve(`http://127.0.0.1:${server.address().port}`);
    });
  });
}

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) => new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      })
    )
  );
});

test("GET /api/resources returns active resource records", async () => {
  const resource = { id: 1, title: "Student Health", isActive: true };
  const collection = {
    find(filter) {
      assert.deepEqual(filter, { isActive: true });
      return {
        sort() { return this; },
        project(fields) {
          this.fields = fields;
          return this;
        },
        async toArray() {
          return [Object.fromEntries(
            Object.keys(this.fields).filter((key) => this.fields[key] === 1 && key in resource)
              .map((key) => [key, resource[key]])
          )];
        }
      };
    }
  };
  const baseUrl = await startTestServer(collection);

  const response = await fetch(`${baseUrl}/api/resources`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), [{ id: 1, title: "Student Health" }]);
});

test("GET /api/health confirms the API is available", async () => {
  const baseUrl = await startTestServer({});

  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    message: "Health Care for FIU API is running."
  });
});

test("GET /api/resources/:id validates IDs and returns active records", async () => {
  const collection = {
    async findOne(filter, options) {
      assert.deepEqual(filter, { id: 4, isActive: true });
      assert.equal(options.projection.isActive, undefined);
      return { id: 4, title: "Healthy Living" };
    }
  };
  const baseUrl = await startTestServer(collection);

  const invalidResponse = await fetch(`${baseUrl}/api/resources/not-an-id`);
  assert.equal(invalidResponse.status, 400);

  const response = await fetch(`${baseUrl}/api/resources/4`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    id: 4,
    title: "Healthy Living"
  });
});

test("GET /api/resources/search filters active resources by category", async () => {
  const collection = {
    find(filter) {
      assert.deepEqual(filter, {
        isActive: true,
        $or: [{ category: "Physical health" }, { type: "Physical health" }]
      });
      return {
        sort() { return this; },
        project() { return this; },
        async toArray() { return []; }
      };
    }
  };
  const baseUrl = await startTestServer(collection);

  const response = await fetch(
    `${baseUrl}/api/resources/search?category=${encodeURIComponent("Physical health")}`
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);
});

test("POST /api/resources/:id/view increments an active resource view count", async () => {
  const collection = {
    async updateOne(filter, update) {
      assert.deepEqual(filter, { id: 4, isActive: true });
      assert.deepEqual(update, { $inc: { viewCount: 1 } });
      return { matchedCount: 1 };
    },
    async findOne(filter, options) {
      assert.deepEqual(filter, { id: 4, isActive: true });
      assert.deepEqual(options.projection, { viewCount: 1, _id: 0 });
      return { viewCount: 6 };
    }
  };
  const baseUrl = await startTestServer(collection);

  const response = await fetch(`${baseUrl}/api/resources/4/view`, { method: "POST" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { viewCount: 6 });
});

test("POST /api/resources/search-count counts matches without accepting search phrases", async () => {
  const collection = {
    async updateMany(filter, update) {
      assert.deepEqual(filter, { id: { $in: [1, 4] }, isActive: true });
      assert.deepEqual(update, { $inc: { searchCount: 1 } });
      return { modifiedCount: 2 };
    }
  };
  const baseUrl = await startTestServer(collection);

  const response = await fetch(`${baseUrl}/api/resources/search-count`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resourceIds: [1, 4, 1] })
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { updatedCount: 2 });
});

test("administrator APIs reject requests without a valid server key", async () => {
  const baseUrl = await startTestServer({}, undefined, "development-test-key");

  const missingKeyResponse = await fetch(`${baseUrl}/api/admin/resources`);
  assert.equal(missingKeyResponse.status, 401);

  const invalidKeyResponse = await fetch(`${baseUrl}/api/admin/resources`, {
    headers: { "x-admin-key": "wrong-key" }
  });
  assert.equal(invalidKeyResponse.status, 401);
});

test("authorized administrators can create and update resources with review dates", async () => {
  const collection = createMemoryCollection();
  const baseUrl = await startTestServer(collection, null, "development-test-key");
  const headers = {
    "Content-Type": "application/json",
    "x-admin-key": "development-test-key"
  };

  const createResponse = await fetch(`${baseUrl}/api/admin/resources`, {
    method: "POST",
    headers,
    body: JSON.stringify(validResourceInput())
  });
  assert.equal(createResponse.status, 201);
  const created = await createResponse.json();
  assert.equal(created.id, 1);
  assert.equal(created.lastReviewed, "2026-11-20");
  assert.equal(created.viewCount, 0);

  const updateResponse = await fetch(`${baseUrl}/api/admin/resources/1`, {
    method: "PUT",
    headers,
    body: JSON.stringify(validResourceInput({
      title: "Updated health resource",
      lastReviewed: "2025-02-31"
    }))
  });
  assert.equal(updateResponse.status, 400);

  const validUpdateResponse = await fetch(`${baseUrl}/api/admin/resources/1`, {
    method: "PUT",
    headers,
    body: JSON.stringify(validResourceInput({
      title: "Updated health resource",
      lastReviewed: "2026-12-01"
    }))
  });
  assert.equal(validUpdateResponse.status, 200);
  assert.equal((await validUpdateResponse.json()).title, "Updated health resource");
  assert.equal(collection.documents[0].lastReviewed, "2026-12-01");
});

test("authorized administrators can record and resolve resource correction issues", async () => {
  const resources = createMemoryCollection([
    { id: 1, title: "Counseling service", isActive: true }
  ]);
  const issues = createMemoryCollection();
  const baseUrl = await startTestServer(resources, issues, "development-test-key");
  const headers = {
    "Content-Type": "application/json",
    "x-admin-key": "development-test-key"
  };

  const createResponse = await fetch(`${baseUrl}/api/admin/issues`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      resourceId: 1,
      responsibleDepartment: "Student Affairs",
      description: "The service hours need confirmation."
    })
  });
  assert.equal(createResponse.status, 201);
  const createdIssue = await createResponse.json();
  assert.equal(createdIssue.departmentContacted, false);

  const updateResponse = await fetch(`${baseUrl}/api/admin/issues/${createdIssue.id}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ departmentContacted: true, informationCorrected: true })
  });
  assert.equal(updateResponse.status, 200);
  const updatedIssue = await updateResponse.json();
  assert.equal(updatedIssue.departmentContacted, true);
  assert.equal(updatedIssue.informationCorrected, true);
  assert.ok(updatedIssue.contactedAt);
  assert.ok(updatedIssue.correctedAt);
});
