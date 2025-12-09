import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const ERP_URL = process.env.ERP_URL
  const ERP_API_KEY = process.env.ERP_API_KEY
  const ERP_API_SECRET = process.env.ERP_API_SECRET

  if (!ERP_URL || !ERP_API_KEY || !ERP_API_SECRET) {
    return NextResponse.json({ error: 'Missing ERP_URL or API credentials in environment' }, { status: 500 })
  }

  try {
    // forward querystring if present
    const incomingUrl = new URL(req.url)
    const qs = incomingUrl.search
    const target = `${ERP_URL.replace(/\/$/, '')}/api/method/real_estate.api.get_property_list${qs}`

    const res = await fetch(target, {
      method: 'GET',
      headers: {
        Authorization: `token ${ERP_API_KEY}:${ERP_API_SECRET}`,
        Accept: 'application/json',
      },
    })

    const json = await res.json()
    if (!res.ok) {
      return NextResponse.json({ error: json }, { status: res.status })
    }

    return NextResponse.json(json.message)
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 })
  }
}
