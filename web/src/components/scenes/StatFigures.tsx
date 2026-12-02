// The two cited figures from the coaching deck, always at their real value. They used to count up with
// the scroll position, which left a wrong number standing above its own sentence for anyone who
// stopped to read. Only the meter bar under each still moves.
type Stat = { id: string; valueText: string; statement: string; sourceName: string; sourceDate: string };

export function StatFigures({ stats }: { stats: Stat[] }) {
  return (
    <div className="figures">
      {stats.map((s) => {
        const m = /^(\d+(?:\.\d+)?)(.*)$/.exec(s.valueText);
        return (
          <figure key={s.id} className="figure">
            <p className="figure__value" aria-label={s.valueText}>
              {m ? (
                <>
                  <span className="figure__num">{m[1]}</span>
                  <span className="figure__unit">{m[2]}</span>
                </>
              ) : (
                s.valueText
              )}
            </p>
            <div className="figure__meter" aria-hidden="true">
              <span style={{ ["--v" as string]: m ? Math.min(100, Number(m[1])) / 100 : 0 }} />
            </div>
            <blockquote>
              <p>{s.statement}</p>
            </blockquote>
            <figcaption>
              {s.sourceName}
              {s.sourceDate && `, ${s.sourceDate}`}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
