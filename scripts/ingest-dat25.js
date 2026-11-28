const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

let bcrypt = null;
try {
  bcrypt = require('bcryptjs');
} catch (e) {
  try {
    bcrypt = require('bcrypt');
  } catch (e2) {
    bcrypt = null;
  }
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function formatUniversalDate(dateInput) {
  if (!dateInput) return '';
  const raw = String(dateInput).trim();
  if (/^\d{1,2}\s+[A-Za-z]+\s+\d{4}$/.test(raw)) {
    return raw;
  }
  const dmy = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    const d = parseInt(dmy[1], 10), m = parseInt(dmy[2], 10) - 1, y = parseInt(dmy[3], 10);
    if (m >= 0 && m < 12) return `${String(d).padStart(2, '0')} ${MONTH_NAMES[m]} ${y}`;
  }
  const ymd = raw.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (ymd) {
    const y = parseInt(ymd[1], 10), m = parseInt(ymd[2], 10) - 1, d = parseInt(ymd[3], 10);
    if (m >= 0 && m < 12) return `${String(d).padStart(2, '0')} ${MONTH_NAMES[m]} ${y}`;
  }
  const parsed = new Date(raw);
  if (!isNaN(parsed.getTime())) {
    return `${String(parsed.getDate()).padStart(2, '0')} ${MONTH_NAMES[parsed.getMonth()]} ${parsed.getFullYear()}`;
  }
  return raw;
}

