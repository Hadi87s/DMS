// Made-up demo data for trying the system. Only runs with SEED_DEMO=1, and only on an empty
// patients table. Every name and number here is invented.
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import { count } from 'drizzle-orm'
import * as s from './schema'

type DB = PostgresJsDatabase<typeof s>

const FIRST_M = ['محمد', 'أحمد', 'خالد', 'يوسف', 'عمر', 'سامي', 'إياد', 'رامي', 'باسل', 'كريم', 'طارق', 'مازن', 'زيد', 'حمزة', 'ليث']
const FIRST_F = ['سارة', 'ريم', 'لينا', 'نور', 'دانا', 'هبة', 'رنا', 'مريم', 'سلمى', 'جنى', 'آية', 'ميس', 'هالة', 'تالا', 'روان']
const LAST = ['عبد الله', 'حماد', 'الخطيب', 'عودة', 'صالح', 'ناصر', 'جبر', 'شاهين', 'حسن', 'زيدان', 'عيسى', 'مصطفى', 'قاسم', 'سعادة', 'البرغوثي']

// Weighted so the analytics have a clear story (most patients from a few places).
const CITY_WEIGHTS: Record<string, number> = {
  'الجلزون': 22,
  'رام الله': 18,
  'البيرة': 14,
  'بيتونيا': 10,
  'سردا': 6,
  'بيرزيت': 6,
  'مخيم الأمعري': 5,
  'دورا القرع': 4,
  'عين سينيا': 3,
  'كفر عقب': 3,
  'أبو قش': 3,
  'جفنا': 2
}

let seed = 42
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)]
const weighted = (w: Record<string, number>) => {
  const total = Object.values(w).reduce((a, b) => a + b, 0)
  let r = rand() * total
  for (const [k, v] of Object.entries(w)) if ((r -= v) <= 0) return k
  return Object.keys(w)[0]
}
const iso = (d: Date) => d.toISOString().slice(0, 10)
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000)
const TEETH = [11, 12, 13, 14, 15, 16, 17, 21, 22, 23, 24, 25, 26, 27, 31, 32, 33, 34, 35, 36, 37, 41, 42, 43, 44, 45, 46, 47]

export async function seedDemo(db: DB) {
  const [{ n }] = await db.select({ n: count() }).from(s.patients)
  if (n > 0) {
    console.log('demo: patients exist, skipped')
    return
  }
  const cities = await db.select().from(s.cities)
  const cityId = (name: string) => cities.find(c => c.nameAr === name)?.id ?? null
  const procs = await db.select().from(s.procedures)
  const common = procs.filter(p => !['orthodontic', 'cosmetic'].includes(p.category) || rand() < 0.1)

  const N = 80
  for (let i = 0; i < N; i++) {
    const gender = rand() < 0.52 ? 'female' : 'male'
    const first = pick(gender === 'male' ? FIRST_M : FIRST_F)
    const created = daysAgo(Math.floor(rand() * 360))
    const age = 6 + Math.floor(rand() * 62)
    const birth = new Date(created.getFullYear() - age, Math.floor(rand() * 12), 1 + Math.floor(rand() * 27))
    const conditions: string[] = []
    if (age > 45 && rand() < 0.3) conditions.push('diabetes')
    if (age > 50 && rand() < 0.3) conditions.push('hypertension')
    if (rand() < 0.15) conditions.push('smoker')
    if (rand() < 0.05) conditions.push('penicillin_allergy')

    const [p] = await db
      .insert(s.patients)
      .values({
        fullName: `${first} ${pick(LAST)}`,
        phone: `059${Math.floor(1000000 + rand() * 8999999)}`,
        gender,
        birthDate: iso(birth),
        cityId: cityId(weighted(CITY_WEIGHTS)),
        referralSource: pick(['friend', 'friend', 'family', 'social', 'google', 'walk_in', 'doctor']),
        conditions,
        createdAt: created,
        updatedAt: created
      })
      .returning({ id: s.patients.id })

    // 1–4 visits with treatments, most paid in full, some with a remaining balance.
    const visits = 1 + Math.floor(rand() * 4)
    let charged = 0
    for (let v = 0; v < visits; v++) {
      const date = new Date(created.getTime() + v * (5 + rand() * 25) * 86_400_000)
      if (date > new Date()) break
      const proc = pick(common)
      const price = Math.round(proc.defaultPrice * (0.85 + rand() * 0.3) / 10) * 10
      charged += price
      await db.insert(s.treatments).values({
        patientId: p.id,
        procedureId: proc.id,
        name: proc.nameAr,
        teeth: ['diagnostic', 'preventive'].includes(proc.category) ? [] : [pick(TEETH)],
        date: iso(date),
        price,
        status: 'done'
      })
      const paid = rand() < 0.8 ? price : Math.round((price * (0.3 + rand() * 0.5)) / 10) * 10
      if (paid > 0)
        await db.insert(s.payments).values({
          patientId: p.id,
          amount: paid,
          date: iso(date),
          method: rand() < 0.8 ? 'cash' : pick(['card', 'transfer'])
        })
    }
    // A few planned treatments (treatment plans not started yet)
    if (rand() < 0.25) {
      const proc = pick(procs)
      await db.insert(s.treatments).values({
        patientId: p.id,
        procedureId: proc.id,
        name: proc.nameAr,
        teeth: [pick(TEETH)],
        date: iso(new Date()),
        price: proc.defaultPrice,
        status: 'planned'
      })
    }
    void charged
  }

  // Expenses over the last 12 months
  for (let m = 0; m < 12; m++) {
    const base = new Date()
    base.setMonth(base.getMonth() - m, 1)
    const ym = (d: number) => iso(new Date(base.getFullYear(), base.getMonth(), d, 12))
    await db.insert(s.expenses).values([
      { date: ym(1), category: 'rent', amount: 1500, vendor: 'المالك', description: 'إيجار العيادة' },
      { date: ym(5), category: 'utilities', amount: 250 + Math.round(rand() * 150), description: 'كهرباء وماء وإنترنت' },
      { date: ym(10), category: 'supplies', amount: 400 + Math.round(rand() * 600), vendor: 'مستودع الأدوية', description: 'مواد حشوات وتخدير' },
      { date: ym(18), category: 'lab', amount: Math.round(rand() * 900), vendor: 'مختبر الأسنان', description: 'تيجان' }
    ])
    if (m === 3) await db.insert(s.expenses).values({ date: ym(20), category: 'equipment', amount: 3200, vendor: 'شركة المعدات الطبية', description: 'جهاز تعقيم (أوتوكلاف)' })
  }

  // Appointments: this week
  const patients = await db.select({ id: s.patients.id }).from(s.patients).limit(20)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  for (let i = 0; i < 16; i++) {
    const day = new Date(today.getTime() + (Math.floor(i / 4) - 1) * 86_400_000)
    day.setHours(9 + (i % 4) * 2, rand() < 0.5 ? 0 : 30)
    await db.insert(s.appointments).values({
      patientId: patients[i].id,
      startsAt: day,
      durationMin: pick([30, 30, 45, 60]),
      reason: pick(['فحص دوري', 'متابعة علاج عصب', 'حشوة', 'تنظيف', 'خلع']),
      status: day < today ? pick(['done', 'done', 'no_show']) : pick(['scheduled', 'confirmed'])
    })
  }
  console.log(`demo: ${N} patients with visits, payments, expenses and appointments added`)
}
