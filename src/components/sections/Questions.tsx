type QuestionsProps = { title: string; items: readonly { q: string; a: string }[]; isGrey?: boolean }

export function Questions({ title, items, isGrey = false }: QuestionsProps) {
  return (
    <section className={isGrey ? "sec grey" : "sec"} aria-labelledby="faq-title">
      <div className="wrap narrow">
        <div className="sec-head">
          <h2 id="faq-title" className="t2" data-fade>
            {title}
          </h2>
        </div>
        <div className="faq" data-fade>
          {items.map((item) => (
            <details key={item.q} name="faq">
              <summary>
                <h3>{item.q}</h3>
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
