// All prices in the library are in Canadian dollars
export const CURRENCY = 'CAD'

const formatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: CURRENCY })

// e.g. 25 -> "$25.00 CAD"; the code is spelled out so "$" isn't mistaken for US dollars
export function formatPrice(amount: number) {
  return `${formatter.format(amount)} ${CURRENCY}`
}
