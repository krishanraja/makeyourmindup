import type { Index, Stock } from '@/lib/hub'
import { price, Spark } from './MarketValues'
import { Percent } from './Story'
import { capital, closeDay, moveClass, moveWords, plainName } from '@/lib/plain-market'

export function MarketTable({ index, stocks, asOf }: {
  index: Index; stocks: [string, Stock][]; asOf: string | null
}) {
  return <section className="market-data" aria-label="Average move and each company">
    <div className="market-summary">
      <div><span className="sc">On average today</span><strong className={moveClass(index.day_pct)}>{capital(moveWords(index.day_pct))}</strong></div>
      <Spark data={index.series} width={180} height={50} />
      <p>This month: {moveWords(index.month_pct)}</p>
    </div>
    <p className="market-date">{closeDay(asOf) ? 'Prices at the ' + closeDay(asOf) + ' close, delayed' : 'No prices yet'}</p>
    <table><caption className="sr">Each company's share price and move</caption><thead><tr>
      <th scope="col">Company</th><th scope="col">Price</th><th scope="col">Today</th><th scope="col">This month</th>
    </tr></thead><tbody>{stocks.map(([symbol, stock]) => <tr key={symbol}>
      <th scope="row">{plainName(stock.name)}<small>{symbol}</small></th><td>{price(stock)}{stock.currency && <small>{stock.currency}</small>}</td>
      <td><Percent value={stock.day_pct} /></td><td><Percent value={stock.month_pct} /></td>
    </tr>)}</tbody></table>
  </section>
}
