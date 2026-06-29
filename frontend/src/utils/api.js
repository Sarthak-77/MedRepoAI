import axios from 'axios'
const api = axios.create({ baseURL: '/api' })
export const analyzeReport = async (file, text) => {
  const fd = new FormData()
  if (file) fd.append('file', file)
  if (text) fd.append('text', text)
  const { data } = await api.post('/analyze', fd)
  return data
}
export const getReports = async () => { const { data } = await api.get('/reports'); return data }
export const getReport = async (id) => { const { data } = await api.get(`/reports/${id}`); return data }
export const deleteReport = async (id) => { await api.delete(`/reports/${id}`) }
export const getStats = async () => { const { data } = await api.get('/stats'); return data }
