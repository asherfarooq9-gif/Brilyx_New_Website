import { faqs } from "@/content/approach"

export function Faq() {
  return (
    <section className="sec grey" aria-labelledby="faq-title">
      <div className="wrap narrow">
        <div className="sec-head">
          <h2 id="faq-title" className="t2" data-fade>
            Good questions.
          </h2>
        </div>
        <div className="faq" data-fade>
          {faqs.map((item) => (
            <details key={item.q} name="faq">
              <summary>
                {item.q}
                <i className="plus" aria-hidden />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
