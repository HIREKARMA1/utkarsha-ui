import { daysAgoIso } from '@/features/src-work/dates'
import type {
  SrcApplicantRecord,
  SrcEodReport,
  SrcReportEntry,
  SrcScheme,
} from '@/features/src-work/types'

/** The previewed SRC login (dev role "Minati Sahu") maps to this member. */
export const CURRENT_SRC_ID = 'u3'

export const SRC_SCHEME_OPTIONS: SrcScheme[] = [
  { name: 'PM-KISAN', department: 'Agriculture' },
  { name: 'Ayushman Bharat', department: 'Health' },
  { name: 'Old Age Pension', department: 'Social Security' },
  { name: 'Ration Card Update', department: 'Food & Civil Supplies' },
  { name: 'Widow Pension', department: 'Social Security' },
  { name: 'Caste Certificate', department: 'Revenue' },
]

function applicant(
  id: string,
  srcId: string,
  name: string,
  phone: string,
  village: string,
  scheme: string,
  appliedDaysAgo: number,
  updatedDaysAgo: number,
  status: SrcApplicantRecord['status'],
  remark: string,
  documentsPending = '',
): SrcApplicantRecord {
  return {
    id,
    srcId,
    name,
    phone,
    village,
    scheme,
    appliedOn: daysAgoIso(appliedDaysAgo),
    updatedOn: daysAgoIso(updatedDaysAgo),
    status,
    remark,
    documentsPending,
  }
}

export function seedApplicants(): SrcApplicantRecord[] {
  return [
    applicant('sa1', 'u3', 'Gopal Behera', '98670 22001', 'Gopalpur', 'PM-KISAN', 0, 0, 'Under review', 'Aadhaar linked, form uploaded', 'Bank passbook copy'),
    applicant('sa2', 'u3', 'Saraswati Dei', '98670 22002', 'Gopalpur', 'Old Age Pension', 0, 0, 'Approved', 'Documents verified at centre'),
    applicant('sa3', 'u3', 'Ramesh Jena', '98670 22003', 'Haladiapadar', 'Ayushman Bharat', 1, 0, 'Documents pending', 'Family photo still required', 'Family photo'),
    applicant('sa4', 'u3', 'Kabita Sahu', '98670 22004', 'Gopalpur', 'Ration Card Update', 1, 1, 'Applied', 'New member addition'),
    applicant('sa5', 'u3', 'Bikash Swain', '98670 22005', 'Lochapada', 'PM-KISAN', 3, 1, 'Rejected', 'Land record mismatch — advised to correct RoR'),
    applicant('sa6', 'u3', 'Laxmi Pradhan', '98670 22006', 'Gopalpur', 'Old Age Pension', 2, 1, 'Under review', 'Age certificate verification'),
    applicant('sa7', 'u8', 'Hari Prasad Rao', '98670 23001', 'Mansurkota', 'Ayushman Bharat', 0, 0, 'Applied', 'Card enrolment for family of 5'),
    applicant('sa8', 'u8', 'Sabitri Nayak', '98670 23002', 'Mansurkota', 'Widow Pension', 0, 0, 'Documents pending', 'Death certificate awaited', 'Death certificate'),
    applicant('sa9', 'u8', 'Dillip Gouda', '98670 23003', 'Kanamana', 'Caste Certificate', 1, 0, 'Under review', 'Sent to Tahasil office'),
    applicant('sa10', 'u11', 'Pramila Sethi', '98670 24001', 'Haridakhandi', 'Old Age Pension', 1, 1, 'Approved', 'Sanction letter issued'),
    applicant('sa11', 'u11', 'Rabi Narayan Das', '98670 24002', 'Haridakhandi', 'PM-KISAN', 1, 1, 'Documents pending', 'eKYC not completed', 'eKYC at CSC'),
    applicant('sa12', 'u15', 'Mamata Panda', '98670 25001', 'Chandanbada', 'Ration Card Update', 2, 2, 'Applied', 'Address correction'),
    applicant('sa13', 'u15', 'Kailash Behera', '98670 25002', 'Chandanbada', 'Ayushman Bharat', 2, 2, 'Under review', 'Verification by block office'),
  ]
}

function entry(
  a: SrcApplicantRecord,
  action: SrcReportEntry['action'],
  remark = a.remark,
): SrcReportEntry {
  return {
    applicantId: a.id,
    applicantName: a.name,
    phone: a.phone,
    village: a.village,
    scheme: a.scheme,
    action,
    status: a.status,
    remark,
  }
}

export function seedReports(applicants: SrcApplicantRecord[]): SrcEodReport[] {
  const byId = new Map(applicants.map((a) => [a.id, a]))
  const get = (id: string) => byId.get(id)!
  return [
    {
      id: 'sr1',
      reportId: 'SR-1005',
      srcId: 'u8',
      date: daysAgoIso(0),
      submittedAt: '17:40',
      summary:
        'Centre open 10:00–17:00. Two new applications taken and one caste certificate file followed up with Tahasil.',
      challenges: 'Server down for 1 hour on the Ayushman portal.',
      nextPlan: 'Collect death certificate for Sabitri Nayak; re-check Tahasil status.',
      entries: [
        entry(get('sa7'), 'New application'),
        entry(get('sa8'), 'New application'),
        entry(get('sa9'), 'Follow-up'),
      ],
      status: 'Submitted',
    },
    {
      id: 'sr2',
      reportId: 'SR-1004',
      srcId: 'u3',
      date: daysAgoIso(1),
      submittedAt: '17:55',
      summary:
        'Handled ration card and pension cases. One PM-KISAN case rejected due to land record mismatch.',
      challenges: 'Two applicants came without Aadhaar copies.',
      nextPlan: 'Follow up Ayushman Bharat documents for Ramesh Jena.',
      entries: [
        { ...entry(get('sa4'), 'New application'), status: 'Applied' },
        { ...entry(get('sa3'), 'New application'), status: 'Applied', remark: 'Form filled, documents to follow' },
        entry(get('sa5'), 'Status updated'),
        entry(get('sa6'), 'Submitted to department'),
      ],
      status: 'Approved',
      adminNote: 'Good detail per applicant.',
    },
    {
      id: 'sr3',
      reportId: 'SR-1003',
      srcId: 'u11',
      date: daysAgoIso(1),
      submittedAt: '18:10',
      summary: 'Pension sanction received. PM-KISAN eKYC pending.',
      challenges: '',
      nextPlan: 'Guide Rabi Narayan Das to CSC for eKYC.',
      entries: [
        entry(get('sa10'), 'Status updated'),
        entry(get('sa11'), 'New application'),
      ],
      status: 'Returned',
      adminNote: 'Please add the sanction order number in the remark for Pramila Sethi.',
    },
    {
      id: 'sr4',
      reportId: 'SR-1002',
      srcId: 'u15',
      date: daysAgoIso(2),
      submittedAt: '17:20',
      summary: 'Two walk-in applicants registered.',
      challenges: 'Low footfall due to local festival.',
      nextPlan: 'Door-to-door awareness in Chandanbada ward 3.',
      entries: [
        entry(get('sa12'), 'New application'),
        entry(get('sa13'), 'New application'),
      ],
      status: 'Submitted',
    },
  ]
}
