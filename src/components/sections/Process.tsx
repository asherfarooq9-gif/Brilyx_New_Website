import { approach } from "@/content/approach"

export function Process() {
  return (
    <section className="sec" data-hour="26 26.6" aria-labelledby="process-title">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="process-title" className="t2" data-lines>
            Small proof first. Big build second.
          </h2>
        </div>
        <ol className="process" data-track>
          {approach.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
