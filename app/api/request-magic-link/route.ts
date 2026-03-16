import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { signToken, getTokenExpiry } from "@/lib/jwt";
import { adminDb, Timestamp } from "@/lib/firebase-admin";

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * POST /api/request-magic-link
 *
 * Sends a magic link email for passwordless authentication.
 * Uses Firebase Admin SDK to bypass Firestore security rules.
 */
export async function POST(req: NextRequest) {
  try {
    const { email, browserData } = await req.json() as {
      email: string;
      browserData?: {
        browser?: string;
        os?: string;
        device?: string;
        ip?: string;
        url?: string;
      }
    };

    // Validation
    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    const invitationsRef = adminDb.collection("invitations");
    const invitationRef = invitationsRef.doc(email);
    const invitationSnap = await invitationRef.get();

    // Create invitation if doesn't exist
    if (!invitationSnap.exists) {
      await invitationRef.set({
        email,
        accepted: true,
        used: false,
        invitedBy: "system",
        createdAt: Timestamp.now(),
      });
    }

    // Generate magic link token
    const token = await signToken({
      email,
      action: "magic-link",
      expiresAt: getTokenExpiry(1),
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const magicLink = `${appUrl}/auth/callback?token=${token}`;

    // Build browser info HTML
    const browserInfoHtml = browserData ? `
      <div style="background: #f5f5f5; padding: 10px; border-radius: 5px; font-size: 12px; color: #666;">
        <p><strong>Browser:</strong> ${browserData.browser || 'Unknown'}</p>
        <p><strong>OS:</strong> ${browserData.os || 'Unknown'}</p>
        <p><strong>Device:</strong> ${browserData.device || 'Unknown'}</p>
        <p><strong>IP:</strong> ${browserData.ip || 'Unknown'}</p>
      </div>
    ` : '';

    // Send email
    const { data, error } = await resend.emails.send({
      from: "Lista Zone <onboarding@resend.dev>",
      to: email,
      subject: "🔐 Magic Link - Lista Zone",
      html: buildMagicLinkEmail(magicLink, browserInfoHtml),
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json(
        {
          error: "Failed to send email",
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Magic link sent",
        data: data?.id,
      },
      { status: 201 }
    );

  } catch (err: any) {
    console.error("Magic link error:", err);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: err.message,
      },
      { status: 500 }
    );
  }
}

/**
 * Validates email format
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Builds the magic link email HTML
 */
function buildMagicLinkEmail(magicLink: string, browserInfoHtml: string): string {
  return `
    <h1>Autentificare Lista Zone</h1>
    <p>Ai cerut să te autentifici în aplicația Lista Zone.</p>

    <div style="margin: 30px 0;">
      <a href="${magicLink}" style="display: inline-block; padding: 15px 30px; background: #1976d2; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
        Click aici pentru autentificare
      </a>
    </div>

    <p style="color: #666; font-size: 14px;">
      Sau copiază acest link în browser:<br>
      <a href="${magicLink}">${magicLink}</a>
    </p>

    ${browserInfoHtml}

    <div style="margin-top: 20px; padding: 15px; background: #fff3cd; border-radius: 5px; font-size: 14px;">
      <p>⚠️ <strong>Atenție:</strong> Acest link expiră în 1 oră și poate fi folosit o singură dată.</p>
      <p>Dacă nu ai cerut acest link, ignoră email-ul.</p>
    </div>

    <p style="margin-top: 20px; color: #999; font-size: 12px;">
      Data: ${new Date().toLocaleString('ro-RO')}
    </p>
  `;
}
