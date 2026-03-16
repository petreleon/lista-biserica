import { NextRequest, NextResponse } from "next/server";
import { adminDb, Timestamp } from "@/lib/firebase-admin";

/**
 * POST /api/auth/check-invitation
 *
 * Checks if an invitation exists and is valid for the authenticated user.
 * Uses Firebase Admin SDK to bypass Firestore security rules.
 */
export async function POST(req: NextRequest) {
  try {
    const { email, uid } = await req.json() as {
      email: string;
      uid: string;
    };

    // Validation
    if (!email || !uid) {
      return NextResponse.json(
        { error: "Email and user ID are required" },
        { status: 400 }
      );
    }

    const invitationRef = adminDb.collection("invitations").doc(email);
    const invitationSnap = await invitationRef.get();

    if (!invitationSnap.exists) {
      return NextResponse.json(
        {
          valid: false,
          error: "No invitation found for this email",
        },
        { status: 404 }
      );
    }

    const invitationData = invitationSnap.data() as Record<string, unknown> | undefined;

    // Check if invitation is verified (magic link was clicked) or already used
    const isVerified = invitationData?.verified === true;
    const isUsed = invitationData?.used === true;
    const existingUserId = invitationData?.userId as string | undefined;

    if (!isVerified && !isUsed) {
      return NextResponse.json(
        {
          valid: false,
          error: "Invitation not verified. Please click the magic link from the email.",
        },
        { status: 403 }
      );
    }

    // Check if already used by different user
    if (isUsed && existingUserId !== uid) {
      return NextResponse.json(
        {
          valid: false,
          error: "This invitation has already been used by another user",
        },
        { status: 403 }
      );
    }

    // Mark invitation as used
    if (!isUsed) {
      await invitationRef.set(
        {
          used: true,
          usedAt: Timestamp.now(),
          userId: uid,
        },
        { merge: true }
      );
    }

    return NextResponse.json({
      valid: true,
      email,
      uid,
    });

  } catch (err: any) {
    console.error("Check invitation error:", err);
    return NextResponse.json(
      {
        valid: false,
        error: err.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}
