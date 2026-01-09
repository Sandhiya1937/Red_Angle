import { ENV } from "../config/env";

// Base HTML email template wrapper
export const createEmailTemplate = (content: string, subject: string) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
            body {
                font-family: 'Arial', sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
            }
            .email-container {
                background-color: #ffffff;
                border-radius: 10px;
                box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
                overflow: hidden;
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                text-align: center;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                font-weight: 300;
            }
            .content {
                padding: 40px 30px;
            }
            .content h2 {
                color: #667eea;
                border-bottom: 2px solid #f0f0f0;
                padding-bottom: 10px;
                margin-bottom: 25px;
            }
            .highlight-box {
                background-color: #f8f9ff;
                border-left: 4px solid #667eea;
                padding: 15px 20px;
                margin: 20px 0;
                border-radius: 0 5px 5px 0;
            }
            .button {
                display: inline-block;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 25px;
                margin: 20px 0;
                font-weight: bold;
                text-align: center;
            }
            .footer {
                background-color: #f8f9fa;
                padding: 30px;
                text-align: center;
                font-size: 12px;
                color: #666;
                border-top: 1px solid #e9ecef;
            }
            .footer p {
                margin: 5px 0;
            }
            .divider {
                height: 1px;
                background-color: #e9ecef;
                margin: 30px 0;
            }
            .contact-info {
                background-color: #f8f9ff;
                padding: 20px;
                border-radius: 5px;
                margin: 20px 0;
            }
            .otp-code {
                background: #007bff;
                color: white;
                padding: 20px;
                border-radius: 8px;
                text-align: center;
                margin: 20px 0;
                font-family: 'Courier New', monospace;
                letter-spacing: 2px;
                font-size: 24px;
                font-weight: bold;
            }
        </style>
    </head>
    <body>
        <div class="email-container">
            <div class="header">
                <h1>${ENV.COMPANY_NAME}</h1>
                <p>PG Management System</p>
            </div>
            
            <div class="content">
                ${content}
                
                <div class="divider"></div>
                
                <div class="contact-info">
                    <h3 style="margin-top: 0; color: #667eea;">Need Help?</h3>
                    <p>If you have any questions or concerns, please don't hesitate to contact our support team.</p>
                </div>
            </div>
            
            <div class="footer">
                <p><strong>This is an automated email. Please do not reply to this message.</strong></p>
                <p>© ${new Date().getFullYear()} ${ENV.COMPANY_NAME}. All rights reserved.</p>
                <p>Visit us at: <a href="${ENV.COMPANY_WEBSITE}" style="color: #667eea;">${ENV.COMPANY_WEBSITE}</a></p>
                
                <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd;">
                    <p style="font-size: 11px; color: #888;">
                        <strong>Terms and Conditions:</strong><br>
                        By using our services, you agree to our terms and conditions. 
                        This email contains confidential information intended solely for the recipient. 
                        If you have received this email in error, please notify us immediately and delete this email.
                    </p>
                </div>
                
                <div style="margin-top: 15px;">
                    <p style="font-size: 11px; color: #888;">
                        <strong>Privacy Notice:</strong><br>
                        We respect your privacy and handle your personal information in accordance with our privacy policy. 
                        Your data is secure and will not be shared with third parties without your consent.
                    </p>
                </div>
            </div>
        </div>
    </body>
    </html>
  `;
};

// Member approval email template
export const createApprovalEmailContent = (
  memberName: string,
  memberId: string,
  pgName: string,
  pgLocation: string,
  roomNo?: string,
  rentAmount?: number,
  advanceAmount?: number,
  dateOfJoining?: Date,
  rentType?: "LONG_TERM" | "SHORT_TERM",
  pricePerDay?: number,
  dateOfRelieving?: Date,
  otpCode?: string
) => {
  const formatDate = (date?: Date) => {
    if (!date)
      return new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return "N/A";
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const calculateShortTermTotal = () => {
    if (
      rentType === "SHORT_TERM" &&
      pricePerDay &&
      dateOfJoining &&
      dateOfRelieving
    ) {
      const joiningDateObj = new Date(dateOfJoining);
      const endingDateObj = new Date(dateOfRelieving);
      const timeDifference = endingDateObj.getTime() - joiningDateObj.getTime();
      const numberOfDays = Math.ceil(timeDifference / (1000 * 3600 * 24));
      return numberOfDays * pricePerDay;
    }
    return 0;
  };

  const shortTermTotal = calculateShortTermTotal();

  return `
    <h2>🎉 Congratulations! Your Application Has Been Approved</h2>
    
    <p>Dear ${memberName},</p>
    
    <p>We are pleased to inform you that your application for accommodation has been <strong>approved</strong>!</p>
    
    <div class="highlight-box">
        <h3 style="margin-top: 0; color: #28a745;">✅ Application Details:</h3>
        <p><strong>Member ID:</strong> ${memberId}</p>
        <p><strong>PG Name:</strong> ${pgName}</p>
        <p><strong>PG Location:</strong> ${pgLocation}</p>
        <p><strong>Rent Type:</strong> ${
          rentType === "SHORT_TERM" ? "Short Term" : "Long Term"
        }</p>
        ${
          roomNo
            ? `<p><strong>Room Number:</strong> ${roomNo}</p>`
            : "<p><strong>Room:</strong> Will be assigned soon</p>"
        }
        ${
          rentType === "LONG_TERM" && roomNo && rentAmount
            ? `<p><strong>Monthly Rent:</strong> ${formatCurrency(
                rentAmount
              )}</p>`
            : ""
        }
        ${
          rentType === "SHORT_TERM" && pricePerDay
            ? `<p><strong>Daily Rate:</strong> ${formatCurrency(
                pricePerDay
              )}</p>`
            : ""
        }
        ${
          advanceAmount
            ? `<p><strong>Advance Amount:</strong> ${formatCurrency(
                advanceAmount
              )}</p>`
            : ""
        }
        <p><strong>Date of Joining:</strong> ${formatDate(dateOfJoining)}</p>
        ${
          rentType === "SHORT_TERM" && dateOfRelieving
            ? `<p><strong>Stay Until:</strong> ${formatDate(dateOfRelieving)}</p>`
            : ""
        }
        <p><strong>Status:</strong> <span style="color: #28a745; font-weight: bold;">Approved ✅</span></p>
    </div>
    
    <p>Your journey with us begins now! Please keep your Member ID safe as you'll need it for all future communications and transactions.</p>
    
    <div class="highlight-box" style="background-color: #fff3cd; border-left-color: #ffc107;">
        <h4 style="margin-top: 0; color: #856404;">💰 Payment Information:</h4>
        <ul style="margin-bottom: 0;">
            ${
              advanceAmount
                ? `<li><strong>Advance Payment:</strong> ${formatCurrency(
                    advanceAmount
                  )} (to be paid before check-in)</li>`
                : ""
            }
            ${
              rentType === "LONG_TERM" && roomNo && rentAmount
                ? `<li><strong>Monthly Rent:</strong> ${formatCurrency(
                    rentAmount
                  )} (due on the same date each month as your joining date)</li>`
                : ""
            }
            ${
              rentType === "SHORT_TERM" && shortTermTotal > 0
                ? `<li><strong>Total Amount for Stay:</strong> ${formatCurrency(
                    shortTermTotal
                  )} (already paid and approved)</li>`
                : ""
            }
            <li>Payment details and preferred methods will be shared separately</li>
            <li>Please keep all payment receipts for future reference</li>
        </ul>
    </div>
    
    <div class="highlight-box" style="background-color: #e7f3ff; border-left-color: #007bff;">
        <h4 style="margin-top: 0; color: #004085;">📋 Next Steps:</h4>
        <ul style="margin-bottom: 0;">
            <li><strong>Check-in Date:</strong> ${formatDate(dateOfJoining)}</li>
            ${
              rentType === "SHORT_TERM"
                ? `<li><strong>Check-out Date:</strong> ${
                    dateOfRelieving ? formatDate(dateOfRelieving) : "To be confirmed"
                  }</li>
             <li>✅ <strong>Payment Status:</strong> Your payment has been processed and approved</li>`
                : `<li>Complete the advance payment before your joining date</li>
             <li>Monthly rent will be due on the same date each month as your joining date</li>`
            }
            <li>You will receive further instructions about check-in procedures</li>
            <li>Please bring all required documents during check-in</li>
            <li>Contact our support team for any immediate questions</li>
        </ul>
    </div>
    
    <p>Welcome to the ${ENV.COMPANY_NAME} family! We look forward to providing you with a comfortable and safe living experience.</p>
    
    ${
      rentType === "LONG_TERM" && otpCode
        ? `
    <div class="highlight-box" style="background-color: #d4edda; border-left-color: #28a745;">
        <h4 style="margin-top: 0; color: #155724;">🔐 Account Access Information</h4>
        <p style="margin-bottom: 15px;">You can now access your member portal using your email and the temporary OTP below:</p>
        
        <div class="otp-code">
          ${otpCode}
        </div>
        <p style="text-align: center; margin: 10px 0; font-size: 14px; color: #666;">
          Your Initial Setup OTP
        </p>
        
        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 15px 0;">
          <p style="margin: 0; color: #856404; font-size: 14px;">
            <strong>⚠️ Important Security Instructions:</strong><br>
            • This OTP is valid for <strong>24 hours only</strong><br>
            • Use this OTP as your temporary password for first-time login<br>
            • After logging in, you'll be asked to create a secure password<br>
            • Do not share this OTP with anyone<br>
            • If you don't use this OTP within 24 hours, contact support for a new one
          </p>
        </div>
        
        <div style="background: #e7f3ff; border-left: 4px solid #007bff; padding: 15px; margin: 15px 0;">
          <p style="margin: 0; color: #004085; font-size: 14px;">
            <strong>📱 How to Access Your Account:</strong><br>
            1. Visit the member login page<br>
            2. Enter your email: <strong>${memberName
              .toLowerCase()
              .replace(/\s+/g, "")}@email.com</strong> (use your registered email)<br>
            3. Click "Login with OTP" option<br>
            4. Enter the OTP code above<br>
            5. Set up your permanent password
          </p>
        </div>
    </div>
    `
        : ""
    }
    
    <p>Best regards,<br>
    <strong>The ${ENV.COMPANY_NAME} Team</strong></p>
  `;
};

// Member rejection email template
export const createRejectionEmailContent = (
  memberName: string,
  pgType: string
) => {
  return `
    <h2>Application Update</h2>
    
    <p>Dear ${memberName},</p>
    
    <p>Thank you for your interest in our ${pgType.toLowerCase()} PG accommodation services.</p>
    
    <p>After careful consideration of your application, we regret to inform you that we are unable to offer you accommodation at this time.</p>
    
    <div class="highlight-box" style="background-color: #f8d7da; border-left-color: #dc3545;">
        <h4 style="margin-top: 0; color: #721c24;">📝 Application Status: Not Approved</h4>
        <p style="margin-bottom: 0;">Unfortunately, your application does not meet our current requirements or all available spaces have been filled.</p>
    </div>
    
    <div class="highlight-box">
        <h4 style="margin-top: 0; color: #667eea;">🔄 What's Next?</h4>
        <ul style="margin-bottom: 0;">
            <li>You may reapply in the future when new openings become available</li>
            <li>Consider exploring our other PG locations that might suit your needs</li>
            <li>Contact us if you'd like feedback on your application</li>
            <li>We'll keep your details on file for future opportunities (if desired)</li>
        </ul>
    </div>
    
    <p>We appreciate the time you took to apply and wish you the best in finding suitable accommodation.</p>
    
    <p>If you have any questions about this decision or would like to discuss alternative options, please feel free to contact our support team.</p>
    
    <p>Thank you for considering ${ENV.COMPANY_NAME}.</p>
    
    <p>Best regards,<br>
    <strong>The ${ENV.COMPANY_NAME} Team</strong></p>
  `;
};

// Password reset OTP email template
export const createPasswordResetEmailContent = (
  email: string,
  otpCode: string,
  resetLink: string
) => {
  return `
    <h2>🔐 Password Reset Request</h2>

    <p>Dear ${email},</p>

    <p>
      We received a request to reset your password for your <strong>Red Angle</strong> account.
    </p>

    <p>
      <strong>🔑 Your Password Reset OTP</strong><br />
      <span style="font-size: 20px; letter-spacing: 2px;">
        ${otpCode}
      </span>
    </p>

    <p>
      Reset your password here:
      <br />
      <a href="${resetLink}">
        ${resetLink}
      </a>
    </p>

    <p><strong>⚠️ This OTP expires in 15 minutes.</strong></p>
  `;
};

// Welcome email template for new registrations
export const createWelcomeEmailContent = (
  userName: string,
  tempPassword?: string
) => {
  return `
    <h2>🎉 Welcome to ${ENV.COMPANY_NAME}!</h2>
    
    <p>Dear ${userName},</p>
    
    <p>Welcome to the ${ENV.COMPANY_NAME} family! We're excited to have you as part of our community.</p>
    
    <div class="highlight-box">
        <h3 style="margin-top: 0; color: #28a745;">✅ Your Registration is Complete</h3>
        <p>Your account has been successfully created and you can now access all our services.</p>
    </div>
    
    ${
      tempPassword
        ? `
    <div class="highlight-box" style="background-color: #e7f3ff; border-left-color: #007bff;">
        <h4 style="margin-top: 0; color: #004085;">🔐 Your Account Credentials</h4>
        <p><strong>Email:</strong> Your registered email address</p>
        <p><strong>Temporary Password:</strong></p>
        <div class="otp-code">
          ${tempPassword}
        </div>
        <p style="text-align: center; margin: 10px 0; font-size: 14px; color: #666;">
          Please change this password after your first login
        </p>
    </div>
    
    <div class="highlight-box" style="background-color: #fff3cd; border-left-color: #ffc107;">
        <h4 style="margin-top: 0; color: #856404;">🔒 Security Reminder</h4>
        <ul style="margin-bottom: 0;">
            <li>Change your password immediately after first login</li>
            <li>Choose a strong password with at least 8 characters</li>
            <li>Include uppercase, lowercase, numbers, and special characters</li>
            <li>Never share your login credentials with anyone</li>
        </ul>
    </div>
    `
        : ""
    }
    
    <div class="highlight-box">
        <h4 style="margin-top: 0; color: #667eea;">🚀 What You Can Do Now:</h4>
        <ul style="margin-bottom: 0;">
            <li>Access your member dashboard</li>
            <li>View your accommodation details</li>
            <li>Track your payment history</li>
            <li>Submit service requests</li>
            <li>Update your profile information</li>
            <li>Contact our support team anytime</li>
        </ul>
    </div>
    
    <p>We're committed to providing you with the best possible experience. If you have any questions or need assistance, our support team is always here to help.</p>
    
    <p>Thank you for choosing ${ENV.COMPANY_NAME}. We look forward to serving you!</p>
    
    <p>Best regards,<br>
    <strong>The ${ENV.COMPANY_NAME} Team</strong></p>
  `;
};

// Payment confirmation email template
export const createPaymentConfirmationEmailContent = (
  memberName: string,
  amount: number,
  paymentMethod: string,
  transactionId?: string,
  month?: number,
  year?: number,
  paymentType: string = "Monthly Rent"
) => {
  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const getMonthName = (month?: number) => {
    if (!month) return "N/A";
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return months[month - 1] || "N/A";
  };

  return `
    <h2>✅ Payment Confirmation</h2>
    
    <p>Dear ${memberName},</p>
    
    <p>We have successfully received your payment. Thank you for your prompt payment!</p>
    
    <div class="highlight-box" style="background-color: #d4edda; border-left-color: #28a745;">
        <h3 style="margin-top: 0; color: #155724;">💰 Payment Details</h3>
        <p><strong>Amount Paid:</strong> ${formatCurrency(amount)}</p>
        <p><strong>Payment Type:</strong> ${paymentType}</p>
        ${
          month && year
            ? `<p><strong>For Period:</strong> ${getMonthName(month)} ${year}</p>`
            : ""
        }
        <p><strong>Payment Method:</strong> ${paymentMethod}</p>
        ${
          transactionId
            ? `<p><strong>Transaction ID:</strong> ${transactionId}</p>`
            : ""
        }
        <p><strong>Payment Date:</strong> ${new Date().toLocaleDateString(
          "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
          }
        )}</p>
        <p><strong>Status:</strong> <span style="color: #28a745; font-weight: bold;">Confirmed ✅</span></p>
    </div>
    
    <div class="highlight-box">
        <h4 style="margin-top: 0; color: #667eea;">📄 Important Information:</h4>
        <ul style="margin-bottom: 0;">
            <li>Keep this email as your payment receipt</li>
            <li>Your payment has been recorded in our system</li>
            <li>You can view all payment history in your member portal</li>
            <li>Contact us if you notice any discrepancies</li>
        </ul>
    </div>
    
    <div class="highlight-box" style="background-color: #e7f3ff; border-left-color: #007bff;">
        <h4 style="margin-top: 0; color: #004085;">🗓️ Next Payment Reminder</h4>
        <p style="margin-bottom: 0;">
            ${
              paymentType === "Monthly Rent" && month && year
                ? `Your next monthly rent payment will be due on the same date next month (${getMonthName(
                    month === 12 ? 1 : month + 1
                  )} ${month === 12 ? year + 1 : year}).`
                : "We will notify you when your next payment is due."
            }
        </p>
    </div>
    
    <p>Thank you for being a valued member of ${ENV.COMPANY_NAME}. We appreciate your timely payments!</p>
    
    <p>Best regards,<br>
    <strong>The ${ENV.COMPANY_NAME} Accounts Team</strong></p>
  `;
};


// Quotation wrapper template
export const quotationApprovalEmailTemplate = (
  content: string,
  subject: string
) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
            body {
                font-family: 'Arial', sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
            }
            .email-container {
                background-color: #ffffff;
                border-radius: 10px;
                box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
                overflow: hidden;
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                text-align: center;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                font-weight: 300;
            }
            .content {
                padding: 40px 30px;
            }
            .content h2 {
                color: #667eea;
                border-bottom: 2px solid #f0f0f0;
                padding-bottom: 10px;
                margin-bottom: 25px;
            }
            .highlight-box {
                background-color: #f8f9ff;
                border-left: 4px solid #667eea;
                padding: 15px 20px;
                margin: 20px 0;
                border-radius: 0 5px 5px 0;
            }
            .button {
                display: inline-block;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 25px;
                margin: 20px 0;
                font-weight: bold;
                text-align: center;
            }
            .footer {
                background-color: #f8f9fa;
                padding: 30px;
                text-align: center;
                font-size: 12px;
                color: #666;
                border-top: 1px solid #e9ecef;
            }
            .footer p {
                margin: 5px 0;
            }
            .divider {
                height: 1px;
                background-color: #e9ecef;
                margin: 30px 0;
            }
            .contact-info {
                background-color: #f8f9ff;
                padding: 20px;
                border-radius: 5px;
                margin: 20px 0;
            }
            .otp-code {
                background: #007bff;
                color: white;
                padding: 20px;
                border-radius: 8px;
                text-align: center;
                margin: 20px 0;
                font-family: 'Courier New', monospace;
                letter-spacing: 2px;
                font-size: 24px;
                font-weight: bold;
            }
        </style>
    </head>
    <body>
        <div class="email-container">
            <div class="header">
                <h1>${ENV.COMPANY_NAME}</h1>
                <p>PG Management System</p>
            </div>
            
            <div class="content">
                ${content}
                
                <div class="divider"></div>
                
                <div class="contact-info">
                    <h3 style="margin-top: 0; color: #667eea;">Need Help?</h3>
                    <p>If you have any questions or concerns, please don't hesitate to contact our support team.</p>
                </div>
            </div>
            
            <div class="footer">
                <p><strong>This is an automated email. Please do not reply to this message.</strong></p>
                <p>© ${new Date().getFullYear()} ${ENV.COMPANY_NAME}. All rights reserved.</p>
                <p>Visit us at: <a href="${ENV.COMPANY_WEBSITE}" style="color: #667eea;">${ENV.COMPANY_WEBSITE}</a></p>
                
                <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd;">
                    <p style="font-size: 11px; color: #888;">
                        <strong>Terms and Conditions:</strong><br>
                        By using our services, you agree to our terms and conditions. 
                        This email contains confidential information intended solely for the recipient. 
                        If you have received this email in error, please notify us immediately and delete this email.
                    </p>
                </div>
                
                <div style="margin-top: 15px;">
                    <p style="font-size: 11px; color: #888;">
                        <strong>Privacy Notice:</strong><br>
                        We respect your privacy and handle your personal information in accordance with our privacy policy. 
                        Your data is secure and will not be shared with third parties without your consent.
                    </p>
                </div>
            </div>
        </div>
    </body>
    </html>
  `;
};

