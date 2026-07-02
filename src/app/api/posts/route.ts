import { NextResponse } from "next/server";
import { seedPosts } from "@/utils/instagramDb";

export async function GET() {
  return NextResponse.json({
    success: true,
    posts: seedPosts
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, imageUrl, caption, location, filter } = body;

    if (!username || !imageUrl) {
      return NextResponse.json(
        { error: "Username and imageUrl are required." },
        { status: 400 }
      );
    }

    const newPost = {
      id: "post_" + Date.now(),
      username,
      imageUrl,
      caption: caption || "",
      location: location || "",
      timestamp: new Date().toISOString(),
      likes: [],
      comments: [],
      filter: filter || "normal"
    };

    return NextResponse.json({
      success: true,
      post: newPost
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
