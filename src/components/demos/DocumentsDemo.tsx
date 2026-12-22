"use client"

import { DemoFrame } from "./DemoFrame"
import { useSteps } from "./use-steps"

const ITEMS = [
  { name: "Copper cable, 10 m", quantity: 3, price: 1200 },
  { name: "Distribution board", quantity: 2, price: 4500 },
  { name: "Delivery", quantity: 1, price: 2150 },
] as const
const PRINTED_TOTAL = 14570
const CALCULATED_TOTAL = ITEMS.reduce((sum, item) => sum + item.quantity * item.price, 0)
const money = (value: number) => `Rs\u00a0${value.toLocaleString("en-US")}`

const FIELDS = [
  { name: "Supplier", value: "Margalla Electric Supply" },
  { name: "Invoice", value: "INV-2087" },
  { name: "Date", value: "12 November 2026" },
  { name: "Line items", value: `${ITEMS.length} found, all lines correct` },
] as const

const DELAYS = [400, 1500, 350, 350, 350, 700]

export function DocumentsDemo() {
  const { ref, step, restart, isDone } = useSteps(DELAYS)
  return (
    <DemoFrame frameRef={ref} label="Invoice check" onReplay={restart}>
      <div className="dd-grid">
        <div className="dd-paper" data-scan={step === 1}>
          <p>
            <strong>Margalla Electric Supply</strong>
            <span>INV-2087</span>
          </p>
          <p>12 November 2026</p>
          <table>
            <thead className="sr-only">
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Quantity and price</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item.name}>
                  <td>{item.name}</td>
                  <td>
                    {item.quantity} × {item.price.toLocaleString("en-US")}
                  </td>
                  <td>{(item.quantity * item.price).toLocaleString("en-US")}</td>
                </tr>
              ))}
              <tr data-flag={isDone}>
                <th scope="row" colSpan={2}>
                  Total
                </th>
                <td>{PRINTED_TOTAL.toLocaleString("en-US")}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <dl className="dd-fields">
            {FIELDS.map((field, index) => (
              <div key={field.name} data-on={step > index + 1}>
                <dt>{field.name}</dt>
                <dd>{field.value}</dd>
              </div>
            ))}
          </dl>
          <p className="demo-result demo-flag" data-on={isDone}>
            <strong>Needs a look</strong> The invoice says {money(PRINTED_TOTAL)}. The lines add up to {money(CALCULATED_TOTAL)}.
          </p>
        </div>
      </div>
    </DemoFrame>
  )
}
