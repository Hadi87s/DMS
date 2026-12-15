// Seeds the places list, the price list, clinic settings and the first admin user.
// Safe to run more than once (it skips what already exists).
//   npm run db:seed                 (uses ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME from .env.local)
//   SEED_DEMO=1 npm run db:seed     (also adds ~60 made-up patients with visits, payments and expenses)
import { loadEnvConfig } from '@next/env'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import bcrypt from 'bcryptjs'
import { count, eq } from 'drizzle-orm'
import * as s from './schema'

loadEnvConfig(process.cwd())

// Ramallah & al-Bireh governorate and nearby. More can be added from the patient form or Settings.
const CITIES: [string, string][] = [
  ['رام الله', 'Ramallah'],
  ['البيرة', 'Al-Bireh'],
  ['بيتونيا', 'Beitunia'],
  ['الجلزون', 'Al-Jalazone'],
  ['مخيم الأمعري', "Al-Am'ari Camp"],
  ['مخيم قدورة', 'Qaddura Camp'],
  ['سردا', 'Surda'],
  ['أبو قش', 'Abu Qash'],
  ['بيرزيت', 'Birzeit'],
  ['جفنا', 'Jifna'],
  ['عين سينيا', 'Ein Siniya'],
  ['دورا القرع', "Dura al-Qar'"],
  ['عين يبرود', 'Ein Yabrud'],
  ['بيتين', 'Beitin'],
  ['دير دبوان', 'Deir Dibwan'],
  ['سلواد', 'Silwad'],
  ['الطيبة', 'Taybeh'],
  ['عين عريك', 'Ein Arik'],
  ['رافات', 'Rafat'],
  ['كفر عقب', 'Kafr Aqab'],
  ['قلنديا', 'Qalandia'],
  ['الرام', 'Al-Ram'],
  ['بير نبالا', 'Bir Nabala'],
  ['بيت لقيا', 'Beit Liqya'],
  ['بيت عور', 'Beit Ur'],
  ['صفا', 'Saffa'],
  ['نعلين', "Ni'lin"],
  ['بلعين', "Bil'in"],
  ['كوبر', 'Kobar'],
  ['بيت ريما', 'Beit Rima'],
  ['عطارة', 'Atara'],
  ['عابود', 'Aboud'],
  ['سنجل', 'Sinjil'],
  ['ترمسعيا', 'Turmus Ayya'],
  ['المزرعة الشرقية', "Al-Mazra'a ash-Sharqiya"],
  ['عين قينيا', 'Ein Qiniya']
]

// Starter price list in shekels — edit freely in Settings.
const PROCEDURES: [string, string, string, number][] = [
  ['فحص واستشارة', 'Check-up & consultation', 'diagnostic', 50],
  ['صورة أشعة صغيرة', 'Periapical X-ray', 'diagnostic', 30],
  ['صورة بانوراما', 'Panoramic X-ray', 'diagnostic', 100],
  ['تنظيف وإزالة جير', 'Scaling & cleaning', 'preventive', 150],
  ['فلورايد', 'Fluoride treatment', 'preventive', 50],
  ['سد شقوق', 'Fissure sealant', 'preventive', 70],
  ['حشوة تجميلية (كومبوزيت)', 'Composite filling', 'restorative', 180],
  ['حشوة فضية (أملغم)', 'Amalgam filling', 'restorative', 120],
  ['حشوة مؤقتة', 'Temporary filling', 'restorative', 60],
  ['علاج عصب - قناة واحدة', 'Root canal — 1 canal', 'endodontic', 350],
  ['علاج عصب - قناتين', 'Root canal — 2 canals', 'endodontic', 450],
  ['علاج عصب - 3 قنوات', 'Root canal — 3 canals', 'endodontic', 550],
  ['إعادة علاج عصب', 'Root canal retreatment', 'endodontic', 650],
  ['خلع عادي', 'Simple extraction', 'surgery', 100],
  ['خلع جراحي', 'Surgical extraction', 'surgery', 300],
  ['خلع ضرس عقل', 'Wisdom tooth extraction', 'surgery', 400],
  ['زراعة سن', 'Dental implant', 'surgery', 2500],
  ['تاج خزف على معدن', 'PFM crown', 'prosthetic', 600],
  ['تاج زيركون', 'Zirconia crown', 'prosthetic', 1000],
  ['وتد وقلب', 'Post & core', 'prosthetic', 250],
  ['طقم كامل', 'Complete denture', 'prosthetic', 2000],
  ['طقم جزئي', 'Partial denture', 'prosthetic', 1200],
  ['تقويم أسنان (كامل)', 'Orthodontic treatment (full)', 'orthodontic', 5000],
  ['زيارة متابعة تقويم', 'Orthodontic follow-up', 'orthodontic', 100],
  ['تبييض أسنان', 'Teeth whitening', 'cosmetic', 800],
  ['فينير', 'Veneer', 'cosmetic', 900],
  ['حشوة أطفال', 'Child filling', 'pediatric', 100],
  ['علاج عصب أطفال (بلبوتومي)', 'Pulpotomy', 'pediatric', 200],
  ['خلع سن لبني', 'Baby tooth extraction', 'pediatric', 60]
]

async function main() {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false })
  const db = drizzle(sql, { schema: s })

  // Places
  const [{ n: cityCount }] = await db.select({ n: count() }).from(s.cities)
  if (cityCount === 0) {
    await db.insert(s.cities).values(CITIES.map(([nameAr, nameEn]) => ({ nameAr, nameEn })))
    console.log(`cities: ${CITIES.length} added`)
  }

  // Price list
  const [{ n: procCount }] = await db.select({ n: count() }).from(s.procedures)
  if (procCount === 0) {
    await db
      .insert(s.procedures)
      .values(PROCEDURES.map(([nameAr, nameEn, category, defaultPrice], i) => ({ nameAr, nameEn, category, defaultPrice, sort: i })))
    console.log(`procedures: ${PROCEDURES.length} added`)
  }

  // Settings
  const defaults: Record<string, unknown> = {
    clinicName: process.env.CLINIC_NAME || 'عيادة الأسنان',
    doctorName: process.env.ADMIN_NAME || '',
    clinicPhone: '',
    clinicAddress: '',
    currency: 'ILS',
    appointmentMinutes: 30
  }
  for (const [key, value] of Object.entries(defaults)) {
    await db.insert(s.settings).values({ key, value }).onConflictDoNothing()
  }

  // First admin
  const email = (process.env.ADMIN_EMAIL || 'admin@clinic.local').toLowerCase()
  const existing = await db.select({ id: s.users.id }).from(s.users).where(eq(s.users.email, email))
  if (existing.length === 0) {
    const password = process.env.ADMIN_PASSWORD
    if (!password || password.length < 8) throw new Error('Set ADMIN_PASSWORD (8+ characters) in .env.local before seeding.')
    await db.insert(s.users).values({
      name: process.env.ADMIN_NAME || 'Doctor',
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: 'admin'
    })
    console.log(`admin user created: ${email}`)
  }

  if (process.env.SEED_DEMO === '1') {
    const { seedDemo } = await import('./demo')
    await seedDemo(db)
  }

  await sql.end()
  console.log('Seed done.')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
