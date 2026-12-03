const crypto = require("node:crypto");
const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const RESOURCE_PROJECTION = {
  _id: 0,
  id: 1,
  title: 1,
  type: 1,
  category: 1,
  blurb: 1,
  location: 1,
  hours: 1,
  availability: 1,
  icon: 1,
  tint: 1,
  services: 1,
  website: 1,
  phone: 1,
  keywords: 1,
  audience: 1,
  viewCount: 1,
  searchCount: 1,
  lastReviewed: 1
};
const ADMIN_RESOURCE_PROJECTION = { ...RESOURCE_PROJECTION, isActive: 1 };

const ICONS = new Set([
  "arrow", "calendar", "chat", "chevron", "clock", "heart", "location",
  "menu", "phone", "search", "shield", "spark", "user", "x"
]);
const TINTS = new Set(["lavender", "mint", "peach", "blue"]);

function parseResourceId(value) {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stringArray(value, field, { required = false } = {}) {
  if (value === undefined && !required) return [];
  if (!Array.isArray(value) || value.length > 50) {
    return { error: `${field} must be an array of no more than 50 strings.` };
  }
  const values = value.map((item) => typeof item === "string" ? item.trim() : "");
  if (values.some((item) => !item || item.length > 250)) {
    return { error: `${field} must contain non-empty strings under 250 characters.` };
  }
  return values;
}

function normalizeResource(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "A resource object is required." };
  }

  const requiredStrings = ["title", "type", "category", "blurb", "location", "website", "phone"];
  for (const field of requiredStrings) {
    if (typeof body[field] !== "string" || !body[field].trim() || body[field].trim().length > 1000) {
      return { error: `${field} is required and must be under 1000 characters.` };
    }
  }

  let website;
  try {
    website = new URL(body.website.trim());
  } catch {
    return { error: "website must be a valid HTTP or HTTPS URL." };
  }
  if (website.protocol !== "http:" && website.protocol !== "https:") {
    return { error: "website must be a valid HTTP or HTTPS URL." };
  }

  const services = stringArray(body.services, "services", { required: true });
  if (!Array.isArray(services)) return services;
  const keywords = stringArray(body.keywords, "keywords");
  if (!Array.isArray(keywords)) return keywords;
  const audience = stringArray(body.audience, "audience");
  if (!Array.isArray(audience)) return audience;
  for (const field of ["hours", "availability"]) {
    if (body[field] !== undefined && typeof body[field] !== "string") {
      return { error: `${field} must be a string.` };
    }
  }

  if (body.lastReviewed !== undefined && body.lastReviewed !== null && body.lastReviewed !== "") {
    const reviewedDate = new Date(`${body.lastReviewed}T00:00:00Z`);
    if (
      typeof body.lastReviewed !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.lastReviewed) ||
      Number.isNaN(reviewedDate.getTime()) ||
      reviewedDate.toISOString().slice(0, 10) !== body.lastReviewed ||
      body.lastReviewed > new Date().toISOString().slice(0, 10)
    ) {
      return { error: "lastReviewed must be a valid date in YYYY-MM-DD format." };
    }
  }
  if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
    return { error: "isActive must be a boolean." };
  }

  if (body.icon !== undefined && !ICONS.has(body.icon)) {
    return { error: "icon is not a supported resource icon." };
  }
  if (body.tint !== undefined && !TINTS.has(body.tint)) {
    return { error: "tint is not a supported card color." };
  }
  const icon = body.icon ?? "heart";
  const tint = body.tint ?? "mint";
  return {
    value: {
      title: body.title.trim(),
      type: body.type.trim(),
      category: body.category.trim(),
      blurb: body.blurb.trim(),
      location: body.location.trim(),
      hours: typeof body.hours === "string" ? body.hours.trim() : "",
      availability: typeof body.availability === "string" ? body.availability.trim() : "",
      icon,
      tint,
      services,
      website: website.toString(),
      phone: body.phone.trim(),
      keywords,
      audience,
      lastReviewed: body.lastReviewed || null,
      isActive: body.isActive !== false
    }
  };
}

