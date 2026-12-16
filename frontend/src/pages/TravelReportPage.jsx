import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { buildTravelReportExportRows, canSeeMealAllowance, formatDate, mapTravelReportRow, travelReportFileName } from '../hr'

function todayKey() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
}

export default function TravelReportPage({ token, departID }) {
  const showMeal = canSeeMealAllowance(departID)
  const [startDate, setStartDate] = useState(todayKey)
  const [endDate, setEndDate] = useState(todayKey)
  const [rows, setRows] = useState([])
  const [state, setState] = useState('loading')
  const [error, setError] = useState('')
  const rangeError = startDate && endDate && startDate > endDate ? 'Tanggal mulai tidak boleh setelah tanggal selesai' : ''
  const exportExcel = async () => {
    try {
      const XLSX = await import('xlsx')
      const worksheet = XLSX.utils.json_to_sheet(buildTravelReportExportRows(rows, showMeal))
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Tugas Luar')
      XLSX.writeFile(workbook, travelReportFileName(startDate, endDate))
    } catch (exportError) {
      setError(`Gagal membuat file Excel: ${exportError.message}`)
    }
  }

  useEffect(() => {
    let alive = true
    if (!startDate || !endDate || startDate > endDate) {
      setRows([])
      setState('ready')
      return () => { alive = false }
    }
    setState('loading')
    setError('')
    api(`/travel/report?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`, token)
      .then((data) => { if (alive) setRows(Array.isArray(data?.data) ? data.data.map(mapTravelReportRow) : []) })
      .catch((requestError) => { if (alive) { setRows([]); setError(requestError.message || 'Report tidak dapat dimuat.') } })
      .finally(() => { if (alive) setState('ready') })
    return () => { alive = false }
  }, [startDate, endDate, token])

  return <section className="request-page travel-report-page" aria-labelledby="travel-report-title">
    <div className="request-page-heading"><p className="panel-kicker">Tugas Luar</p><h1 id="travel-report-title">Report Tugas Luar</h1><p>Perjalanan yang telah disetujui dan tercatat berangkat.</p></div>
    <section className="dashboard-panel travel-report-panel">
      <label className="travel-report-date">Tanggal mulai keberangkatan<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
      <label className="travel-report-date">Tanggal selesai keberangkatan<input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
      <button type="button" className="travel-report-export" onClick={exportExcel} disabled={state !== 'ready' || Boolean(error) || Boolean(rangeError) || rows.length === 0}>Export Excel</button>
      {rangeError ? <div className="dashboard-alert" role="alert">{rangeError}</div>
        : state === 'loading' ? <div className="empty-state" role="status">Memuat report…</div>
          : error ? <div className="dashboard-alert" role="alert">{error}</div>
            : rows.length === 0 ? <div className="empty-state">Tidak ada perjalanan yang tercatat berangkat pada rentang {formatDate(startDate)}–{formatDate(endDate)}.</div>
              : <div className="travel-report-table-wrap"><table className="travel-report-table"><thead><tr><th>NIP</th><th>Nama</th><th>Departemen</th><th>Nomor Kendaraan</th><th>Berangkat</th><th>Kembali</th>{showMeal && <th>Uang Makan</th>}</tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.nip}-${row.tanggalBerangkat}-${row.jamBerangkat}-${index}`}><td data-label="NIP">{row.nip}</td><td data-label="Nama">{row.nama}</td><td data-label="Departemen">{row.departemen || '—'}</td><td data-label="Nomor Kendaraan">{row.nomorKendaraan || '—'}</td><td data-label="Berangkat">{formatDate(row.tanggalBerangkat)} {row.jamBerangkat}</td><td data-label="Kembali">{row.tanggalKembali === '—' ? '—' : `${formatDate(row.tanggalKembali)} ${row.jamKembali}`}</td>{showMeal && <td data-label="Uang Makan">{row.uangMakan}</td>}</tr>)}</tbody></table></div>}
    </section>
  </section>
}
