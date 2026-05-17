import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request, context) {
  try {
    const { params } = context;
    const animeId = Number.parseInt(params.animeId, 10);

    if (isNaN(animeId)) {
      return NextResponse.json(
        { message: "Invalid animeId", animeId: params.animeId },
        { status: 400 }
      );
    }

    console.log("Querying database with anime_id:", animeId);

    const client = await clientPromise;
    const db = client.db("to_watch_anime");

    // Use `anime_id` instead of `id` in the query
    const query = { anime_id: animeId };
    const anime = await db.collection("anime").findOne(query);

    if (!anime) {
      return NextResponse.json(
        { message: "Anime not found", queriedId: animeId },
        { status: 404 }
      );
    }

    return NextResponse.json({
      anime_id: anime.anime_id,
      episodes: anime.episodes,
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
