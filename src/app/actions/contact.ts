"use server";

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface ContactEmailData {
  name: string;
  email: string;
  phone: string;
  message: string;
  categories: string[];
}

export async function sendContactEmail(data: ContactEmailData) {
  try {
    const { name, email, phone, message, categories } = data;

    if (!name || !email || !phone || !message) {
      return { success: false, error: "Missing required fields" };
    }

    const { data: resData, error } = await resend.emails.send({
      from: "Lumer Labs Contact <contact@lumerlabs.in>",
      to: "navageevithang@lumerlabs.in",
      replyTo: email,
      subject: `New Project Inquiry from ${name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #1c1c1e; border-radius: 10px; background-color: #070708; color: #F5F5F7;">
          <h2 style="color: #ffffff; border-bottom: 1px solid #1c1c1e; padding-bottom: 10px; margin-top: 0;">New Project Inquiry</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            <tr>
              <td style="padding: 8px 0; color: #8E8E93; font-weight: bold; width: 150px;">Name:</td>
              <td style="padding: 8px 0; color: #ffffff;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #8E8E93; font-weight: bold;">Email:</td>
              <td style="padding: 8px 0; color: #ffffff;"><a href="mailto:${email}" style="color: #ffffff; text-decoration: underline;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #8E8E93; font-weight: bold;">Phone:</td>
              <td style="padding: 8px 0; color: #ffffff;">${phone}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #8E8E93; font-weight: bold;">Interest Area(s):</td>
              <td style="padding: 8px 0; color: #ffffff;">${categories.length > 0 ? categories.join(", ") : "None specified"}</td>
            </tr>
          </table>
          <div style="margin-top: 30px; border-top: 1px solid #1c1c1e; padding-top: 20px;">
            <h3 style="color: #ffffff; margin-bottom: 10px; margin-top: 0;">Message:</h3>
            <p style="color: #F5F5F7; line-height: 1.6; background-color: #0b0b0d; padding: 15px; border-radius: 8px; border: 1px solid #1c1c1e; margin: 0;">
              ${message.replace(/\n/g, "<br/>")}
            </p>
          </div>
          <p style="font-size: 11px; color: #8E8E93; text-align: center; margin-top: 40px; border-top: 1px solid #1c1c1e; padding-top: 10px; margin-bottom: 0;">
            This email was sent securely from the Lumer Labs website contact drawer via Resend.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return { success: false, error: error.message };
    }

    return { success: true, id: resData?.id };
  } catch (err: any) {
    console.error("Failed to send contact email:", err);
    return { success: false, error: err.message || "An unexpected error occurred" };
  }
}
