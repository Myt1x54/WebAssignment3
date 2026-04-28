import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Lead from '@/models/Lead';
import { authMiddleware } from '@/middleware/auth';

export async function GET(req, { params }) {
  try {
    const auth = await authMiddleware(req);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    await connectDB();
    const lead = await Lead.findById(params.id);

    if (!lead) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    // Check permissions
    if (auth.user.role === 'agent' && lead.assignedTo?.toString() !== auth.user.id) {
      return NextResponse.json(
        { error: 'You do not have permission to contact this lead' },
        { status: 403 }
      );
    }

    // Format phone number for WhatsApp (international format)
    // Remove all non-digit characters
    let phoneNumber = lead.phone.replace(/\D/g, '');

    // Assume Pakistan country code if not present
    if (!phoneNumber.startsWith('92') && phoneNumber.length === 10) {
      // Remove leading 0 if present
      if (phoneNumber.startsWith('0')) {
        phoneNumber = phoneNumber.substring(1);
      }
      phoneNumber = '92' + phoneNumber;
    }

    const whatsappUrl = `https://wa.me/${phoneNumber}`;

    return NextResponse.json(
      {
        success: true,
        data: {
          leadId: params.id,
          leadName: lead.name,
          phone: lead.phone,
          whatsappUrl,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('WhatsApp integration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