// Customer Quotation Welcome Email Template
export const createQuotationWelcomeEmailContent = (
  customer: any,
  quotation: any,
   quotationToken: string,
  notes?: string
) => {
  const frontendBase =
  ENV.FRONTEND_URL ||
  process.env.FRONTEND_URL ||
  "http://localhost:5173";

const quotationViewUrl =
  `${frontendBase.replace(/\/+$/, "")}/quotation/view?token=${quotationToken}`;
  
  return `
    <h2>Welcome, ${customer.firstName}! 🎉</h2>
    
    <p>Thank you for choosing us for your ${customer.eventType}! We're excited to work with you to make your special day unforgettable.</p>
    
    <div class="highlight-box">
      <h3 style="margin-top: 0; color: #667eea;">Your Details</h3>
      <p><strong>Name:</strong> ${customer.firstName} ${customer.lastName}</p>
      <p><strong>Email:</strong> ${customer.email}</p>
      <p><strong>Contact Number:</strong> ${customer.contactNumber}</p>
      <p><strong>Event Type:</strong> ${customer.eventType}</p>
      <p><strong>Event Date:</strong> ${new Date(
        customer.eventDate
      ).toLocaleDateString()}</p>
      <p><strong>Budget:</strong> $${customer.budget || "Not specified"}</p>
      <p><strong>Priority:</strong> <span style="color: #764ba2; font-weight: bold;">${
        customer.priority
      }</span></p>
      ${
        customer.description
          ? `<p><strong>Notes:</strong> ${customer.description}</p>`
          : ""
      }
    </div>
    
    <div class="divider"></div>
    
    <h3 style="color: #667eea;">Quotation Made For You</h3>
    
    <div style="background-color: #f8f9ff; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e0e0ff;">
      <h4 style="margin-top: 0; color: #764ba2;">${quotation.serviceName}</h4>
      <p style="margin: 10px 0;"><strong>Description:</strong> ${
        quotation.description || "N/A"
      }</p>
      <p style="margin: 10px 0;"><strong>Quantity:</strong> ${
        quotation.quantity
      }</p>
      <p style="margin: 10px 0; font-size: 18px; color: #667eea;"><strong>Price:</strong> $${
        quotation.price
      }</p>
      ${
        quotation.combo
          ? `<p style="margin: 10px 0;"><strong>Package:</strong> ${quotation.combo}</p>`
          : ""
      }
      ${
        quotation.terms
          ? `<p style="margin: 10px 0;"><strong>Terms:</strong> ${quotation.terms}</p>`
          : ""
      }
      ${
        notes
          ? `<div style="margin-top: 15px; padding: 12px; background-color: #fffaf0; border-left: 4px solid #ffc107; border-radius: 4px;">
        <h5 style="margin: 0 0 8px 0; color: #856404;">Additional Notes</h5>
        <p style="margin: 0; color: #5c4b1f;">${notes}</p>
      </div>`
          : ""
      }
    </div>
    
    <p style="text-align: center; margin: 30px 0;">
      <a href="${quotationViewUrl }" class="button">View Your Quotation</a>
    </p>
    
    <p style="color: #666; font-size: 14px; text-align: center;">
      If you have any questions about this quotation, please reach out to us directly at your earliest convenience.
    </p>
  `;
};



