import { useState, type FormEvent } from "react";
import type { IconName, Resource } from "../types/resource";

type ResourceDraft = {
  title: string;
  type: string;
  category: string;
  blurb: string;
  location: string;
  hours: string;
  availability: string;
  icon: IconName;
  tint: Resource["tint"];
  services: string;
  website: string;
  phone: string;
  keywords: string;
  audience: string;
  lastReviewed: string;
  isActive: boolean;
};

type ResourceIssue = {
  id: string;
  resourceId: number;
  resourceTitle: string;
  responsibleDepartment: string;
  description: string;
  departmentContacted: boolean;
  informationCorrected: boolean;
  contactedAt: string | null;
  correctedAt: string | null;
  createdAt: string;
};

const emptyDraft: ResourceDraft = {
  title: "",
  type: "Physical health",
  category: "Physical health",
  blurb: "",
  location: "",
  hours: "",
  availability: "",
  icon: "heart",
  tint: "mint",
  services: "",
  website: "",
  phone: "",
  keywords: "",
  audience: "students",
  lastReviewed: "",
  isActive: true
};

const reviewIntervalMs = 365 * 24 * 60 * 60 * 1000;

function toDraft(resource: Resource): ResourceDraft {
  return {
    title: resource.title,
    type: resource.type,
    category: resource.category,
    blurb: resource.blurb,
    location: resource.location,
    hours: resource.hours ?? "",
    availability: resource.availability ?? "",
    icon: resource.icon,
    tint: resource.tint,
    services: resource.services.join(", "),
    website: resource.website,
    phone: resource.phone,
    keywords: (resource.keywords ?? []).join(", "),
    audience: (resource.audience ?? []).join(", "),
    lastReviewed: resource.lastReviewed ?? "",
    isActive: resource.isActive !== false
  };
}

async function adminRequest<T>(
  apiKey: string,
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
      "x-admin-key": apiKey
    }
  });
  const body = await response.json() as { error?: string };
  if (!response.ok) {
    throw new Error(body.error ?? `Request failed with HTTP ${response.status}.`);
  }
  return body as T;
}

function needsReview(lastReviewed?: string | null) {
  if (!lastReviewed) return true;
  const reviewedAt = Date.parse(`${lastReviewed}T00:00:00Z`);
  return Number.isNaN(reviewedAt) || Date.now() - reviewedAt > reviewIntervalMs;
}

