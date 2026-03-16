import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { doc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const { email, browserData } = await req.json() as {
      email: string;
      browserData?: {
        browser?: string;
        browserVersion?: string;
        os?: string;
        osVersion?: string;
        device?: string;
        ip?: string;
        url?: string;
      }
    };

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Create/update invitation in Firestore
    const invitationRef = doc(db, "invitations", email);
    await setDoc(invitationRef, {
      email,
      accepted: true,
      used: false,
      invitedBy: "system",
      browserInfo: browserData || null,
      createdAt: Timestamp.now(),
    }, { merge: true });

    const appUrl = browserData?.url || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // Build browser info HTML
    const browserInfoHtml = browserData ? `
      <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h3 style="margin-top: 0;">📱 Informații despre acces:</h3>
        <p><strong>Browser:</strong> ${browserData.browser || 'Unknown'} ${browserData.browserVersion || ''}</p>
        <p><strong>Sistem de operare:</strong> ${browserData.os || 'Unknown'} ${browserData.osVersion || ''}</p>
        <p><strong>Dispozitiv:</strong> ${browserData.device || 'Unknown'}</p>
        <p><strong>IP:</strong> ${browserData.ip || 'Unknown'}</p>
        <p><strong>URL accesat:</strong> <a href="${browserData.url || appUrl}">${browserData.url || appUrl}</a></p>
      </div>
    ` : '';

    // Send email using Resend
    const { data, error } = await resend.emails.send({
      from: "Lista Zone <onboarding@resend.dev>",
      to: email,
      subject: "🔔 Invitație - Lista Zone",
      html: `
        <h1>Bine ai venit la Lista Zone!</h1>
        <p>Ai fost invitat să te alături aplicației noastre de gestionare a zonelor.</p>

        ${browserInfoHtml}

        <div style="margin-top: 20px; padding: 15px; background: #e8f5e9; border-radius: 5px;">
          <p><strong>✅ Contul tău a fost creat!</strong></p>
          <p>Folosește acest email și parola setată pentru a te autentifica.</p>
        </div>

        <div style="margin-top: 20px;">
          <a href="${appUrl}" style="display: inline-block; padding: 12px 24px; background: #1976d2; color: white; text-decoration: none; border-radius: 5px;">
            Accesează Lista Zone
          </a>
        </div>

        <p style="margin-top: 20px; color: #666; font-size: 14px;">
          <strong>Email:</strong> ${email}<br>
          <strong>Data:</strong> ${new Date().toLocaleString('ro-RO')}
        </p>

        <p style="margin-top: 15px;">Mulțumim că te-ai alăturat!</p>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({
        error: "Failed to send email",
        details: error.message
      }, { status: 500 });
    }

    return NextResponse.json({
      message: "Email sent successfully",
      data: data?.id,
    }, { status: 201 });

  } catch (err: any) {
    console.error("Error:", err);
    return NextResponse.json({
      error: "Internal server error",
      details: err.message
    }, { status: 500 });
  }
}
