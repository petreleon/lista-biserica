import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import { adminDb, Timestamp, adminAuth } from "@/lib/firebase-admin";

/**
 * GET /api/auth/verify
 *
 * Verifies magic link token and marks invitation as verified.
 * Uses Firebase Admin SDK to bypass Firestore security rules.
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const token = searchParams.get("token");

    // Validate token presence
    if (!token) {
      return NextResponse.redirect(
        new URL("/login?error=No%20token%20provided", req.url)
      );
    }

    // Verify JWT token
    const payload = await verifyToken(token);

    if (!payload) {
      return NextResponse.redirect(
        new URL("/login?error=Invalid%20or%20expired%20token", req.url)
      );
    }

    const { email, action } = payload;

    // Validate action type
    if (action !== "magic-link") {
      return NextResponse.redirect(
        new URL("/login?error=Invalid%20token%20action", req.url)
      );
    }

    // Get invitation from Firestore using Admin SDK
    const invitationRef = adminDb.collection("invitations").doc(email);
    const invitationSnap = await invitationRef.get();

    if (!invitationSnap.exists) {
      return NextResponse.redirect(
        new URL(`/login?error=No%20invitation%20found%20for%20${encodeURIComponent(email)}`, req.url)
      );
    }

    const invitationData = invitationSnap.data() as Record<string, unknown> | undefined;

    // Mark invitation as verified (not used yet - used after successful login)
    if (!invitationData?.verified) {
      await invitationRef.set(
        {
          verified: true,
          verifiedAt: Timestamp.now(),
        },
        { merge: true }
      );
    }

    // Create or get Firebase user
    let userRecord;
    try {
      userRecord = await adminAuth.getUserByEmail(email);
    } catch (err: any) {
      if (err.code === "auth/user-not-found") {
        // Create new user
        userRecord = await adminAuth.createUser({
          email,
          emailVerified: true,
        });
      } else {
        throw err;
      }
    }

    // Generate Firebase custom token for passwordless login
    const customToken = await adminAuth.createCustomToken(userRecord.uid);

    // Return custom token to client for automatic sign-in
    return NextResponse.json({
      success: true,
      email,
      customToken,
      uid: userRecord.uid,
    });

  } catch (err: any) {
    console.error("Auth verify error:", err);
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(err.message)}`, req.url)
    );
  }
}
