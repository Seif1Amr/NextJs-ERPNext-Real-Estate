"use client"

import React, { useEffect, useState } from 'react'

type Counts = {
  total_available?: number
  total_rented?: number
  total_sold?: number
  pending_maintenance?: number
  upcoming_renewals?: Array<{ name: string; tenant: string; end_date: string }>
}

type Property = {
  name: string
  property_name: string
  building?: string
  location?: string
  size_sqft?: number
  rent_price?: number
  sell_price?: number
  status?: string
}

export default function Page() {
  const [counts, setCounts] = useState<Counts | null>(null)
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [cRes, pRes] = await Promise.all([
          fetch('/api/erp/dashboard'),
          fetch('/api/erp/properties?limit=100'),
        ])

        if (!cRes.ok) throw new Error('Failed to load dashboard')
        if (!pRes.ok) throw new Error('Failed to load properties')

        const cJson = await cRes.json()
        const pJson = await pRes.json()

        setCounts(cJson)
        // pJson is expected to be { count, results, limit, offset } or array depending on ERP method
        if (Array.isArray(pJson)) {
          setProperties(pJson as Property[])
        } else if (pJson && pJson.results) {
          setProperties(pJson.results as Property[])
        } else if (pJson && pJson.count !== undefined && pJson.results === undefined) {
          setProperties([])
        }
      } catch (err: any) {
        setError(err?.message || String(err))
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={{ margin: 0 }}> Real Estate ERP Dashboard</h1>
      </header>

      {loading ? (
        <div style={styles.loading}>Loading</div>
      ) : error ? (
        <div style={styles.error}>Error: {error}</div>
      ) : (
        <main>
          <section style={styles.kpiRow}>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>Available Units</div>
              <div style={styles.kpiValue}>{counts?.total_available ?? 0}</div>
            </div>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>Rented Units</div>
              <div style={styles.kpiValue}>{counts?.total_rented ?? 0}</div>
            </div>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>Renewals (30d)</div>
              <div style={styles.kpiValue}>{(counts?.upcoming_renewals || []).length}</div>
            </div>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>Pending Maintenance</div>
              <div style={styles.kpiValue}>{counts?.pending_maintenance ?? 0}</div>
            </div>
          </section>

          <section style={{ marginTop: 24 }}>
            <h2 style={{ marginBottom: 12 }}>Properties</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Building</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Rent (AED)</th>
                    <th>Sale (AED)</th>
                  </tr>
                </thead>
                <tbody>
                  {properties.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 12 }}>
                        No properties found
                      </td>
                    </tr>
                  ) : (
                    properties.map((p) => (
                      <tr key={p.name}>
                        <td>{p.property_name}</td>
                        <td>{p.building}</td>
                        <td>{p.location}</td>
                        <td>{p.status}</td>
                        <td>{p.rent_price ?? '-'}</td>
                        <td>{p.sell_price ?? '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      )}
    </div>
  )
}

const styles: { [k: string]: React.CSSProperties } = {
  container: { padding: 20, fontFamily: 'Inter, Arial, sans-serif', maxWidth: 1100, margin: '0 auto' },
  header: { marginBottom: 20 },
  loading: { padding: 40, textAlign: 'center' },
  error: { padding: 20, background: '#ffe6e6', color: '#a00' },
  kpiRow: { display: 'flex', gap: 16, flexWrap: 'wrap' },
  kpiCard: { background: '#fff', border: '1px solid #eee', borderRadius: 8, padding: 16, minWidth: 180, boxShadow: '0 1px 2px rgba(0,0,0,0.03)' },
  kpiLabel: { color: '#666', fontSize: 13 },
  kpiValue: { fontSize: 28, fontWeight: 600, marginTop: 6 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' },
}
