import nodemailer from 'nodemailer';
import { problem } from '../order-service.js';

const smtpPass = process.env.SMTP_PASS ? process.env.SMTP_PASS.replace(/\s+/g, '') : '';
const smtpPort = Number(process.env.SMTP_PORT || 587);
const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: smtpPass,
      },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    })
  : nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: smtpPass,
      },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });

export async function sendOtpEmail(email, otp, actionType = 'Verification') {
  const subject = `Your KITVERSE ${actionType} Code`;
  const text = `Your one-time ${actionType.toLowerCase()} code is: ${otp}\nThis code expires in 15 minutes.`;
  const html = `
        <div style="font-family: 'Courier New', Courier, monospace; max-width: 600px; margin: 0 auto; background-color: #1c1b1c; color: #ffffff; padding: 40px 20px; text-align: center; border: 1px solid #313031;">
          <div style="margin-bottom: 30px;">
            <h2 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #ffffff;">KITVERSE</h2>
            <p style="margin: 5px 0 0 0; font-size: 10px; letter-spacing: 4px; color: #888888; text-transform: uppercase;">Atelier Specimen Series</p>
          </div>
          
          <div style="background-color: #ffffff; color: #1c1b1c; padding: 40px 20px; margin: 0 auto; max-width: 400px;">
            <p style="margin: 0 0 15px 0; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #666666;">${actionType} Code</p>
            <h1 style="margin: 0; font-size: 48px; font-weight: 800; letter-spacing: 8px; color: #1c1b1c;">${otp}</h1>
          </div>
          
          <div style="margin-top: 30px; border-top: 1px solid #313031; padding-top: 20px;">
            <p style="margin: 0; font-size: 11px; color: #888888; text-transform: uppercase; letter-spacing: 1px;">This secure token expires in 15 minutes.</p>
            <p style="margin: 10px 0 0 0; font-size: 11px; color: #666666;">If you did not request archive access, please ignore this dispatch.</p>
          </div>
        </div>
      `;

  if (process.env.BREVO_API_KEY) {
    try {
      const senderEmail = process.env.BREVO_FROM || process.env.SMTP_USER;
      if (!senderEmail) throw new Error('BREVO_FROM (or SMTP_USER) is required');
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'KITVERSE', email: senderEmail },
          to: [{ email }],
          subject,
          textContent: text,
          htmlContent: html,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Brevo HTTP ${res.status}: ${body}`);
      }
      console.log(`Sent real OTP email via Brevo to ${email}`);
      return;
    } catch (err) {
      console.error(`Failed to send OTP email via Brevo: ${err.message}`);
      throw problem(503, 'Email could not be delivered. Please request a new code.');
    }
  }

  if (process.env.RESEND_API_KEY) {
    try {
      const fromAddress = process.env.RESEND_FROM || 'KITVERSE <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from: fromAddress, to: [email], subject, text, html }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Resend HTTP ${res.status}: ${body}`);
      }
      console.log(`Sent real OTP email via Resend to ${email}`);
      return;
    } catch (err) {
      console.error(`Failed to send OTP email via Resend: ${err.message}`);
      throw problem(503, 'Email could not be delivered. Please request a new code.');
    }
  }

  if (!process.env.SMTP_USER) {
    if(process.env.NODE_ENV==='production') throw problem(503,'Email delivery is not configured.');
    console.log(`\n=================================================`);
    console.log(`[MOCK EMAIL] OTP for ${email}: ${otp}`);
    console.log(`(Configure SMTP_USER and SMTP_PASS in .env to send real emails)`);
    console.log(`=================================================\n`);
    return;
  }
  try {
    await transporter.sendMail({
      from: `"KITVERSE Archive" <${process.env.SMTP_USER}>`,
      to: email,
      subject,
      text,
      html
    });
    console.log(`Sent real OTP email to ${email}`);
  } catch (err) {
    console.error(`Failed to send OTP email: ${err.message}`);
    throw problem(503,'Email could not be delivered. Please request a new code.');
  }
}
