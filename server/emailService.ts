import { MailService } from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  throw new Error("SENDGRID_API_KEY environment variable must be set");
}

const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY);

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  text?: string;
  html?: string;
  attachments?: Array<{
    content: string;
    filename: string;
    type: string;
    disposition: string;
  }>;
}

export class EmailService {
  async sendEmail(params: EmailParams): Promise<boolean> {
    try {
      const emailData: any = {
        to: params.to,
        from: params.from,
        subject: params.subject,
      };
      
      if (params.text) emailData.text = params.text;
      if (params.html) emailData.html = params.html;
      if (params.attachments) emailData.attachments = params.attachments;
      
      await mailService.send(emailData);
      console.log(`Email sent successfully to ${params.to}`);
      return true;
    } catch (error: any) {
      console.error('SendGrid email error:', error);
      
      // Log specific SendGrid error details
      if (error.response?.body) {
        console.error('SendGrid error details:', JSON.stringify(error.response.body, null, 2));
      }
      
      // Check for common SendGrid errors
      if (error.code === 403) {
        console.error('SendGrid 403 Forbidden - likely causes:');
        console.error('1. Unverified sender email address');
        console.error('2. Invalid API key permissions');
        console.error('3. Account suspended or restricted');
        console.error(`Current sender email: ${params.from}`);
      }
      
      return false;
    }
  }

  async sendPdfReport(email: string, pdfBuffer: Buffer, auditData: any): Promise<boolean> {
    // Use a verified sender email - SendGrid requires sender verification
    const fromEmail = process.env.FROM_EMAIL || process.env.SENDGRID_VERIFIED_SENDER || 'noreply@yourdomain.com';
    
    return this.sendEmail({
      to: email,
      from: fromEmail,
      subject: 'Your AI-Automation Audit Report',
      html: this.createEmailTemplate(auditData),
      text: `Hello!\n\nThank you for completing your AI-Automation Audit. Please find your personalized report attached as a PDF.\n\nBest regards,\nThe Automation Audit Team`,
      attachments: [
        {
          content: pdfBuffer.toString('base64'),
          filename: 'automation-audit-report.pdf',
          type: 'application/pdf',
          disposition: 'attachment',
        },
      ],
    });
  }

  async sendAutomationRequestToTeam(userEmail: string, pdfBuffer: Buffer, auditData: any): Promise<boolean> {
    // Use a verified sender email - SendGrid requires sender verification
    const fromEmail = process.env.FROM_EMAIL || process.env.SENDGRID_VERIFIED_SENDER || 'noreply@yourdomain.com';
    
    return this.sendEmail({
      to: 'keith@L2-digital.com',
      from: fromEmail,
      subject: `New Automation Request - ${userEmail}`,
      html: this.createAutomationRequestTemplate(userEmail, auditData),
      text: `Hello Keith,\n\nA new automation request has been submitted by ${userEmail}. Please find their automation audit report attached.\n\nUser Email: ${userEmail}\nTop Tasks: ${auditData.topTasks?.map((task: any) => task.name).join(', ')}\n\nBest regards,\nThe Automation Audit System`,
      attachments: [
        {
          content: pdfBuffer.toString('base64'),
          filename: `automation-audit-report-${userEmail.replace('@', '-at-')}.pdf`,
          type: 'application/pdf',
          disposition: 'attachment',
        },
      ],
    });
  }

  private createEmailTemplate(auditData: any): string {
    const topTask = auditData.topTasks?.[0];
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .header { background: #003a50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .highlight { background: #f0f8ff; padding: 15px; border-left: 4px solid #008e97; margin: 20px 0; }
          .footer { background: #f5f5f5; padding: 15px; text-align: center; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Your AI-Automation Audit Report</h1>
        </div>
        
        <div class="content">
          <p>Hello!</p>
          
          <p>Thank you for completing your AI-Automation Audit. Your personalized report is attached as a PDF document.</p>
          
          ${topTask ? `
          <div class="highlight">
            <h3>🎯 Your Top Automation Opportunity</h3>
            <p><strong>${topTask.name}</strong> scored highest in your audit with a priority score of ${topTask.priorityIndex}. This represents your best opportunity for immediate automation impact.</p>
          </div>
          ` : ''}
          
          <p>Your report includes:</p>
          <ul>
            <li>📊 Complete priority rankings for all your tasks</li>
            <li>📈 Interactive quadrant visualization showing impact vs. readiness</li>
            <li>🎯 Detailed recommendations by automation category</li>
            <li>📋 Individual task scores and analysis</li>
          </ul>
          
          <p>We hope this audit helps you identify the most valuable automation opportunities for your team!</p>
          
          <p>Best regards,<br>The Automation Audit Team</p>
        </div>
        
        <div class="footer">
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </body>
      </html>
    `;
  }

  private createAutomationRequestTemplate(userEmail: string, auditData: any): string {
    const topTasks = auditData.topTasks || [];
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .header { background: #003a50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .highlight { background: #f0f8ff; padding: 15px; border-left: 4px solid #008e97; margin: 20px 0; }
          .footer { background: #f5f5f5; padding: 15px; text-align: center; color: #666; }
          .task-list { background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>New Automation Request</h1>
        </div>
        
        <div class="content">
          <p>Hello Keith,</p>
          
          <p>A new automation request has been submitted. The user has completed their automation audit and is requesting help building their automations.</p>
          
          <div class="highlight">
            <h3>📧 Contact Information</h3>
            <p><strong>Email:</strong> ${userEmail}</p>
          </div>
          
          ${topTasks.length > 0 ? `
          <div class="task-list">
            <h3>🎯 Top Priority Tasks for Automation</h3>
            <ol>
              ${topTasks.map((task: any, index: number) => `
                <li><strong>${task.name}</strong> (Priority Score: ${task.priorityIndex.toFixed(1)})</li>
              `).join('')}
            </ol>
          </div>
          ` : ''}
          
          <p>The complete automation audit report is attached as a PDF. Please review the user's results and reach out to discuss their automation needs.</p>
          
          <p>Best regards,<br>The Automation Audit System</p>
        </div>
        
        <div class="footer">
          <p>This is an automated notification from the L2 Digital Automation Audit Tool.</p>
        </div>
      </body>
      </html>
    `;
  }
}

export const emailService = new EmailService();