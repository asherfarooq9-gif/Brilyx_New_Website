import { faqs } from "@/content/approach"

export function Faq() {
  return (
    <section className="sec" data-hour="27 27.8" aria-labelledby="faq-title">
      <div className="wrap faq">
        <h2 id="faq-title" className="t2" data-lines>
          Questions that keep people up at night
        </h2>
        <div>
          {faqs.map((item) => (
            <details key={item.q} name="faq">
              <summary>
                {item.q}
                <i className="tri" aria-hidden />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