export function AdminPage() {
  const [apiKey, setApiKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [issues, setIssues] = useState<ResourceIssue[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<ResourceDraft>(emptyDraft);
  const [issueResourceId, setIssueResourceId] = useState("");
  const [issueDepartment, setIssueDepartment] = useState("");
  const [issueDescription, setIssueDescription] = useState("");

  async function loadAdminData(key: string) {
    setLoading(true);
    setError(null);
    try {
      const [resourceItems, issueItems] = await Promise.all([
        adminRequest<Resource[]>(key, "/api/admin/resources"),
        adminRequest<ResourceIssue[]>(key, "/api/admin/issues")
      ]);
      setResources(resourceItems);
      setIssues(issueItems);
      setAuthenticated(true);
    } catch (requestError) {
      setAuthenticated(false);
      setError(requestError instanceof Error ? requestError.message : "Unable to load administrator data.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await loadAdminData(apiKey);
  }

  async function handleSaveResource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const resource = {
      ...draft,
      services: draft.services.split(",").map((item) => item.trim()).filter(Boolean),
      keywords: draft.keywords.split(",").map((item) => item.trim()).filter(Boolean),
      audience: draft.audience.split(",").map((item) => item.trim()).filter(Boolean),
      lastReviewed: draft.lastReviewed || null
    };

    try {
      const saved = await adminRequest<Resource>(
        apiKey,
        editingId === null ? "/api/admin/resources" : `/api/admin/resources/${editingId}`,
        {
          method: editingId === null ? "POST" : "PUT",
          body: JSON.stringify(resource)
        }
      );
      setMessage(`${saved.title} was saved.`);
      setDraft(emptyDraft);
      setEditingId(null);
      await loadAdminData(apiKey);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save resource.");
    }
  }

  async function handleCreateIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await adminRequest<ResourceIssue>(apiKey, "/api/admin/issues", {
        method: "POST",
        body: JSON.stringify({
          resourceId: Number(issueResourceId),
          responsibleDepartment: issueDepartment,
          description: issueDescription
        })
      });
      setIssueDepartment("");
      setIssueDescription("");
      setMessage("The outdated-information issue was recorded.");
      await loadAdminData(apiKey);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to record the issue.");
    }
  }

  async function updateIssue(issue: ResourceIssue, changes: {
    departmentContacted?: boolean;
    informationCorrected?: boolean;
  }) {
    setError(null);
    try {
      const updated = await adminRequest<ResourceIssue>(apiKey, `/api/admin/issues/${issue.id}`, {
        method: "PATCH",
        body: JSON.stringify(changes)
      });
      setIssues((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update the issue.");
    }
  }

  return (
    <main className="admin-page">
      <section className="admin-intro">
        <span className="section-label">RESOURCE MANAGEMENT</span>
        <h1>Administrator tools</h1>
        <p>Update resource details, track review dates, and document corrections.</p>
      </section>

      {!authenticated ? (
        <form className="admin-sign-in" onSubmit={handleSignIn}>
          <h2>Administrator access</h2>
          <p>Enter the server-configured admin key. It is used for this session only.</p>
          <label>
            Admin key
            <input
              type="password"
              autoComplete="current-password"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              required
            />
          </label>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Checking access…" : "Continue"}
          </button>
        </form>
      ) : (
        <>
          <section className="admin-section" aria-labelledby="review-heading">
            <div className="admin-section-heading">
              <div>
                <h2 id="review-heading">Resources to review</h2>
                <p>Resources without a review date or last reviewed over 365 days ago are flagged.</p>
              </div>
              <button className="btn btn-secondary" type="button" onClick={() => void loadAdminData(apiKey)}>
                Refresh
              </button>
            </div>
            <ul className="admin-resource-list">
              {resources.map((resource) => (
                <li key={resource.id}>
                  <div>
                    <strong>{resource.title}</strong>
                    <span>{needsReview(resource.lastReviewed) ? "Review needed" : `Last reviewed ${resource.lastReviewed}`}</span>
                  </div>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => {
                      setEditingId(resource.id);
                      setDraft(toDraft(resource));
                      setMessage(null);
                    }}
                  >
                    Edit
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="admin-section" aria-labelledby="resource-form-heading">
            <h2 id="resource-form-heading">{editingId === null ? "Add a resource" : `Edit resource #${editingId}`}</h2>
            <form className="admin-form" onSubmit={handleSaveResource}>
              <label>
                Resource name
                <input required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
              </label>
              <label>
                Type
                <input required value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })} />
              </label>
              <label>
                Category
                <input required value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} />
              </label>
              <label className="admin-form-wide">
                Description
                <textarea required value={draft.blurb} onChange={(event) => setDraft({ ...draft, blurb: event.target.value })} />
              </label>
              <label>
                Location
                <input required value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} />
              </label>
              <label>
                Hours
                <input value={draft.hours} onChange={(event) => setDraft({ ...draft, hours: event.target.value })} />
              </label>
              <label>
                Availability note
                <input value={draft.availability} onChange={(event) => setDraft({ ...draft, availability: event.target.value })} />
              </label>
              <label>
                Phone
                <input required value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} />
              </label>
              <label className="admin-form-wide">
                Official website
                <input type="url" required value={draft.website} onChange={(event) => setDraft({ ...draft, website: event.target.value })} />
              </label>
              <label>
                Services (comma-separated)
                <input value={draft.services} onChange={(event) => setDraft({ ...draft, services: event.target.value })} />
              </label>
              <label>
                Keywords (comma-separated)
                <input value={draft.keywords} onChange={(event) => setDraft({ ...draft, keywords: event.target.value })} />
              </label>
              <label>
                Audience (comma-separated)
                <input value={draft.audience} onChange={(event) => setDraft({ ...draft, audience: event.target.value })} />
              </label>
              <label>
                Last reviewed
                <input type="date" value={draft.lastReviewed} onChange={(event) => setDraft({ ...draft, lastReviewed: event.target.value })} />
              </label>
              <label>
                Icon
                <select value={draft.icon} onChange={(event) => setDraft({ ...draft, icon: event.target.value as IconName })}>
                  {["heart", "chat", "shield", "spark", "calendar", "phone", "location", "user"].map((icon) => (
                    <option key={icon} value={icon}>{icon}</option>
                  ))}
                </select>
              </label>
              <label>
                Card color
                <select value={draft.tint} onChange={(event) => setDraft({ ...draft, tint: event.target.value as Resource["tint"] })}>
                  {["lavender", "mint", "peach", "blue"].map((tint) => (
                    <option key={tint} value={tint}>{tint}</option>
                  ))}
                </select>
              </label>
              <label className="admin-checkbox">
                <input type="checkbox" checked={draft.isActive} onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })} />
                Show in the resource directory
              </label>
              <div className="admin-form-actions admin-form-wide">
                <button className="btn btn-primary" type="submit">
                  {editingId === null ? "Add resource" : "Save changes"}
                </button>
                {editingId !== null && (
                  <button className="btn btn-secondary" type="button" onClick={() => {
                    setEditingId(null);
                    setDraft(emptyDraft);
                  }}>
                    Cancel editing
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="admin-section" aria-labelledby="issue-heading">
            <h2 id="issue-heading">Report outdated information</h2>
            <form className="admin-form" onSubmit={handleCreateIssue}>
              <label>
                Resource
                <select required value={issueResourceId} onChange={(event) => setIssueResourceId(event.target.value)}>
                  <option value="">Select a resource</option>
                  {resources.map((resource) => (
                    <option key={resource.id} value={resource.id}>{resource.title}</option>
                  ))}
                </select>
              </label>
              <label>
                Responsible FIU department
                <input required value={issueDepartment} onChange={(event) => setIssueDepartment(event.target.value)} />
              </label>
              <label className="admin-form-wide">
                Describe the information that needs correction
                <textarea required value={issueDescription} onChange={(event) => setIssueDescription(event.target.value)} />
                <small>Do not include student names or personal health information.</small>
              </label>
              <div className="admin-form-wide">
                <button className="btn btn-primary" type="submit">Record issue</button>
              </div>
            </form>
            <div className="admin-issue-list">
              {issues.length === 0 ? (
                <p>No correction issues have been recorded.</p>
              ) : issues.map((issue) => (
                <article className="admin-issue" key={issue.id}>
                  <h3>{issue.resourceTitle}</h3>
                  <p><strong>Responsible department:</strong> {issue.responsibleDepartment}</p>
                  <p>{issue.description}</p>
                  <label>
                    <input
                      type="checkbox"
                      checked={issue.departmentContacted}
                      onChange={(event) => void updateIssue(issue, { departmentContacted: event.target.checked })}
                    />
                    Department contacted
                  </label>
                  {issue.contactedAt && <small>Contact recorded {new Date(issue.contactedAt).toLocaleDateString()}</small>}
                  <label>
                    <input
                      type="checkbox"
                      checked={issue.informationCorrected}
                      onChange={(event) => void updateIssue(issue, { informationCorrected: event.target.checked })}
                    />
                    Information corrected
                  </label>
                  {issue.correctedAt && <small>Correction recorded {new Date(issue.correctedAt).toLocaleDateString()}</small>}
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {error && <p className="admin-message error" role="alert">{error}</p>}
      {message && <p className="admin-message" role="status">{message}</p>}
      <p className="admin-security-note">
        Use this admin tool only over HTTPS outside local development. The key is not saved in this browser.
      </p>
    </main>
  );
}
