import client from '../api/client'

function filenameFromDisposition(disposition) {
  const match = /filename="?([^"]+)"?/i.exec(disposition || '')
  return match?.[1] || `financeos-export-${new Date().toISOString().slice(0, 10)}.csv`
}

export async function exportFinanceCsv() {
  const response = await client.get('/data/export', { responseType: 'blob' })
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = filenameFromDisposition(response.headers['content-disposition'])
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export async function importFinanceCsv(file) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await client.post('/data/import', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function parseBankCsv(file) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await client.post('/data/parse-bank-csv', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function commitBankImport(transactions) {
  const { data } = await client.post('/data/commit-bank-import', { transactions })
  return data
}
