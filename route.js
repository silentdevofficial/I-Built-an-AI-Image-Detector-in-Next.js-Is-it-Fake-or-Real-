import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }


    const sightengineData = new FormData();
    sightengineData.append("media", file);
    sightengineData.append("models", "genai");
    

    sightengineData.append("api_user", "1590065707");
    sightengineData.append("api_secret", "UJDo4amyCic6EqqCwnUFwjadanH3kuqu");

    const response = await fetch("https://api.sightengine.com/1.0/check.json", {
      method: "POST",
      body: sightengineData,
    });

    const data = await response.json();

    if (data.status === "success") {
      const aiScore = data.type.ai_generated || 0;
      
      return NextResponse.json([
        { label: 'artificial', score: aiScore },
        { label: 'human', score: 1 - aiScore }
      ]);
    } else {
      console.error("Sightengine API Error:", data);
      return NextResponse.json({ error: data.error?.message || "Sightengine API Error" }, { status: 500 });
    }

  } catch (error) {
    console.error("Backend API Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" }, 
      { status: 500 }
    );
  }
}