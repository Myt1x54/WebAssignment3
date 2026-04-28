import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Email templates
const emailTemplates = {
  newLead: (leadName, leadEmail) => ({
    subject: 'New Lead Created - Property CRM',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0f172a;">New Lead Alert</h2>
        <p>A new lead has been created in the system:</p>
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Name:</strong> ${leadName}</p>
          <p><strong>Email:</strong> ${leadEmail}</p>
        </div>
        <p>Please log in to the CRM system to view more details.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="color: #64748b; font-size: 12px;">Property Dealer CRM System</p>
      </div>
    `,
  }),

  leadAssignment: (leadName, agentName) => ({
    subject: 'Lead Assigned to You - Property CRM',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0f172a;">Lead Assignment</h2>
        <p>Hi ${agentName},</p>
        <p>A new lead has been assigned to you:</p>
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Lead Name:</strong> ${leadName}</p>
        </div>
        <p>Please contact this lead as soon as possible to qualify them.</p>
        <p style="margin-top: 30px;">
          <a href="http://localhost:3000/dashboard/leads" style="background-color: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
            View Lead Details
          </a>
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="color: #64748b; font-size: 12px;">Property Dealer CRM System</p>
      </div>
    `,
  }),

  followUpReminder: (leadName) => ({
    subject: 'Follow-up Reminder - Property CRM',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0f172a;">Follow-up Reminder</h2>
        <p>You have a follow-up scheduled for:</p>
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <p><strong>Lead Name:</strong> ${leadName}</p>
          <p><strong>Action:</strong> Please contact this lead today to continue the conversation.</p>
        </div>
        <p style="margin-top: 30px;">
          <a href="http://localhost:3000/dashboard/leads" style="background-color: #f59e0b; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
            View Leads
          </a>
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="color: #64748b; font-size: 12px;">Property Dealer CRM System</p>
      </div>
    `,
  }),
};

export const sendEmail = async (recipientEmail, recipientName, templateName, ...args) => {
  try {
    const template = emailTemplates[templateName](...args);

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: recipientEmail,
      ...template,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

export default transporter;
