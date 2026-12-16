export const VEHICLE_OPTIONS = [['PRIVATE', 'Lain Lain'], ['ONLINE', 'PesanOnline'], ['OFFICE', 'Mobil Operasional'], ['MOTOR', 'Motor Operasional']]
export const OPERATIONAL_PLATES = {
  OFFICE: ['B 2405 KRM', 'B 2902 KRL', 'B 2096 KHF', 'B 1456 KIT'],
  MOTOR: ['B 3054 KSS', 'B 3064 KGI'],
}

export function vehicleLabel(value) {
  return VEHICLE_OPTIONS.find(([type]) => type === String(value || '').trim().toUpperCase())?.[1] || String(value || '').trim()
}

export function driverDisplayName(item) {
  const nip = String(item?.driverNIP || '').trim()
  if (!nip || nip === String(item?.nip || '').trim()) return String(item?.nama || '').trim() || nip
  const member = (Array.isArray(item?.members) ? item.members : []).find((value) => String(value?.nip || '').trim() === nip)
  return String(member?.name || nip).trim()
}

export function validateLogin(identifier, password) {
  const errors = {}
  if (!identifier.trim()) errors.identifier = 'NIP wajib diisi'
  if (!password) errors.password = 'Password wajib diisi'
  return errors
}

export function friendlyLoginError(error) {
  if (error?.name === 'AbortError') return 'Waktu permintaan habis. Coba lagi.'
  if (error?.status === 401) return 'NIP atau password salah'
  if (error instanceof TypeError) return 'Server tidak dapat dihubungi. Periksa koneksi Anda.'
  return error?.message || 'Login gagal. Coba lagi.'
}

export function statusLabel(status) {
  const value = String(status || '').toLowerCase()
  if (value === 'approved' || value === 'disetujui') return 'Disetujui'
  if (value === 'rejected' || value === 'ditolak') return 'Ditolak'
  return 'Menunggu'
}

export function statusClass(status) {
  const value = String(status || '').toLowerCase()
  if (value === 'approved' || value === 'disetujui') return 'approved'
  if (value === 'rejected' || value === 'ditolak') return 'rejected'
  return 'pending'
}

export function approvalStatus(statusId) {
  const value = Number(statusId)
  return value === 3 ? 'approved' : value === 4 ? 'rejected' : 'pending'
}

export function filterTravelApprovals(rows, tab = 'pending') {
  const items = Array.isArray(rows) ? rows : []
  return tab === 'all' ? items : items.filter((item) => approvalStatus(item.statusId) === tab)
}

export function buildTravelReportExportRows(rows, includeMeal = false) {
  return rows.map((row) => ({
    NIP: row.nip,
    Nama: row.nama,
    Departemen: row.departemen || '—',
    'Nomor Kendaraan': row.nomorKendaraan || '—',
    'Tanggal Berangkat': row.tanggalBerangkat,
    'Jam Berangkat': row.jamBerangkat,
    'Tanggal Kembali': row.tanggalKembali,
    'Jam Kembali': row.jamKembali,
    ...(includeMeal ? { 'Uang Makan': row.uangMakan } : {}),
  }))
}

export function travelReportFileName(startDate, endDate) {
  return `report-tugas-luar-${startDate}-${endDate}.xlsx`
}

export function formatPersonName(value) {
  return String(value || '').trim().toLocaleLowerCase('id-ID').replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase('id-ID'))
}

export function greeting(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 11) return 'pagi'
  if (hour >= 11 && hour < 18) return 'siang'
  return 'malam'
}