export const createAdminInvoiceEmailContent = (
  clientName: string,
  invoiceNumber: string,
  token: string,
  amount: number,
  billingDate: Date | string,
  items: Array<{ description: string; quantity: number; price: number }>
) => {
  const formatCurrency = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  const formatDate = (date: Date | string) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  // *** FIXED: use ENV.FRONTEND_URL, fall back only to localhost dev ***
  const frontendBase =
    (ENV as any).FRONTEND_URL ||
    process.env.FRONTEND_URL ||
    "http://localhost:5173";

  const viewInvoiceUrl = `${frontendBase
    .replace(/\/+$/, "")
    .trim()}/invoice/${encodeURIComponent(token)}`;

  return `
    <h2>📄 Invoice from ${ENV.COMPANY_NAME}</h2>
    
    <p>Dear ${clientName},</p>
    
    <p>We have generated an invoice for your recent booking with us. Please review the details below and then open the invoice page to accept or raise any issues.</p>
    
    <div class="highlight-box" style="background-color: #e7f3ff; border-left-color: #007bff;">
        <h3 style="margin-top: 0; color: #004085;">Invoice Summary</h3>
        <p><strong>Invoice Number:</strong> ${invoiceNumber}</p>
        <p><strong>Billing Date:</strong> ${formatDate(billingDate)}</p>
        <p style="font-size: 20px; color: #007bff; margin-top: 15px;">
          <strong>Total Amount:</strong> ${formatCurrency(amount)}
        </p>
    </div>

    ${
      items && items.length > 0
        ? `
    <div class="highlight-box">
        <h4 style="margin-top: 0; color: #667eea;">📋 Invoice Items</h4>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #f8f9ff; border-bottom: 2px solid #667eea;">
              <th style="padding: 10px; text-align: left;">Description</th>
              <th style="padding: 10px; text-align: center;">Qty</th>
              <th style="padding: 10px; text-align: right;">Price</th>
              <th style="padding: 10px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map(
                (item) => `
              <tr style="border-bottom: 1px solid #e9ecef;">
                <td style="padding: 10px;">${item.description}</td>
                <td style="padding: 10px; text-align: center;">${item.quantity}</td>
                <td style="padding: 10px; text-align: right;">${formatCurrency(
                  item.price
                )}</td>
                <td style="padding: 10px; text-align: right;">${formatCurrency(
                  item.quantity * item.price
                )}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
    </div>
    `
        : ""
    }

    <div style="text-align: center; margin: 30px 0;">
      <a href="${viewInvoiceUrl}" class="button">
        View & Respond to Invoice
      </a>
    </div>

    <div class="highlight-box" style="background-color: #fff3cd; border-left-color: #ffc107;">
        <h4 style="margin-top: 0; color: #856404;">💳 Payment & Response</h4>
        <ul style="margin-bottom: 0;">
            <li>Click the button above to open the invoice in your browser</li>
            <li>From that page, you can accept the invoice or raise an issue</li>
            <li>Any issues you submit will be notified to our admin team</li>
        </ul>
    </div>
    
    <p>Thank you for choosing ${ENV.COMPANY_NAME}. We look forward to serving you!</p>
    
    <p>Best regards,<br>
    <strong>The ${ENV.COMPANY_NAME} Team</strong></p>
  `;
};