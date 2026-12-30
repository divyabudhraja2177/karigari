import { Share } from 'react-native';
import { Artisan, EarningRecord, Language } from '../types';

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export interface ShareResult {
  shared: boolean;
  error?: string;
}

export async function shareEarningsStatement(params: {
  artisanName: string;
  artisanCode?: string;
  earnings: EarningRecord[];
  language: Language;
}): Promise<ShareResult> {
  const { artisanName, artisanCode, earnings, language } = params;
  const isHindi = language === 'hi';

  const totalEarned = earnings.reduce((sum, e) => sum + e.amount, 0);
  const totalPaid = earnings
    .filter((e) => e.status === 'paid')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalPending = totalEarned - totalPaid;

  const headerLines = [
    isHindi ? 'कारीगरी • कमाई विवरण (Earnings Statement)' : 'Karigari • Earnings Statement',
    `${isHindi ? 'कारीगर' : 'Artisan'}: ${artisanName}${artisanCode ? ` (${artisanCode})` : ''}`,
    `${isHindi ? 'तिथि' : 'Generated'}: ${new Date().toISOString().split('T')[0]}`,
    '----------------------------------------',
    `${isHindi ? 'कुल कमाई' : 'Total Earned'}: ₹${totalEarned.toLocaleString('en-IN')}`,
    `${isHindi ? 'भुगतान हो चुका' : 'Paid'}: ₹${totalPaid.toLocaleString('en-IN')}`,
    `${isHindi ? 'लंबित राशि' : 'Pending'}: ₹${totalPending.toLocaleString('en-IN')}`,
    '----------------------------------------',
    isHindi ? 'लेन-देन विवरण:' : 'Itemized Ledger:',
  ];

  const entryLines =
    earnings.length > 0
      ? earnings.map((e) => {
          const desc = isHindi ? e.hindiDescription : e.description;
          const status =
            e.status === 'paid'
              ? isHindi ? 'भुगतान' : 'Paid'
              : e.status === 'approved'
              ? isHindi ? 'स्वीकृत' : 'Approved'
              : isHindi ? 'गणना' : 'Calculated';
          const ref = e.paymentRef ? ` | Ref: ${e.paymentRef}` : '';
          return `• ${e.date} | ${desc} | ₹${e.amount.toLocaleString('en-IN')} | ${status}${ref}`;
        })
      : [isHindi ? 'कोई लेन-देन उपलब्ध नहीं है।' : 'No earnings records found.'];

  const message = [...headerLines, ...entryLines].join('\n');

  try {
    const result = await Share.share({
      title: isHindi ? 'कारीगरी कमाई विवरण' : 'Karigari Earnings Statement',
      message,
    });
    return { shared: result.action === Share.sharedAction };
  } catch (err) {
    return {
      shared: false,
      error: err instanceof Error ? err.message : 'Unable to share statement',
    };
  }
}

export async function shareImpactCsv(params: {
  artisans: Artisan[];
  cityFilter: string;
  ngoFilter: string;
}): Promise<ShareResult> {
  const { artisans, cityFilter, ngoFilter } = params;

  const headers = [
    'Artisan Code',
    'Name',
    'City',
    'NGO Partner',
    'Baseline Monthly Income (INR)',
    'Current Monthly Income (INR)',
    'Income Gain (INR)',
    'Growth (%)',
    'Bank Account Active',
    'Household Decision Making',
    'Completed Orders',
    'Recorded Hours',
  ];

  const rows = artisans.map((a) => {
    const gain = a.currentMonthlyIncome - a.baselineMonthlyIncome;
    const growthPct =
      a.baselineMonthlyIncome > 0
        ? Math.round((gain / a.baselineMonthlyIncome) * 100)
        : 0;
    return [
      a.artisanCode,
      a.name,
      a.city,
      a.ngoPartner,
      a.baselineMonthlyIncome,
      a.currentMonthlyIncome,
      gain,
      growthPct,
      a.bankAccountActive ? 'Yes' : 'No',
      a.householdDecisionMaking,
      a.totalCompletedOrders,
      a.recordedHours,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csv = [
    `# Karigari Impact Report (City: ${cityFilter}, NGO: ${ngoFilter}, Generated: ${new Date().toISOString().split('T')[0]})`,
    headers.map(escapeCsvCell).join(','),
    ...rows,
  ].join('\n');

  try {
    const result = await Share.share({
      title: 'Karigari Impact Report (CSV)',
      message: csv,
    });
    return { shared: result.action === Share.sharedAction };
  } catch (err) {
    return {
      shared: false,
      error: err instanceof Error ? err.message : 'Unable to export CSV',
    };
  }
}
