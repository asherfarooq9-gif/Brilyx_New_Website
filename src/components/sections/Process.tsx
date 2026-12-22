import { approach } from "@/content/approach"

export function Process() {
  return (
    <section className="sec" aria-labelledby="process-title">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="process-title" className="t2" data-fade>
            Small proof first. Then the real thing.
          </h2>
        </div>
        <ol className="process">
          {approach.map((step) => (
            <li key={step.title} data-fade>
              <h3 className="t4">{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
