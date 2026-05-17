import { NextResponse } from "next/server"
import { sign } from "jsonwebtoken"
import clientPromise from "@/lib/mongodb"

const SECRET_KEY = "myUltraSecureAndSuperLongSecretKey123!@#$%^&*()"

export async function POST(request) {
  try {
    const { animeId, episodeNumber, isSubbed } = await request.json()

    if (!animeId || !episodeNumber || isSubbed === undefined) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("to_watch_anime")

    // Find the specific episode in the episodes array
    const anime = await db
      .collection("anime")
      .findOne(
        { anime_id: Number.parseInt(animeId, 10) },
        { projection: { episodes: { $elemMatch: { no: Number.parseInt(episodeNumber, 10) } } } },
      )


    if (!anime || !anime.episodes || !anime.episodes[0]) {
      return NextResponse.json({ error: "Episode not found" }, { status: 404 })
    }

    // Get the appropriate link based on sub/dub preference and ensure it's an absolute URL
    let episodeUrl = isSubbed ? anime.episodes[0].sub_link : anime.episodes[0].dub_link

    // Add https: if the URL starts with //
    if (episodeUrl.startsWith("//")) {
      episodeUrl = "https:" + episodeUrl
    }
    // Add https:// if the URL doesn't start with http(s)
    else if (!episodeUrl.startsWith("http")) {
      episodeUrl = "https://" + episodeUrl
    }

    if (!episodeUrl) {
      return NextResponse.json({ error: "Video URL not available" }, { status: 404 })
    }

    // if (!process.env.JWT_SECRET_KEY) {
    //   throw new Error("JWT_SECRET_KEY is not defined")
    // }

    // Sign the token with the episode URL
    const token = sign(
      {
        animeId,
        episodeNumber,
        url: episodeUrl,
        exp: Math.floor(Date.now() / 1000) + 20 * 60, // 20 minutes expiration
      },
      "myUltraSecureAndSuperLongSecretKey123!@#$%^&*()",
    )

    return NextResponse.json({
      token,
      url: `/api/video/${token}`,
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to generate secure URL",
        details: error.message,
      },
      { status: 500 },
    )
  }
}

