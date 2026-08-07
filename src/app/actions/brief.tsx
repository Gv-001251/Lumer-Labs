"use server";

import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { Resend } from "resend";
import { LogoBriefPDF } from "@/components/LogoBriefPDF";

const resend = new Resend(process.env.RESEND_API_KEY);

interface LogoBriefData {
  clientName: string;
  clientEmail: string;
  brandName: string;
  brandServices: string;
  motivation: string;
  slogan: string;
  missionStatement: string;
  mission: string;
  vision: string;
  values: string;
  strengths: string;
  targetAudience: string;
  targetAge: string;
  targetAttract: string;
  emotions: string;
  keywords: string;
  style: string;
  tone: string;
  audienceType: string;
  logoGoals: string;
  logoSuccess: string;
  colors: string;
  colorPrefs: string;
  typoPrefs: string;
  logoType: string;
  competitors: string;
  inspiration: string;
  links: string;
  additionalInfo: string;
  uploadedLogos: string[]; // array of base64 data URIs
}

export async function submitLogoBrief(data: LogoBriefData) {
  try {
    const { clientName, clientEmail, brandName } = data;

    if (!clientName || !clientEmail || !brandName) {
      return { success: false, error: "Missing required contact or brand name fields" };
    }

    // 1. Compile the PDF to a Node Buffer on the server
    const pdfBuffer = await renderToBuffer(<LogoBriefPDF data={data} />);

    // 2. Dispatch the email via Resend with the PDF attachment
    const emailResult = await resend.emails.send({
      from: "Lumer Labs Briefs <contact@lumerlabs.in>",
      to: "navageevithang@lumerlabs.in",
      replyTo: clientEmail,
      subject: `New Logo Design Brief: ${brandName}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #1c1c1e; border-radius: 10px; background-color: #070708; color: #F5F5F7;">
          <h2 style="color: #ffffff; border-bottom: 1px solid #1c1c1e; padding-bottom: 10px; margin-top: 0;">Logo design brief submission</h2>
          <p>A new Logo Brief Questionnaire has been filled out and submitted by a client.</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px; margin-bottom: 15px;">
            <tr>
              <td style="padding: 6px 0; color: #8E8E93; font-weight: bold; width: 140px;">Client Name:</td>
              <td style="padding: 6px 0; color: #ffffff;">${clientName}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #8E8E93; font-weight: bold;">Client Email:</td>
              <td style="padding: 6px 0; color: #ffffff;"><a href="mailto:${clientEmail}" style="color: #ffffff; text-decoration: underline;">${clientEmail}</a></td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #8E8E93; font-weight: bold;">Brand Name:</td>
              <td style="padding: 6px 0; color: #ffffff;">${brandName}</td>
            </tr>
          </table>
          <p style="color: #8E8E93; font-size: 13px; line-height: 1.5;">
            The complete questionnaire responses and design options have been compiled into a high-quality PDF. Please find the PDF attached to this email.
          </p>
        </div>
      `,
      attachments: [
        {
          filename: `${brandName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_logo_brief.pdf`,
          content: pdfBuffer,
        },
      ],
    });

    if (emailResult.error) {
      console.error("Resend brief dispatch error:", emailResult.error);
      return { success: false, error: emailResult.error.message };
    }

    // 3. Return the base64-encoded PDF so the client can download it
    const pdfBase64 = pdfBuffer.toString("base64");

    return { success: true, pdfBase64 };
  } catch (err: any) {
    console.error("Failed to compile or send Logo Brief:", err);
    return { success: false, error: err.message || "An unexpected error occurred" };
  }
}
