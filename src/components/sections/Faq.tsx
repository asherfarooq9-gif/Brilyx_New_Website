import { faqs } from "@/content/approach"

export function Faq() {
  return (
    <section className="sec sec-mist" aria-labelledby="faq-title">
      <div className="wrap faq">
        <h2 id="faq-title" className="d2" data-lines>
          Asked before every AI project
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
