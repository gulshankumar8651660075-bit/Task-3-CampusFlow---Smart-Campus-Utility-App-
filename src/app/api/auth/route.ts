import { NextResponse } from "next/server";
import { seedUsers } from "@/utils/instagramDb";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username } = body;

    if (!username) {
      return NextResponse.json(
        { error: "Username is required." },
        { status: 400 }
      );
    }

    const cleanUsername = username.toLowerCase().trim();
    const user = seedUsers.find((u) => u.username === cleanUsername);

    // Mock JWT token generation (base64 encoded header.payload.signature)
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = btoa(
      JSON.stringify({
        username: cleanUsername,
        role: "user",
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 // 24h expiration
      })
    );
    const signature = "mock_signature_hash_instaclone_jwt_key_2026";
    const token = `${header}.${payload}.${signature}`;

    return NextResponse.json({
      success: true,
      token,
      user: user || {
        username: cleanUsername,
        name: username.charAt(0).toUpperCase() + username.slice(1),
        email: `${cleanUsername}@instagram.com`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanUsername}`,
        bio: "Just signed up on InstaClone! 🚀",
        followers: [],
        following: []
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
