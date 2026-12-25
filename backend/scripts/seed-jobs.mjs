const BASE_URL = process.env.SEED_BASE_URL ?? 'http://localhost:5000/api/v1';
const EMAIL = process.env.SEED_EMAIL ?? 'surajkushwaha371@gmail.com';
const PASSWORD = process.env.SEED_PASSWORD ?? 'Suraj@123';

if (!EMAIL || !PASSWORD) {
  console.error('Set SEED_EMAIL and SEED_PASSWORD before running this script.');
  process.exit(1);
}

const jobs = [
  {
    title: 'Senior Backend Engineer',
    department: 'ENGINEERING',
    location: 'Bengaluru, India',
    workMode: 'HYBRID',
    employmentType: 'FULL_TIME',
    openings: 2,
    salaryMin: 2500000,
    salaryMax: 3500000,
    salaryCurrency: 'INR',
    salaryPeriod: 'YEAR',
    closingDate: '2027-01-31T23:59:59.000Z',
    aboutRole: 'Build and scale the APIs behind our hiring platform.',
    responsibilities:
      'Design NestJS services, own the Postgres schema, review code, mentor engineers.',
    lookingFor: '4+ years of backend experience with TypeScript and SQL.',
    benefits: 'Health insurance, flexible hours, learning budget.',
    minExperienceYears: 4,
    requirements: [
      { name: 'TypeScript', type: 'MUST_HAVE', importance: 'HIGH' },
      { name: 'NestJS', type: 'MUST_HAVE', importance: 'HIGH' },
      { name: 'PostgreSQL', type: 'MUST_HAVE', importance: 'MEDIUM' },
      { name: 'Docker', type: 'NICE_TO_HAVE', importance: 'LOW' },
    ],
    screeningQuestions: [
      {
        question: 'Have you used Prisma or a similar ORM?',
        type: 'YES_NO',
        required: true,
      },
      {
        question: 'Which databases have you used in production?',
        type: 'TEXT',
        required: false,
      },
    ],
    candidateFields: [
      { field: 'RESUME', required: true },
      { field: 'GITHUB', required: false },
    ],
    interviewDurationMinutes: 60,
    liveCodingEnabled: true,
    reminderHoursBefore: [24, 1],
    rubric: [
      {
        name: 'Problem solving',
        description: 'Breaks problems down and reasons about trade-offs',
        weight: 40,
      },
      {
        name: 'System design',
        description: 'Designs scalable, maintainable services',
        weight: 35,
      },
      {
        name: 'Communication',
        description: 'Explains thinking clearly',
        weight: 25,
      },
    ],
  },
  {
    title: 'Product Designer',
    department: 'DESIGN',
    location: 'Remote - India',
    workMode: 'REMOTE',
    employmentType: 'CONTRACT',
    openings: 1,
    salaryMin: 80000,
    salaryMax: 120000,
    salaryCurrency: 'INR',
    salaryPeriod: 'MONTH',
    closingDate: '2027-02-15T23:59:59.000Z',
    aboutRole: 'Shape the candidate experience across our interview platform.',
    responsibilities:
      'Run user research, design flows in Figma, partner with engineers on components.',
    lookingFor: '3+ years of product design experience, ideally B2B SaaS.',
    minExperienceYears: 3,
    requirements: [
      { name: 'Figma', type: 'MUST_HAVE', importance: 'HIGH' },
      { name: 'User research', type: 'NICE_TO_HAVE', importance: 'MEDIUM' },
    ],
    screeningQuestions: [
      {
        question: 'Share a link to your portfolio.',
        type: 'TEXT',
        required: true,
      },
    ],
    candidateFields: [
      { field: 'PORTFOLIO', required: true },
      { field: 'LINKEDIN', required: false },
    ],
    interviewDurationMinutes: 45,
    liveCodingEnabled: false,
    reminderHoursBefore: [24],
    rubric: [
      { name: 'Design craft', weight: 50 },
      { name: 'Process thinking', weight: 50 },
    ],
  },
  {
    title: 'Data Analyst Intern',
    department: 'DATA',
    location: 'Pune, India',
    workMode: 'ONSITE',
    employmentType: 'INTERNSHIP',
    openings: 3,
    salaryMin: 20000,
    salaryMax: 30000,
    salaryCurrency: 'INR',
    salaryPeriod: 'MONTH',
    closingDate: '2027-03-01T23:59:59.000Z',
    aboutRole:
      'Support the analytics team with dashboards and hiring funnel reports.',
    minExperienceYears: 0,
    requirements: [
      { name: 'SQL', type: 'MUST_HAVE', importance: 'HIGH' },
      { name: 'Python', type: 'NICE_TO_HAVE', importance: 'MEDIUM' },
    ],
    screeningQuestions: [
      {
        question: 'Are you available for a 6-month internship?',
        type: 'YES_NO',
        required: true,
      },
    ],
    candidateFields: [{ field: 'RESUME', required: true }],
    interviewDurationMinutes: 30,
    liveCodingEnabled: true,
    reminderHoursBefore: [2],
    rubric: [
      { name: 'SQL fluency', weight: 60 },
      { name: 'Curiosity', weight: 40 },
    ],
  },
  {
    title: 'Customer Success Manager',
    department: 'SUPPORT',
    location: 'Hyderabad, India',
    workMode: 'HYBRID',
    employmentType: 'FULL_TIME',
    openings: 1,
    salaryMin: 1200000,
    salaryMax: 1800000,
    salaryCurrency: 'INR',
    salaryPeriod: 'YEAR',
    closingDate: '2027-01-15T23:59:59.000Z',
    aboutRole: 'Own relationships with our enterprise hiring customers.',
    responsibilities:
      'Onboard new accounts, run QBRs, track adoption and renewals.',
    lookingFor: '2+ years in customer success or account management.',
    minExperienceYears: 2,
    requirements: [
      { name: 'Stakeholder management', type: 'MUST_HAVE', importance: 'HIGH' },
      { name: 'SaaS background', type: 'NICE_TO_HAVE', importance: 'LOW' },
    ],
    screeningQuestions: [
      {
        question: 'Describe a difficult customer you turned around.',
        type: 'TEXT',
        required: true,
      },
    ],
    candidateFields: [
      { field: 'RESUME', required: true },
      { field: 'LINKEDIN', required: false },
    ],
    interviewDurationMinutes: 45,
    liveCodingEnabled: false,
    reminderHoursBefore: [24, 2],
    rubric: [
      { name: 'Communication', weight: 50 },
      { name: 'Customer empathy', weight: 50 },
    ],
  },
];