function createApp(resourcesCollection, issuesCollection, adminApiKey = process.env.ADMIN_API_KEY) {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ message: "Health Care for FIU API is running." });
  });

  app.get("/api/resources", async (_req, res) => {
    try {
      const resources = await resourcesCollection
        .find({ isActive: true })
        .sort({ title: 1 })
        .project(RESOURCE_PROJECTION)
        .toArray();
      res.json(resources);
    } catch (error) {
      console.error("Error retrieving resources:", error.message);
      res.status(500).json({ error: "Unable to retrieve resources." });
    }
  });

  app.get("/api/resources/popular", async (req, res) => {
    try {
      const requestedLimit = Number.parseInt(req.query.limit, 10);
      const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 20) : 3;
      const resources = await resourcesCollection
        .find({ isActive: true })
        .sort({ viewCount: -1, title: 1 })
        .limit(limit)
        .project(RESOURCE_PROJECTION)
        .toArray();
      res.json(resources);
    } catch (error) {
      console.error("Error retrieving popular resources:", error.message);
      res.status(500).json({ error: "Unable to retrieve popular resources." });
    }
  });

  app.post("/api/resources/:id/view", async (req, res) => {
    const id = parseResourceId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Resource ID must be a positive integer." });

    try {
      const result = await resourcesCollection.updateOne(
        { id, isActive: true },
        { $inc: { viewCount: 1 } }
      );
      if (!result.matchedCount) return res.status(404).json({ error: "Resource not found." });

      const resource = await resourcesCollection.findOne(
        { id, isActive: true },
        { projection: { viewCount: 1, _id: 0 } }
      );
      res.json({ viewCount: resource.viewCount });
    } catch (error) {
      console.error("Error recording resource view:", error.message);
      res.status(500).json({ error: "Unable to record resource view." });
    }
  });

  app.post("/api/resources/search-count", async (req, res) => {
    const resourceIds = req.body?.resourceIds;
    if (
      !Array.isArray(resourceIds) ||
      resourceIds.length > 100 ||
      resourceIds.some((id) => !Number.isSafeInteger(id) || id < 1)
    ) {
      return res.status(400).json({ error: "resourceIds must be an array of up to 100 positive integer IDs." });
    }

    try {
      const result = await resourcesCollection.updateMany(
        { id: { $in: [...new Set(resourceIds)] }, isActive: true },
        { $inc: { searchCount: 1 } }
      );
      res.json({ updatedCount: result.modifiedCount });
    } catch (error) {
      console.error("Error recording resource searches:", error.message);
      res.status(500).json({ error: "Unable to record resource searches." });
    }
  });

  app.get("/api/resources/search", async (req, res) => {
    try {
      const clauses = [];
      if (typeof req.query.category === "string" && req.query.category.trim()) {
        const category = req.query.category.trim();
        clauses.push({ $or: [{ category }, { type: category }] });
      }
      if (typeof req.query.q === "string" && req.query.q.trim()) {
        const query = escapeRegex(req.query.q.trim().slice(0, 100));
        clauses.push({
          $or: ["title", "type", "category", "blurb", "location", "services", "keywords"]
            .map((field) => ({ [field]: { $regex: query, $options: "i" } }))
        });
      }

      const filter = { isActive: true };
      if (typeof req.query.type === "string" && req.query.type.trim()) {
        filter.type = req.query.type.trim();
      }
      if (typeof req.query.audience === "string" && req.query.audience.trim()) {
        filter.audience = { $regex: escapeRegex(req.query.audience.trim()), $options: "i" };
      }
      if (clauses.length === 1) Object.assign(filter, clauses[0]);
      if (clauses.length > 1) filter.$and = clauses;

      const resources = await resourcesCollection
        .find(filter)
        .sort({ title: 1 })
        .project(RESOURCE_PROJECTION)
        .toArray();
      res.json(resources);
    } catch (error) {
      console.error("Error searching resources:", error.message);
      res.status(500).json({ error: "Unable to search resources." });
    }
  });

  app.get("/api/resources/keyword", async (req, res) => {
    const keyword = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!keyword) return res.status(400).json({ error: "Please provide a keyword using ?q=" });

    try {
      const resources = await resourcesCollection
        .find({
          isActive: true,
          $or: [
            { keywords: { $regex: escapeRegex(keyword.slice(0, 100)), $options: "i" } },
            { services: { $regex: escapeRegex(keyword.slice(0, 100)), $options: "i" } }
          ]
        })
        .sort({ title: 1 })
        .project(RESOURCE_PROJECTION)
        .toArray();
      res.json(resources);
    } catch (error) {
      console.error("Error searching keywords:", error.message);
      res.status(500).json({ error: "Unable to search resources." });
    }
  });

  app.get("/api/resources/audience", async (req, res) => {
    const audience = typeof req.query.type === "string" ? req.query.type.trim() : "";
    if (!audience) return res.status(400).json({ error: "Please provide an audience using ?type=" });

    try {
      const resources = await resourcesCollection
        .find({ isActive: true, audience: { $regex: escapeRegex(audience), $options: "i" } })
        .sort({ title: 1 })
        .project(RESOURCE_PROJECTION)
        .toArray();
      res.json(resources);
    } catch (error) {
      console.error("Error filtering by audience:", error.message);
      res.status(500).json({ error: "Unable to filter resources." });
    }
  });

  app.get("/api/resources/:id", async (req, res) => {
    const id = parseResourceId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Resource ID must be a positive integer." });

    try {
      const resource = await resourcesCollection.findOne(
        { id, isActive: true },
        { projection: RESOURCE_PROJECTION }
      );
      if (!resource) return res.status(404).json({ error: "Resource not found." });
      res.json(resource);
    } catch (error) {
      console.error("Error retrieving resource:", error.message);
      res.status(500).json({ error: "Unable to retrieve resource." });
    }
  });

  function requireAdmin(req, res, next) {
    if (!adminApiKey) {
      return res.status(503).json({ error: "Administrator access is not configured on the server." });
    }
    const suppliedKey = req.get("x-admin-key");
    if (typeof suppliedKey !== "string") {
      return res.status(401).json({ error: "Administrator authorization is required." });
    }
    const supplied = Buffer.from(suppliedKey);
    const expected = Buffer.from(adminApiKey);
    if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      return res.status(401).json({ error: "Administrator authorization is invalid." });
    }
    next();
  }

  app.use("/api/admin", requireAdmin);

  app.get("/api/admin/resources", async (_req, res) => {
    if (!resourcesCollection) return res.status(503).json({ error: "Resource storage is unavailable." });
    try {
      const resources = await resourcesCollection
        .find({})
        .sort({ title: 1 })
        .project(ADMIN_RESOURCE_PROJECTION)
        .toArray();
      res.json(resources);
    } catch (error) {
      console.error("Error retrieving admin resources:", error.message);
      res.status(500).json({ error: "Unable to retrieve resources." });
    }
  });

  app.post("/api/admin/resources", async (req, res) => {
    if (!resourcesCollection) return res.status(503).json({ error: "Resource storage is unavailable." });
    const normalized = normalizeResource(req.body);
    if (normalized.error) return res.status(400).json({ error: normalized.error });

    try {
      const highest = await resourcesCollection
        .find({})
        .sort({ id: -1 })
        .limit(1)
        .project({ id: 1, _id: 0 })
        .toArray();
      const id = (highest[0]?.id ?? 0) + 1;
      const resource = {
        ...normalized.value,
        id,
        viewCount: 0,
        searchCount: 0
      };
      await resourcesCollection.insertOne(resource);
      res.status(201).json(resource);
    } catch (error) {
      console.error("Error creating resource:", error.message);
      res.status(500).json({ error: "Unable to create resource." });
    }
  });

  app.put("/api/admin/resources/:id", async (req, res) => {
    if (!resourcesCollection) return res.status(503).json({ error: "Resource storage is unavailable." });
    const id = parseResourceId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Resource ID must be a positive integer." });
    const normalized = normalizeResource(req.body);
    if (normalized.error) return res.status(400).json({ error: normalized.error });

    try {
      const result = await resourcesCollection.updateOne(
        { id },
        { $set: normalized.value }
      );
      if (!result.matchedCount) return res.status(404).json({ error: "Resource not found." });
      const resource = await resourcesCollection.findOne(
        { id },
        { projection: ADMIN_RESOURCE_PROJECTION }
      );
      res.json(resource);
    } catch (error) {
      console.error("Error updating resource:", error.message);
      res.status(500).json({ error: "Unable to update resource." });
    }
  });

  app.get("/api/admin/issues", async (_req, res) => {
    if (!issuesCollection) return res.status(503).json({ error: "Issue tracking is unavailable." });
    try {
      const issues = await issuesCollection.find({}).sort({ createdAt: -1 }).toArray();
      res.json(issues.map(({ _id, ...issue }) => ({ id: _id.toString(), ...issue })));
    } catch (error) {
      console.error("Error retrieving resource issues:", error.message);
      res.status(500).json({ error: "Unable to retrieve resource issues." });
    }
  });

  app.post("/api/admin/issues", async (req, res) => {
    if (!issuesCollection || !resourcesCollection) {
      return res.status(503).json({ error: "Issue tracking is unavailable." });
    }
    const resourceId = parseResourceId(String(req.body?.resourceId ?? ""));
    const responsibleDepartment = req.body?.responsibleDepartment;
    const description = req.body?.description;
    if (resourceId === null) return res.status(400).json({ error: "A valid resourceId is required." });
    if (typeof responsibleDepartment !== "string" || !responsibleDepartment.trim() || responsibleDepartment.length > 200) {
      return res.status(400).json({ error: "responsibleDepartment is required and must be under 200 characters." });
    }
    if (typeof description !== "string" || !description.trim() || description.length > 2000) {
      return res.status(400).json({ error: "description is required and must be under 2000 characters." });
    }

    try {
      const resource = await resourcesCollection.findOne({ id: resourceId });
      if (!resource) return res.status(404).json({ error: "Resource not found." });
      const issue = {
        resourceId,
        resourceTitle: resource.title,
        responsibleDepartment: responsibleDepartment.trim(),
        description: description.trim(),
        departmentContacted: false,
        informationCorrected: false,
        contactedAt: null,
        correctedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const result = await issuesCollection.insertOne(issue);
      res.status(201).json({ id: result.insertedId.toString(), ...issue });
    } catch (error) {
      console.error("Error recording resource issue:", error.message);
      res.status(500).json({ error: "Unable to record resource issue." });
    }
  });

  app.patch("/api/admin/issues/:id", async (req, res) => {
    if (!issuesCollection) return res.status(503).json({ error: "Issue tracking is unavailable." });
    if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: "Issue ID is invalid." });
    const { departmentContacted, informationCorrected } = req.body ?? {};
    if (
      (departmentContacted !== undefined && typeof departmentContacted !== "boolean") ||
      (informationCorrected !== undefined && typeof informationCorrected !== "boolean") ||
      (departmentContacted === undefined && informationCorrected === undefined)
    ) {
      return res.status(400).json({ error: "Provide a boolean departmentContacted or informationCorrected value." });
    }

    try {
      const _id = new ObjectId(req.params.id);
      const current = await issuesCollection.findOne({ _id });
      if (!current) return res.status(404).json({ error: "Resource issue not found." });
      const now = new Date().toISOString();
      const updates = { updatedAt: now };
      if (departmentContacted !== undefined) {
        updates.departmentContacted = departmentContacted;
        updates.contactedAt = departmentContacted ? (current.contactedAt || now) : null;
      }
      if (informationCorrected !== undefined) {
        updates.informationCorrected = informationCorrected;
        updates.correctedAt = informationCorrected ? (current.correctedAt || now) : null;
      }
      await issuesCollection.updateOne({ _id }, { $set: updates });
      res.json({ id: _id.toString(), ...current, ...updates });
    } catch (error) {
      console.error("Error updating resource issue:", error.message);
      res.status(500).json({ error: "Unable to update resource issue." });
    }
  });

  app.use(express.static(__dirname));
  return app;
}

async function startServer() {
  require("dotenv").config();
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing from the .env file.");

  const client = new MongoClient(uri);
  await client.connect();
  const database = client.db(process.env.MONGODB_DATABASE || "healthcare_fiu");
  const app = createApp(
    database.collection("resources"),
    database.collection("resourceIssues"),
    process.env.ADMIN_API_KEY
  );
  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => {
    console.log(`Connected to MongoDB successfully!`);
    console.log(`Server is running at http://localhost:${port}`);
  });

  const shutdown = async () => {
    server.close();
    await client.close();
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Unable to start the application:", error.message);
    process.exitCode = 1;
  });
}

module.exports = { createApp };
