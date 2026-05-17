import { NextResponse } from "next/server"
import { verify } from "jsonwebtoken"

export async function GET(request, { params }) {
  try {
    const { token } = params
    // if (!process.env.JWT_SECRET_KEY) {
    //   console.error("JWT_SECRET_KEY is not defined")
    //   throw new Error("JWT_SECRET_KEY is not defined")
    // }

    // Verify the token
    const decoded = verify(token, "myUltraSecureAndSuperLongSecretKey123!@#$%^&*()")
    // Check if token is expired
    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return NextResponse.json(
        {
          error: "Token expired",
        },
        { status: 401 },
      )
    }

    // Ensure the URL is absolute
    let redirectUrl = decoded.url
    if (redirectUrl.startsWith("//")) {
      redirectUrl = "https:" + redirectUrl
    } else if (!redirectUrl.startsWith("http")) {
      redirectUrl = "https://" + redirectUrl
    }

    // Redirect to the actual video URL
    return NextResponse.redirect(redirectUrl)
  } catch (error) {
    return NextResponse.json(
      {
        error: "Invalid token",
        details: error.message,
      },
      { status: 401 },
    )
  }
}

