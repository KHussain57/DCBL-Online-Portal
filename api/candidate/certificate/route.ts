import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/demo-store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rollNumber = searchParams.get('rollNumber');
  const certType = searchParams.get('certType') as 'MSPC' | 'DIPLOMA' | null;

  if (!rollNumber) {
    return NextResponse.json({ success: false, error: 'Roll number is required' }, { status: 400 });
  }

  const eligibility = store.findEligibilityByRoll(rollNumber, certType || undefined);

  if (!eligibility) {
    return NextResponse.json({
      success: true,
      eligible: false,
      message: 'Class roll number is not found in the pre-approved certificate eligibility roster.'
    });
  }

  const applications = store.getCertificateApplications();
  const existingApp = applications.find(
    a => a.rollNumber.toUpperCase().trim() === rollNumber.toUpperCase().trim() &&
         (!certType || a.certificateType === certType)
  );

  return NextResponse.json({
    success: true,
    eligible: true,
    student: eligibility,
    existingApplication: existingApp || null
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rollNumber, fullName, certificateType, yearOfPassing, grade, email, mobile, address, paymentUtr } = body;

    if (!rollNumber || !certificateType || !fullName || !mobile || !paymentUtr) {
      return NextResponse.json({ success: false, error: 'All mandatory fields (Roll, Name, Type, Mobile, Payment UTR) are required' }, { status: 400 });
    }

    const eligible = store.findEligibilityByRoll(rollNumber, certificateType as 'MSPC' | 'DIPLOMA');
    if (!eligible) {
      return NextResponse.json({
        success: false,
        error: 'Candidate is not pre-approved for this certificate type. Contact institute administration.'
      }, { status: 403 });
    }

    const applications = store.getCertificateApplications();
    const existingActive = applications.find(
      a => a.rollNumber.toUpperCase().trim() === rollNumber.toUpperCase().trim() &&
           a.certificateType === certificateType &&
           (a.status === 'PENDING' || a.status === 'APPROVED' || a.status === 'ISSUED')
    );

    if (existingActive) {
      return NextResponse.json({
        success: false,
        error: `An application (${existingActive.id}) for this certificate is already ${existingActive.status.toLowerCase()}.`,
        existingApplication: existingActive
      }, { status: 409 });
    }

    const newApp = store.addCertificateApplication({
      rollNumber: rollNumber.trim().toUpperCase(),
      fullName: fullName.trim(),
      certificateType: certificateType as 'MSPC' | 'DIPLOMA',
      yearOfPassing: yearOfPassing || eligible.yearOfPassing || '2024',
      grade: grade || eligible.grade || 'Passed',
      email: email ? email.trim() : '',
      mobile: mobile.trim(),
      address: address ? address.trim() : '',
      paymentUtr: paymentUtr.trim(),
      appliedDate: '15 August 2027'
    });

    return NextResponse.json({
      success: true,
      message: 'Certificate application submitted successfully.',
      application: newApp
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Server error' }, { status: 500 });
  }
}