import { redirect } from "next/navigation";
import clientPromise from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export default async function Page({ params }) {
  const { shorturl } = await params;

  const client = await clientPromise;
  const collection = client.db("bitlinks").collection("url");
  const doc = await collection.findOne({ shorturl });

  // redirect() must be called outside try/catch
  if (doc) {
    redirect(doc.url);
  }
  redirect("/");
}
