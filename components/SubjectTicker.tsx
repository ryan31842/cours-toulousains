const SUBJECTS = [
  "Mathématiques",
  "Physique-Chimie",
  "Français",
  "Anglais",
  "SVT",
  "Espagnol",
  "Histoire-Géographie",
  "Aide aux devoirs",
];

/** Bandeau défilant de matières, décoratif. */
export default function SubjectTicker() {
  return (
    <div className="subject-ticker" aria-hidden="true">
      <div className="subject-ticker-track">
        {[0, 1].map((copy) => (
          <div className="subject-ticker-group" key={copy}>
            {SUBJECTS.map((subject) => (
              <span className="subject-ticker-item" key={subject}>
                {subject}
                <span className="subject-ticker-star">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
