import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { buildIzinReportExportRows, formatDate, izinReportFileName, mapIzinReportRow } from '../hr'

function todayKey() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
}

export default function IzinReportPage({ token }) {
  const [startDate, setStartDate] = useState(todayKey)
  const [endDate, setEndDate] = useState(todayKey)
  const [rows, setRows] = useState([])
  const [state, setState] = useState('loading')
  const [error, setError] = useState('')
  const rangeError = startDate && endDate && startDate > endDate ? 'Tanggal mulai tidak boleh setelah tanggal selesai' : ''
  const exportExcel = async () => {
    try {
      const XLSX = await import('xlsx')
      const worksheet = XLSX.utils.json_to_sheet(buildIzinReportExportRows(rows))
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Izin')
      XLSX.writeFile(workbook, izinReportFileName(startDate, endDate))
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
    api(`/izin/report?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`, token)
      .then((data) => { if (alive) setRows(Array.isArray(data?.data) ? data.data.map(mapIzinReportRow) : []) })
      .catch((requestError) => { if (alive) { setRows([]); setError(requestError.message || 'Report tidak dapat dimuat.') } })
      .finally(() => { if (alive) setState('ready') })
    return () => { alive = false }
  }, [startDate, endDate, token])

  return <section className="request-page travel-report-page" aria-labelledby="izin-report-title">
    <div className="request-page-heading"><p className="panel-kicker">Izin</p><h1 id="izin-report-title">Report Izin</h1><p>Izin yang telah disetujui.</p></div>
    <section className="dashboard-panel travel-report-panel">
      <label className="travel-report-date">Tanggal mulai izin<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
      <label className="travel-report-date">Tanggal selesai izin<input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
      <button type="button" className="travel-report-export" onClick={exportExcel} disabled={state !== 'ready' || Boolean(error) || Boolean(rangeError) || rows.length === 0}>Export Excel</button>
      {rangeError ? <div className="dashboard-alert" role="alert">{rangeError}</div>
        : state === 'loading' ? <div className="empty-state" role="status">Memuat report…</div>
          : error ? <div className="dashboard-alert" role="alert">{error}</div>
            : rows.length === 0 ? <div className="empty-state">Tidak ada izin yang disetujui pada rentang {formatDate(startDate)}–{formatDate(endDate)}.</div>
              : <div className="travel-report-table-wrap"><table className="travel-report-table"><thead><tr><th>NIP</th><th>Nama</th><th>Departemen</th><th>Jenis Izin</th><th>Mulai</th><th>Selesai</th><th>Alasan</th></tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.nip}-${row.tanggalMulai}-${row.jamMulai}-${index}`}><td data-label="NIP">{row.nip}</td><td data-label="Nama">{row.nama}</td><td data-label="Departemen">{row.departemen || '—'}</td><td data-label="Jenis Izin">{row.jenis}</td><td data-label="Mulai">{formatDate(row.tanggalMulai)} {row.jamMulai}</td><td data-label="Selesai">{formatDate(row.tanggalSelesai)} {row.jamSelesai}</td><td data-label="Alasan">{row.alasan}</td></tr>)}</tbody></table></div>}
    </section>
  </section>
}