export function formatDate(value) {
  if (!value) return 'Tanggal belum tersedia'
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function qrTravelStatus(travel) {
  if (travel?.tanggalKembali || travel?.jamKembali) return 'returned'
  if (travel?.departureAt) return 'departed'
  return 'approved'
}

export function canShowTravelQr(travel) {
  return !travel?.departureAt && !travel?.tanggalKembali && !travel?.jamKembali
}

export function qrTravelCopy(status) {
  if (status === 'returned') return { title: 'Tugas luar telah selesai.', message: 'Selamat kembali ke kantor.' }
  if (status === 'departed') return { title: 'Silakan melanjutkan tugas luar.', message: 'Hati-hati di jalan.' }
  return { title: 'Segera ke Security untuk proses scan.', message: 'Tunjukkan QR ini saat keberangkatan.' }
}

export function formatScanTime(value) {
  if (!value) return 'Belum tercatat'
  const text = String(value)
  if (/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(text)) return text.slice(0, 5)
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? text : date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

export function formatDateInput(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 8)
  if (digits.length > 6) return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`
  if (digits.length > 4) return `${digits.slice(0, 4)}-${digits.slice(4)}`
  return digits
}

export function formatTimeInput(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits
}

export function dateRange(start, end = start) {
  const first = new Date(`${String(start).slice(0, 10)}T00:00:00`)
  const last = new Date(`${String(end || start).slice(0, 10)}T00:00:00`)
  if (Number.isNaN(first.getTime()) || Number.isNaN(last.getTime()) || last < first) return []
  const dates = []
  const iso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  for (const date = new Date(first); date <= last && dates.length < 62; date.setDate(date.getDate() + 1)) dates.push(iso(date))
  return dates
}

export function addWorkingDays(start, days) {
  const date = new Date(`${String(start).slice(0, 10)}T00:00:00`)
  const count = Number(days)
  if (Number.isNaN(date.getTime()) || !Number.isInteger(count) || count < 0) return ''
  let added = 0
  while (added < count) {
    date.setDate(date.getDate() + 1)
    if (date.getDay() !== 0 && date.getDay() !== 6) added++
  }
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function monthKey(value) { return String(value || '').slice(0, 7) }

export function canAccessTravelReport(departID) { return ['0300', '0400'].includes(String(departID || '').trim()) }

export function canSeeMealAllowance(departID) { return String(departID || '').trim() === '0300' }

export function canAccessIzinReport(departID) { return String(departID || '').trim() === '0300' }

export function formatClock(value) {
  if (!value) return '—'
  const text = String(value)
  const time = text.match(/(?:T|^)(\d{2}):(\d{2})/)
  return time ? `${time[1]}:${time[2]}` : text.slice(0, 5)
}

export function mapIzinReportRow(row) {
  return { ...row, tanggalMulai: row?.tanggalMulai || '—', jamMulai: formatClock(row?.jamMulai), tanggalSelesai: row?.tanggalSelesai || '—', jamSelesai: formatClock(row?.jamSelesai), jenis: row?.jenis || '—', alasan: row?.alasan || '—' }
}

export function buildIzinReportExportRows(rows) {
  return rows.map((row) => ({
    NIP: row.nip,
    Nama: row.nama,
    Departemen: row.departemen || '—',
    'Jenis Izin': row.jenis || '—',
    'Tanggal Mulai': row.tanggalMulai,
    'Jam Mulai': row.jamMulai,
    'Tanggal Selesai': row.tanggalSelesai,
    'Jam Selesai': row.jamSelesai,
    Alasan: row.alasan || '—',
  }))
}

export function izinReportFileName(startDate, endDate) { return `report-izin-${startDate}-${endDate}.xlsx` }

const DEFAULT_RETURN_TIME = '16:35'
const MEAL_DEPART_BEFORE_MINUTES = 11 * 60 + 40
const MEAL_RETURN_AFTER_MINUTES = 12 * 60 + 20

function clockMinutes(value) {
  const match = String(value || '').match(/^(\d{2}):(\d{2})$/)
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

export function mealAllowanceLabel(departTime, returnTime) {
  const depart = clockMinutes(departTime)
  const back = clockMinutes(returnTime)
  const eligible = depart !== null && back !== null && depart < MEAL_DEPART_BEFORE_MINUTES && back > MEAL_RETURN_AFTER_MINUTES
  return eligible ? 'Dapat' : 'Tidak Dapat'
}

export function mapTravelReportRow(row) {
  const formatTime = (value) => {
    if (!value) return '—'
    const text = String(value)
    const time = text.match(/(?:T|^)(\d{2}):(\d{2})/)
    return time ? `${time[1]}:${time[2]}` : text.slice(0, 5)
  }
  const jamBerangkat = formatTime(row?.jamBerangkat)
  const jamKembali = row?.jamKembali ? formatTime(row.jamKembali) : DEFAULT_RETURN_TIME
  const tanggalBerangkat = row?.tanggalBerangkat || '—'
  return { ...row, tanggalBerangkat, jamBerangkat, tanggalKembali: row?.tanggalKembali || tanggalBerangkat, jamKembali, uangMakan: mealAllowanceLabel(jamBerangkat, jamKembali) }
}

const PAGE_ROUTES = { 'Report Tugas Luar': '/report-tugas-luar', 'Report Izin': '/report-izin', Dashboard: '/dashboard', Cuti: '/cuti', Izin: '/izin', 'Cuti Khusus': '/cuti-khusus', 'Tugas Luar': '/tugas-luar', 'Approval Kendaraan': '/approval/kendaraan', 'Approval Group': '/approval/group', 'My Profile': '/profile' }

export function pagePath(type) { return PAGE_ROUTES[type] || PAGE_ROUTES.Dashboard }

export function pageFromPath(pathname) {
  return Object.entries(PAGE_ROUTES).find(([, path]) => path === pathname)?.[0] || 'Dashboard'
}

export function travelApprovalFromPath(pathname) {
  const match = String(pathname || '').match(/^\/approval\/(atasan|kendaraan)(\/queue)?\/([^/]+)$/)
  return match && /^[A-Za-z0-9_.-]{20,1000}$/.test(match[3]) ? { role: match[1], queue: Boolean(match[2]), token: match[3] } : null
}

export function travelQrFromPath(pathname) {
  const match = String(pathname || '').match(/^\/travel\/qr\/([^/]+)\/([a-f0-9]{48})$/i)
  if (!match) return null
  try {
    const travelId = decodeURIComponent(match[1])
    return /^[A-Za-z0-9._-]{1,100}$/.test(travelId) ? { travelId, token: match[2] } : null
  } catch {
    return null
  }
}

export function filterVehicleApprovals(rows, query, from, to) {
  const needle = String(query || '').trim().toLowerCase()
  const validRange = /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to) && from <= to
  return rows.filter((row) => {
    const text = [row.id, row.nip, row.nama, row.tujuan, row.alasan, row.vehicleType, row.vehiclePlate].join(' ').toLowerCase()
    const date = String(row.tanggalMulai || '').slice(0, 10)
    return (!needle || text.includes(needle)) && (!validRange || (date >= from && date <= to))
  })
}

export function validateTravelForm(form) {
  const errors = {}
  const time = String(form.exitTime || '').trim()
  const vehicleType = String(form.vehicleType || '').trim().toUpperCase()
  const driverMode = String(form.driverMode || '').trim().toUpperCase()
  const today = new Date()
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  if (!String(form.exitDate || '').trim()) errors.exitDate = 'Tanggal keluar wajib diisi'
  else if (String(form.exitDate).trim() !== todayKey) errors.exitDate = 'Tanggal keluar harus hari ini'
  if (!time) errors.exitTime = 'Jam keluar wajib diisi'
  else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.exitTime = 'Jam keluar harus berformat HH:MM yang valid'
  if (!String(form.tujuan || '').trim()) errors.tujuan = 'Tujuan wajib diisi'
  if (!String(form.atasanNIP || '').trim()) errors.atasanNIP = 'Atasan wajib dipilih'
  if (!VEHICLE_OPTIONS.some(([type]) => type === vehicleType)) errors.vehicleType = 'Jenis kendaraan wajib dipilih'
  if (['OFFICE', 'MOTOR'].includes(vehicleType) && !['SELF', 'DRIVER'].includes(driverMode)) errors.driverMode = 'Pilih cara berkendara'
  return errors
}

export function buildTravelPayload(form) {
  const vehicleType = String(form.vehicleType || '').trim().toUpperCase()
  return {
    exitDate: String(form.exitDate || '').trim(),
    exitTime: String(form.exitTime || '').trim(),
    tujuan: String(form.tujuan || '').trim(),
    tugas: String(form.tugas || '').trim(),
    atasanNIP: String(form.atasanNIP || '').trim(),
    vehicleType,
    vehiclePlate: '',
    driverMode: ['OFFICE', 'MOTOR'].includes(vehicleType) ? String(form.driverMode || '').trim().toUpperCase() : '',
    driverNIP: ['OFFICE', 'MOTOR'].includes(vehicleType) && String(form.driverMode || '').trim().toUpperCase() === 'SELF' ? String(form.driverNIP || '').trim() : '',
  }
}

export function validateTravelGroupForm(form) {
  const errors = {}
  const vehicleType = String(form.vehicleType || '').trim().toUpperCase()
  const driverMode = String(form.driverMode || '').trim().toUpperCase()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(form.exitDate || '').trim())) errors.exitDate = 'Tanggal keluar wajib diisi'
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(form.exitTime || '').trim())) errors.exitTime = 'Jam keluar wajib diisi'
  if (!String(form.tujuan || '').trim()) errors.tujuan = 'Tujuan wajib diisi'
  if (!Array.isArray(form.members) || !form.members.some((value) => String(value || '').trim())) errors.members = 'Minimal 1 anggota group wajib dipilih'
  if (['OFFICE', 'MOTOR'].includes(vehicleType) && !['SELF', 'DRIVER'].includes(driverMode)) errors.driverMode = 'Pilih cara berkendara'
  return errors
}

export function buildTravelGroupPayload(form, members) {
  const vehicleType = String(form.vehicleType || '').trim().toUpperCase()
  return {
    exitDate: String(form.exitDate || '').trim(),
    exitTime: String(form.exitTime || '').trim(),
    tujuan: String(form.tujuan || '').trim(),
    tugas: String(form.tugas || '').trim(),
    members: [...new Set((Array.isArray(members) ? members : []).map((value) => String(value || '').trim()).filter(Boolean))],
    vehicleType,
    driverMode: ['OFFICE', 'MOTOR'].includes(vehicleType) ? String(form.driverMode || '').trim().toUpperCase() : '',
    driverName: String(form.driverName || '').trim(),
  }
}

export function groupStatusLabel(status) {
  const value = String(status || '').trim().toUpperCase()
  if (value === 'REVISION') return 'Ditolak - Revisi'
  if (value === 'VEHICLE_PENDING') return 'Menunggu Approval Kendaraan'
  if (value === 'APPROVED') return 'Disetujui'
  if (value === 'AUTO_CLOSED') return 'Ditutup otomatis'
  return 'Menunggu Approval Atasan'
}

export function validateCutiForm(form, saldo) {
  const errors = {}
  const dates = Array.isArray(form.dates) ? form.dates : []
  const today = new Date()
  const minDate = new Date(today)
  minDate.setDate(minDate.getDate() + 7)
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const minDateKey = `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, '0')}-${String(minDate.getDate()).padStart(2, '0')}`
  if (!Number.isInteger(Number(form.leaveType))) errors.leaveType = 'Jenis cuti tidak valid'
  if (!dates.length) errors.dates = 'Pilih minimal 1 tanggal cuti'
  if (dates.some((date) => date < todayKey)) errors.dates = 'Tanggal yang sudah lewat tidak dapat dipilih'
  if (dates.some((date) => date < minDateKey)) errors.dates = 'Pengajuan cuti minimal 1 minggu sebelum tanggal cuti'
  if (dates.some((date) => new Date(`${date}T00:00:00`).getDay() === 0)) errors.dates = 'Hari Minggu tidak dapat dipilih'
  if (saldo != null && dates.length > Number(saldo)) errors.dates = `Sisa cuti hanya ${saldo} hari`
  if (!String(form.remark || '').trim()) errors.remark = 'Keterangan wajib diisi'
  if (!Array.isArray(form.approvers) || form.approvers.length === 0) errors.approvers = 'Atasan wajib dipilih'
  return errors
}

export function buildCutiPayload(form) {
  return {
    leaveType: Number(form.leaveType),
    remark: String(form.remark || '').trim(),
    dates: Array.isArray(form.dates) ? [...new Set(form.dates.map((date) => String(date).trim()).filter(Boolean))].sort() : [],
    approvers: Array.isArray(form.approvers) ? form.approvers.map((value) => String(value).trim()).filter(Boolean) : [],
  }
}

export function validateIzinForm(form, special = false) {
  const errors = {}
  const start = String(form.ProposeStartDate || '').trim()
  const end = String(form.ProposeEndDate || '').trim()
  if (!start) errors.ProposeStartDate = 'Tanggal mulai wajib diisi'
  if (!end) errors.ProposeEndDate = 'Tanggal selesai wajib diisi'
  if (start && end && end < start) errors.ProposeEndDate = 'Tanggal selesai tidak boleh sebelum tanggal mulai'
  if (!String(form.keperluan || '').trim()) errors.keperluan = 'Keperluan wajib dipilih'
  if (!Array.isArray(form.approvers) || form.approvers.length === 0) errors.approvers = 'Atasan wajib dipilih'
  if (!special && form.ProposeStartTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.ProposeStartTime)) errors.ProposeStartTime = 'Jam mulai harus berformat HH:MM yang valid'
  if (!special && form.ProposeEndTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.ProposeEndTime)) errors.ProposeEndTime = 'Jam selesai harus berformat HH:MM yang valid'
  return errors
}

export function buildIzinPayload(form) {
  return {
    ProposeStartDate: String(form.ProposeStartDate || '').trim(),
    ProposeEndDate: String(form.ProposeEndDate || '').trim(),
    ProposeStartTime: String(form.ProposeStartTime || '').trim(),
    ProposeEndTime: String(form.ProposeEndTime || '').trim(),
    description: String(form.description || '').trim(),
    keperluan: String(form.keperluan || '').trim(),
    fileName: String(form.fileName || '').trim(),
    approvers: Array.isArray(form.approvers) ? form.approvers.map((value) => String(value).trim()).filter(Boolean) : [],
  }
}