async function login() {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  if (!res.ok) {
    throw new Error(`Login failed (${res.status}): ${await res.text()}`);
  }
  const cookies = res.headers.getSetCookie().map((c) => c.split(';')[0]);
  const accessCookie = cookies.find((c) => c.startsWith('access_token='));
  if (!accessCookie) {
    throw new Error('Login succeeded but no access_token cookie was returned');
  }
  return accessCookie;
}

// Publishing requires at least one interviewer (jobs.service.ts getReadiness).
// Resolve this account's OWN membershipId so seeded jobs are publish-ready.
async function getMyMembershipId(cookie) {
  const res = await fetch(`${BASE_URL}/organizations/members`, {
    headers: { Cookie: cookie },
  });
  if (!res.ok) {
    throw new Error(
      `Failed to load organization members (${res.status}): ${await res.text()}`,
    );
  }
  const { members } = await res.json();
  const me = (members ?? []).find((m) => m.email?.toLowerCase() === EMAIL.toLowerCase());
  if (!me?.membershipId) {
    throw new Error(
      `No membership found for ${EMAIL}. Create an organization first, then re-run.`,
    );
  }
  return me.membershipId;
}

async function createJob(cookie, job) {
  const res = await fetch(`${BASE_URL}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify(job),
  });
  const body = await res.text();
  if (!res.ok) {
    throw new Error(`${res.status}: ${body}`);
  }
  return JSON.parse(body);
}

async function main() {
  const cookie = await login();
  console.log('Logged in.');

  const membershipId = await getMyMembershipId(cookie);
  console.log(`Interviewer membershipId: ${membershipId}`);

  for (const job of jobs) {
    try {
      const created = await createJob(cookie, {
        ...job,
        interviewerMembershipIds: [membershipId],
      });
      console.log(`Created: ${job.title} (id: ${created.id ?? 'unknown'})`);
    } catch (err) {
      console.error(`Failed: ${job.title} -> ${err.message}`);
    }
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