function parseBengaliStrict(val) {
  if (val === undefined || val === null) return 'NO';
  const s = String(val).replace(/["']/g, '').trim().toUpperCase();
  if (s === 'YES' || s === 'Y' || s === 'TRUE' || s === '1') return 'YES';
  if (s === 'NO' || s === 'N' || s === 'FALSE' || s === '0') return 'NO';
  return 'NO';
}

function hashPassword(plainPassword) {
  const pwd = String(plainPassword || 'dcbl@2025').trim();
  if (bcrypt) {
    return bcrypt.hashSync(pwd, 10);
  }
  return '$2a$10$' + crypto.createHash('sha256').update(pwd).digest('base64').substring(0, 53);
}

function parseCSV(content) {
  const normalized = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  
  for (let i = 0; i < normalized.length; i++) {
    const c = normalized[i];
    if (inQuotes) {
      if (c === '"') {
        if (i + 1 < normalized.length && normalized[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ',') {
        row.push(field);
        field = '';
      } else if (c === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += c;
      }
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter(r => r && r.some(col => String(col).trim() !== ''));
}

function escapeCsvField(val) {
  if (val === null || val === undefined) return '';
  const str = String(val).trim();
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function run() {
  console.log('================================================================');
  console.log('   DCBL ONLINE PORTAL — INGESTING DAT25.csv (ARN IS REG NO)     ');
  console.log('================================================================\n');

  const csvPath = path.join(process.cwd(), 'DAT25.csv');
  if (!fs.existsSync(csvPath)) {
    console.error(`❌ Error: DAT25.csv not found at ${csvPath}`);
    process.exit(1);
  }

  let content = fs.readFileSync(csvPath, 'utf8');
  if (content.charCodeAt(0) === 0xFEFF) content = content.slice(1);

  const parsedRows = parseCSV(content);
  if (parsedRows.length < 2) {
    console.error(`❌ Error: CSV contains no data rows.`);
    process.exit(1);
  }

  const rawHeaders = parsedRows[0].map(h => h.trim().toLowerCase());
  const totalRecords = parsedRows.length - 1;
  console.log(`📋 Headers detected (${rawHeaders.length}): ${rawHeaders.join(', ')}`);
  console.log(`📊 Total Candidate Records to ingest: ${totalRecords}`);

  const getCol = (row, ...colNames) => {
    for (const name of colNames) {
      const idx = rawHeaders.indexOf(name.toLowerCase());
      if (idx !== -1 && row[idx] !== undefined) {
        return String(row[idx]).trim();
      }
    }
    for (const name of colNames) {
      const idx = rawHeaders.findIndex(h => h.includes(name.toLowerCase()));
      if (idx !== -1 && row[idx] !== undefined) {
        return String(row[idx]).trim();
      }
    }
    return '';
  };

  const candidates = [];
  const registrations = [];
  const csvRegLines = [];

  // csv_REGISTRATION.csv Header (ARN is Admission Registration Number)
  csvRegLines.push([
    'sl_no',
    'arn',
    'name',
    'mobile',
    'email',
    'dob',
    'mother',
    'father',
    'hslc',
    'bengali',
    'district',
    'state',
    'centre',
    'venue',
    'session',
    'status'
  ].join(','));

  for (let i = 1; i <= totalRecords; i++) {
    const row = parsedRows[i];
    if (!row || row.length === 0 || !row.some(c => c.trim())) continue;

    // ARN is the Admission Registration Number
    const arn = getCol(row, 'arn', 'roll_no', 'rollno', 'roll') || `DAT25-${String(i).padStart(3, '0')}`;
    const name = getCol(row, 'name', 'candidate_name', 'student_name');
    const mobile = getCol(row, 'mobile', 'phone', 'contact');
    const email = getCol(row, 'email', 'e-mail') || `${mobile}@candidate.dcbl.in`;
    const dobRaw = getCol(row, 'dob', 'date_of_birth', 'birth');
    const dob = formatUniversalDate(dobRaw);
    const mother = getCol(row, 'mother', 'mother_name', 'mothername');
    const father = getCol(row, 'father', 'father_name', 'fathername');
    const hslc = getCol(row, 'hslc', 'hslc_passing_year', 'hslc_year', 'year');
    const bengali = parseBengaliStrict(getCol(row, 'bengali', 'studied_bengali_in_class_10', 'bengali_hslc'));
    const district = getCol(row, 'district', 'home_district');
    const state = getCol(row, 'state', 'home_state') || 'Assam';
    const centre = getCol(row, 'centre', 'exam_centre', 'center');
    const venue = getCol(row, 'venue', 'exam_venue');
    const plainPassword = getCol(row, 'password', 'pwd') || dob.replace(/\s+/g, '') || mobile.slice(-6);
    const hashedPassword = hashPassword(plainPassword);

    // ARN serves as the sole registration identifier
    const record = {
      id: arn,
      arn: arn,
      rollNo: arn,
      registrationNumber: arn,
      regNo: arn,
      fullName: name,
      name: name,
      candidateName: name,
      mobile: mobile,
      phone: mobile,
      email: email,
      dateOfBirth: dob,
      dob: dob,
      motherName: mother,
      mother: mother,
      fatherName: father,
      father: father,
      gender: 'MALE',
      category: 'GENERAL',
      hslcYear: hslc,
      hslcPassingYear: hslc,
      hslc: hslc,
      bengaliStudied: bengali,
      studiedBengaliInClass10: bengali,
      bengali: bengali,
      homeDistrict: district,
      district: district,
      homeState: state,
      state: state,
      examCentre: centre,
      centre: centre,
      examVenue: venue,
      venue: venue,
      session: '2025–2026',
      course: 'Diploma in Bengali Language (DCBL)',
      applicationStatus: 'VERIFIED',
      admitCardGenerated: true,
      admissionStatus: 'PROVISIONALLY_ADMITTED',
      isAdmitted: true,
      status: 'ACTIVE',
      role: 'CANDIDATE',
      password: plainPassword,
      passwordHash: hashedPassword,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    candidates.push(record);

    const regRecord = {
      slNo: i,
      arn: arn,
      rollNo: arn,
      regNo: arn,
      registrationNumber: arn,
      name: name,
      mobile: mobile,
      email: email,
      dob: dob,
      mother: mother,
      father: father,
      hslc: hslc,
      bengali: bengali,
      district: district,
      state: state,
      centre: centre,
      venue: venue,
      session: '2025–2026',
      status: 'ACTIVE'
    };
    registrations.push(regRecord);

    csvRegLines.push([
      i,
      escapeCsvField(arn),
      escapeCsvField(name),
      escapeCsvField(mobile),
      escapeCsvField(email),
      escapeCsvField(dob),
      escapeCsvField(mother),
      escapeCsvField(father),
      escapeCsvField(hslc),
      escapeCsvField(bengali),
      escapeCsvField(district),
      escapeCsvField(state),
      escapeCsvField(centre),
      escapeCsvField(venue),
      escapeCsvField('2025–2026'),
      escapeCsvField('ACTIVE')
    ].join(','));

    if (i % 150 === 0 || i === totalRecords) {
      console.log(`   ⏳ Ingested: ${i} / ${totalRecords}...`);
    }
  }

  const csvOutput = csvRegLines.join('\r\n');

  const targetDirs = [
    path.join(process.cwd(), 'data'),
    path.join(process.cwd(), 'src', 'data')
  ];

  for (const dir of targetDirs) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'dat25_candidates.json'), JSON.stringify(candidates, null, 2), 'utf8');
    fs.writeFileSync(path.join(dir, 'candidates.json'), JSON.stringify(candidates, null, 2), 'utf8');
    fs.writeFileSync(path.join(dir, 'registrations.json'), JSON.stringify(registrations, null, 2), 'utf8');
    fs.writeFileSync(path.join(dir, 'csv_REGISTRATION.csv'), csvOutput, 'utf8');
  }

  // Also root export
  fs.writeFileSync(path.join(process.cwd(), 'csv_REGISTRATION.csv'), csvOutput, 'utf8');

  console.log(`\n✅ INGESTION COMPLETED SUCCESSFULLY (${candidates.length} records).`);
  console.log(`   Candidate #1 ARN: ${candidates[0].arn} | Name: ${candidates[0].name} | Bengali: ${candidates[0].bengali}`);
  console.log(`   Admission Registration Number strictly set to ARN across all stores.`);
}

run().catch(err => {
  console.error('❌ Ingestion Error:', err);
  process.exit(1);
});