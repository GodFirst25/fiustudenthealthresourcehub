import type { Resource } from "../types/resource";

type Props = {
  resources: Resource[];
  loading: boolean;
};

const concernAreas = [
  {
    title: "Stress and emotional wellbeing",
    description:
      "Students may ask for support with stress, feeling overwhelmed, relationships, or emotional wellbeing. Counseling and Psychological Services can explain available support options."
  },
  {
    title: "Physical health and preventive care",
    description:
      "Students looking for a check-up, immunizations, or other health services can contact the Student Health Clinics for current services and appointment information."
  },
  {
    title: "Safety and urgent support",
    description:
      "When a student asks for help after a difficult or unsafe experience, offer a private, supportive conversation and connect them with the appropriate FIU support service."
  },
  {
    title: "Wellness and daily needs",
    description:
      "Students can also seek support with wellness goals, nutrition, sleep, and other day-to-day concerns. Ask what kind of help they would like rather than making assumptions."
  }
];

export function FacultyPage({ resources, loading }: Props) {
  return (
    <main className="faculty-page">
      <section className="faculty-intro">
        <span className="section-label">FOR FIU FACULTY & STAFF</span>
        <h1>Helping students find support</h1>
        <p>
          A starting point for connecting students with official FIU health and
          wellness resources.
        </p>
      </section>

      <section className="faculty-section" aria-labelledby="concern-heading">
        <h2 id="concern-heading">Common areas where students may seek help</h2>
        <div className="faculty-concern-grid">
          {concernAreas.map((area) => (
            <article className="faculty-card" key={area.title}>
              <h3>{area.title}</h3>
              <p>{area.description}</p>
            </article>
          ))}
        </div>
        <p className="faculty-disclaimer" role="note">
          This information is general guidance, not a medical assessment or
          diagnosis. Faculty and staff should not try to diagnose a student.
          Encourage students to contact a qualified health professional or an
          appropriate FIU service. For an immediate emergency, call 911.
        </p>
      </section>

      <section className="faculty-section" aria-labelledby="official-links-heading">
        <h2 id="official-links-heading">Official FIU healthcare resources</h2>
        <p>Use these official links to help students find current service information.</p>
        {loading && resources.length === 0 ? (
          <p>Loading resources…</p>
        ) : resources.length === 0 ? (
          <p>No resources are available right now.</p>
        ) : (
          <ul className="faculty-resource-list">
            {resources.map((resource) => (
              <li key={resource.id}>
                <div>
                  <h3>{resource.title}</h3>
                  <p>{resource.blurb}</p>
                </div>
                <a href={resource.website} target="_blank" rel="noopener noreferrer">
                  Visit official website
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
