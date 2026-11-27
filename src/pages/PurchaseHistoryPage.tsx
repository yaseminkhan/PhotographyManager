import { useState } from 'react'
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Download,
} from 'lucide-react'
import { Link } from 'react-router'
import Layout from '../components/Layout'
import { useLibrary } from '../data/library'
import { formatPrice } from '../data/currency'
import './PurchaseHistory.css'

type Purchase = {
  id: number
  date: string
  buyer: string
  email: string
  imageId: string // the sold photo in the library, so the list can show its picture
  image: string // name and collection at the time of sale, used if the photo is later deleted
  collection: string
  amount: number
}

// A purchase with the photo's current name, collection and thumbnail
type PurchaseRow = Purchase & { thumbSrc: string | null }

type DateFilter =
  | 'all'
  | 'today'
  | 'last7'
  | 'thisMonth'
  | 'lastMonth'
  | 'thisYear'
  | 'custom'

type SortField = 'date' | 'buyer' | 'image' | 'amount'

type SortDirection = 'asc' | 'desc'

// Sample sales of photos that are for sale in the sample library, at their listed prices
const samplePurchases: Purchase[] = [
  {
    id: 1,
    date: '2026-10-24',
    buyer: 'Olivia Bennett',
    email: 'olivia.bennett@example.com',
    imageId: '1-img-1',
    image: 'Rhonda',
    collection: 'Spain/Portugal',
    amount: 25.0,
  },
  {
    id: 2,
    date: '2026-10-21',
    buyer: 'James Wilson',
    email: 'james.wilson@example.com',
    imageId: '3-img-1',
    image: 'Glacier',
    collection: 'Patagonia',
    amount: 25.0,
  },
  {
    id: 3,
    date: '2026-10-18',
    buyer: 'Sophia Chen',
    email: 'sophia.chen@example.com',
    imageId: '2-img-5',
    image: 'Skoki 2',
    collection: 'Alberta',
    amount: 45.0,
  },
  {
    id: 4,
    date: '2026-10-12',
    buyer: 'Ethan Parker',
    email: 'ethan.parker@example.com',
    imageId: '1-img-9',
    image: 'Cabo de Roca',
    collection: 'Spain/Portugal',
    amount: 65.0,
  },
  {
    id: 5,
    date: '2026-10-08',
    buyer: 'Isabella Martinez',
    email: 'isabella.martinez@example.com',
    imageId: '3-img-5',
    image: 'Mount Fitz Roy 2',
    collection: 'Patagonia',
    amount: 45.0,
  },
  {
    id: 6,
    date: '2026-09-29',
    buyer: 'Noah Thompson',
    email: 'noah.thompson@example.com',
    imageId: '1-img-5',
    image: 'Montserrat',
    collection: 'Spain/Portugal',
    amount: 45.0,
  },
]

