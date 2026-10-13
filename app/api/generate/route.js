import clientPromise from "@/lib/mongodb";

const RESERVED = ["api", "about", "contact", "shorten", "github"];

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: true, message: "Invalid request" }, { status: 400 });
  }

  const url = (body.url || "").trim();
  const shorturl = (body.shorturl || "").trim();

  // validate the long URL
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    parsed = null;
  }
  if (!parsed || !["http:", "https:"].includes(parsed.protocol)) {
    return Response.json(
      { success: false, error: true, message: "Enter a valid URL starting with http:// or https://" },
      { status: 400 }
    );
  }

  // validate the short name
  if (!/^[a-zA-Z0-9_-]{1,50}$/.test(shorturl) || RESERVED.includes(shorturl.toLowerCase())) {
    return Response.json(
      { success: false, error: true, message: "Short URL can only use letters, numbers, - and _ (and not a reserved name)" },
      { status: 400 }
    );
  }

  try {
    const client = await clientPromise;
    const collection = client.db("bitlinks").collection("url");

    const doc = await collection.findOne({ shorturl });
    if (doc) {
      return Response.json({ success: false, error: true, message: "URL already exists!" }, { status: 409 });
    }

    await collection.insertOne({ url: parsed.href, shorturl, createdAt: new Date() });
    return Response.json({ success: true, error: false, message: "URL Generated Successfully" });
  } catch (err) {
    if (err && err.code === 11000) {
      return Response.json({ success: false, error: true, message: "URL already exists!" }, { status: 409 });
    }
    console.error(err);
    return Response.json({ success: false, error: true, message: "Database error. Check the terminal." }, { status: 500 });
  }
}
