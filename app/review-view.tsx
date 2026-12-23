import type { ConceptReviews } from "@/lib/review";

/** Claude's review. No scores and no winner, because nobody has been asked yet. */
export function ReviewView({ r }: { r: ConceptReviews }) {
  return (
    <div className="feed review">
      <span className="tag">{r.source === "demo" ? "Demo: made-up review" : "Claude's review"}</span>
      <p className="summary">Nobody has been asked yet, so there are no scores and no winner.</p>
      <div className="concept-cols">
        {r.concepts.map((c) => (
          <div className="concept-col" key={c.id}>
            <div className="concept-col-head">
              <strong>
                {c.id}. {c.name}
              </strong>
            </div>
            <dl>
              <dt>Reads as</dt>
              <dd>{c.readsAs}</dd>
              <dt>Works because</dt>
              <dd>{c.strength}</dd>
              <dt>Biggest risk</dt>
              <dd>{c.risk}</dd>
              <dt>Fix before testing</dt>
              <dd>{c.fix}</dd>
              <dt>Depends on</dt>
              <dd>{c.belief}</dd>
              <dt>Ask people</dt>
              <dd>{c.question}</dd>
              {c.similar.length > 0 && (
                <>
                  <dt>Similar examples</dt>
                  {c.similar.map((s) => (
                    <dd key={s.url}>
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.what}
                      </a>
                      . {s.lesson}
                      {!s.linkSeen && " (Check this link.)"}
                    </dd>
                  ))}
                </>
              )}
            </dl>
          </div>
        ))}
      </div>
      {r.overlap && <p>{r.overlap}</p>}
    </div>
  );
}