// Format dates using the local timezone.
function toDateString(date: Date) {
  const year = date.getFullYear()

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0')

  const day = String(
    date.getDate()
  ).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Format currency (shared formatter, so amounts read "$85.00 CAD" like prices elsewhere).
const formatCurrency = formatPrice

// Format dates for display.
function formatDate(date: string) {
  return date
}

// Determine the start and end dates for each filter.
function getDateRange(
  filter: DateFilter,
  customStart: string,
  customEnd: string
): { start: string; end: string } {
  const today = new Date()

  const year = today.getFullYear()
  const month = today.getMonth()

  const todayString = toDateString(today)

  switch (filter) {
    case 'today':
      return {
        start: todayString,
        end: todayString,
      }

    case 'last7': {
      const start = new Date(today)
      start.setDate(start.getDate() - 6)

      return {
        start: toDateString(start),
        end: todayString,
      }
    }

    case 'thisMonth':
      return {
        start: toDateString(new Date(year, month, 1)),
        end: toDateString(new Date(year, month + 1, 0)),
      }

    case 'lastMonth':
      return {
        start: toDateString(new Date(year, month - 1, 1)),
        end: toDateString(new Date(year, month, 0)),
      }

    case 'thisYear':
      return {
        start: toDateString(new Date(year, 0, 1)),
        end: toDateString(new Date(year, 11, 31)),
      }

    case 'custom':
      return {
        start: customStart,
        end: customEnd,
      }

    default:
      return {
        start: '',
        end: '',
      }
  }
}

// Escape CSV values.
function escapeCSV(value: string | number) {
  let text = String(value)

  // Prevent text values from being interpreted as spreadsheet formulas.
  if (
    typeof value === 'string' &&
    /^[\s]*[=+\-@]/.test(text)
  ) {
    text = `'${text}`
  }

  return `"${text.replace(/"/g, '""')}"`
}

export default function PurchaseHistoryPage() {
  const { collections } = useLibrary()

  // Match each sale to its photo, so renamed photos show their new name
  const purchases: PurchaseRow[] = samplePurchases.map((purchase) => {
    for (const collection of collections) {
      const image = collection.images.find((img) => img.id === purchase.imageId)
      if (image) {
        return {
          ...purchase,
          image: image.title,
          collection: collection.name,
          thumbSrc: image.thumbSrc || image.src,
        }
      }
    }
    return { ...purchase, thumbSrc: null }
  })

  const [dateFilter, setDateFilter] =
    useState<DateFilter>('all')

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [sortField, setSortField] =
    useState<SortField>('date')

  const [sortDirection, setSortDirection] =
    useState<SortDirection>('desc')

  const dateRange = getDateRange(
    dateFilter,
    startDate,
    endDate
  )

  const invalidDateRange =
    dateFilter === 'custom' &&
    startDate !== '' &&
    endDate !== '' &&
    startDate > endDate

  // ========================================
  // FILTER PURCHASES
  // ========================================

  const filteredPurchases = purchases.filter(
    (purchase) => {
      if (invalidDateRange) return false

      if (
        dateRange.start &&
        purchase.date < dateRange.start
      ) {
        return false
      }

      if (
        dateRange.end &&
        purchase.date > dateRange.end
      ) {
        return false
      }

      return true
    }
  )

  // ========================================
  // SORT PURCHASES
  // ========================================

  const sortedPurchases = [...filteredPurchases].sort(
    (a, b) => {
      let comparison = 0

      if (sortField === 'amount') {
        comparison = a.amount - b.amount
      } else {
        comparison = a[sortField].localeCompare(
          b[sortField]
        )
      }

      return sortDirection === 'asc'
        ? comparison
        : -comparison
    }
  )

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDirection((current) =>
        current === 'asc' ? 'desc' : 'asc'
      )
    } else {
      setSortField(field)

      setSortDirection(
        field === 'date' || field === 'amount'
          ? 'desc'
          : 'asc'
      )
    }
  }

  function renderSortIcon(field: SortField) {
    if (sortField !== field) {
      return (
        <ArrowUpDown
          size={13}
          strokeWidth={1.5}
          className="purchase-sort-inactive"
          aria-hidden="true"
        />
      )
    }

    return sortDirection === 'asc' ? (
      <ArrowUp
        size={14}
        aria-hidden="true"
      />
    ) : (
      <ArrowDown
        size={14}
        aria-hidden="true"
      />
    )
  }

  function getAriaSort(field: SortField) {
    if (sortField !== field) return 'none'

    return sortDirection === 'asc'
      ? 'ascending'
      : 'descending'
  }

  // ========================================
  // SALES STATISTICS
  // ========================================

  const imagesSold = filteredPurchases.length

  const totalSales = filteredPurchases.reduce(
    (total, purchase) => total + purchase.amount,
    0
  )

  // ========================================
  // CLEAR FILTERS
  // ========================================

  function clearFilters() {
    setDateFilter('all')
    setStartDate('')
    setEndDate('')
  }

  // ========================================
  // EXPORT TRANSACTIONS
  // ========================================

  function exportCSV() {
    const headers = [
      'Date',
      'Buyer',
      'Email',
      'Image',
      'Collection',
      'Amount (CAD)',
    ]

    const rows = sortedPurchases.map((purchase) => [
      purchase.date,
      purchase.buyer,
      purchase.email,
      purchase.image,
      purchase.collection,
      purchase.amount.toFixed(2),
    ])

    const csv = [headers, ...rows]
      .map((row) =>
        row.map(escapeCSV).join(',')
      )
      .join('\r\n')

    const blob = new Blob(
      ['\uFEFF', csv],
      {
        type: 'text/csv;charset=utf-8;',
      }
    )

    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = url
    link.download = `sales-history-${toDateString(
      new Date()
    )}.csv`

    document.body.appendChild(link)

    link.click()
    link.remove()

    setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 1000)
  }

  return (
    <Layout>
      <section className="purchase-history-page">

        {/* Back navigation */}
        <Link
          to="/purchasing"
          className="purchase-history-back"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>BACK TO IMAGES FOR PURCHASE</span>
        </Link>

        {/* Page heading */}
        <header className="purchase-history-header">
          <h1>Sales History</h1>
        </header>

        {/* Sales overview */}
        <div className="purchase-history-summary">

          <div className="purchase-history-stat">
            <span className="purchase-stat-label">
              IMAGES SOLD
            </span>

            <strong className="purchase-stat-value">
              {imagesSold}
            </strong>
          </div>

          <div className="purchase-history-stat">
            <span className="purchase-stat-label">
              TOTAL SALES
            </span>

            <strong className="purchase-stat-value">
              {formatCurrency(totalSales)}
            </strong>
          </div>

        </div>

        {/* Transactions section */}
        <div className="purchase-history-content">

          <div className="purchase-history-toolbar">

            <h2>Transactions</h2>

            <div className="purchase-history-filters">

              {/* Date range selector */}
              <label className="purchase-date-filter">

                <span>DATE RANGE</span>

                <select
                  value={dateFilter}
                  onChange={(event) =>
                    setDateFilter(
                      event.target.value as DateFilter
                    )
                  }
                >
                  <option value="all">
                    All time
                  </option>

                  <option value="today">
                    Today
                  </option>

                  <option value="last7">
                    Last 7 days
                  </option>

                  <option value="thisMonth">
                    This month
                  </option>

                  <option value="lastMonth">
                    Last month
                  </option>

                  <option value="thisYear">
                    This year
                  </option>

                  <option value="custom">
                    Custom date range
                  </option>
                </select>

              </label>

              {dateFilter !== 'all' && (
                <button
                  type="button"
                  className="purchase-clear-filter"
                  onClick={clearFilters}
                >
                  CLEAR
                </button>
              )}

              {/* Export button */}
              <button
                type="button"
                className="purchase-export-button"
                disabled={
                  sortedPurchases.length === 0 ||
                  invalidDateRange
                }
                onClick={exportCSV}
                title="Export displayed transactions as CSV"
              >
                <Download
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

                <span>Export CSV</span>
              </button>

            </div>

          </div>

          {/* Custom date range */}
          {dateFilter === 'custom' && (
            <div className="purchase-custom-range">

              <div className="purchase-custom-range-fields">

                <label className="purchase-date-filter">

                  <span>START DATE</span>

                  <input
                    type="date"
                    value={startDate}
                    aria-invalid={invalidDateRange}
                    aria-describedby={
                      invalidDateRange
                        ? 'purchase-date-error'
                        : undefined
                    }
                    onChange={(event) =>
                      setStartDate(event.target.value)
                    }
                  />

                </label>

                <span
                  className="purchase-date-separator"
                  aria-hidden="true"
                >
                  —
                </span>

                <label className="purchase-date-filter">

                  <span>END DATE</span>

                  <input
                    type="date"
                    value={endDate}
                    aria-invalid={invalidDateRange}
                    aria-describedby={
                      invalidDateRange
                        ? 'purchase-date-error'
                        : undefined
                    }
                    onChange={(event) =>
                      setEndDate(event.target.value)
                    }
                  />

                </label>

              </div>

              {invalidDateRange && (
                <p
                  id="purchase-date-error"
                  className="purchase-date-error"
                  role="alert"
                >
                  The end date must be on or after
                  the start date.
                </p>
              )}

            </div>
          )}

          {/* Purchase history table */}
          <div className="purchase-history-table-wrap">

            <table className="purchase-history-table">

              <thead>
                <tr>

                  <th
                    scope="col"
                    aria-sort={getAriaSort('date')}
                  >
                    <button
                      type="button"
                      className={`purchase-sort-button${
                        sortField === 'date'
                          ? ' active'
                          : ''
                      }`}
                      onClick={() => handleSort('date')}
                    >
                      DATE
                      {renderSortIcon('date')}
                    </button>
                  </th>

                  <th
                    scope="col"
                    aria-sort={getAriaSort('buyer')}
                  >
                    <button
                      type="button"
                      className={`purchase-sort-button${
                        sortField === 'buyer'
                          ? ' active'
                          : ''
                      }`}
                      onClick={() => handleSort('buyer')}
                    >
                      BUYER
                      {renderSortIcon('buyer')}
                    </button>
                  </th>

                  <th
                    scope="col"
                    aria-sort={getAriaSort('image')}
                  >
                    <button
                      type="button"
                      className={`purchase-sort-button${
                        sortField === 'image'
                          ? ' active'
                          : ''
                      }`}
                      onClick={() => handleSort('image')}
                    >
                      IMAGE
                      {renderSortIcon('image')}
                    </button>
                  </th>

                  <th
                    scope="col"
                    aria-sort={getAriaSort('amount')}
                  >
                    <button
                      type="button"
                      className={`purchase-sort-button${
                        sortField === 'amount'
                          ? ' active'
                          : ''
                      }`}
                      onClick={() => handleSort('amount')}
                    >
                      AMOUNT
                      {renderSortIcon('amount')}
                    </button>
                  </th>

                </tr>
              </thead>

              <tbody>

                {sortedPurchases.length > 0 ? (
                  sortedPurchases.map((purchase) => (
                    <tr key={purchase.id}>

                      {/* Date */}
                      <td className="purchase-date">
                        {formatDate(purchase.date)}
                      </td>

                      {/* Buyer */}
                      <td>
                        <div className="purchase-buyer">

                          <span className="purchase-buyer-name">
                            {purchase.buyer}
                          </span>

                          <span className="purchase-buyer-email">
                            {purchase.email}
                          </span>

                        </div>
                      </td>

                      {/* Image */}
                      <td>
                        <div className="purchase-image-cell">

                          {purchase.thumbSrc ? (
                            <img
                              src={purchase.thumbSrc}
                              alt=""
                              className="purchase-image-thumb"
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            // The photo is no longer in the library
                            <span
                              className="purchase-image-thumb purchase-image-missing"
                              title="This photo is no longer in your library"
                              aria-hidden="true"
                            />
                          )}

                          <div className="purchase-image">

                            <span className="purchase-image-name">
                              {purchase.image}
                            </span>

                            <span className="purchase-image-collection">
                              {purchase.collection}
                            </span>

                          </div>

                        </div>
                      </td>

                      {/* Amount */}
                      <td className="purchase-amount">
                        {formatCurrency(purchase.amount)}
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="purchase-history-empty"
                    >

                      <div className="purchase-empty-content">

                        <span>
                          {invalidDateRange
                            ? 'Please select a valid date range.'
                            : 'No purchases found for this date range.'}
                        </span>

                        {dateFilter !== 'all' && (
                          <button
                            type="button"
                            className="purchase-clear-filter"
                            onClick={clearFilters}
                          >
                            VIEW ALL TRANSACTIONS
                          </button>
                        )}

                      </div>

                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

          {/* Transaction count */}
          <div
            className="purchase-history-footer"
            role="status"
          >
            <span>
              Showing {sortedPurchases.length} of{' '}
              {purchases.length} transactions
            </span>
          </div>

        </div>

      </section>
    </Layout>
  )
}