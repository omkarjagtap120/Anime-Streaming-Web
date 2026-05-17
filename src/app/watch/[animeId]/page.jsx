"use client"

import React, { useState, useEffect, Suspense } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Search, Subtitles, Volume2, AlertTriangle } from "lucide-react"

function LoadingState() {
  return (
    <div className="min-h-screen bg-gray-900 text-purple-300 p-4">
      <Skeleton className="w-3/4 h-8 mb-4 bg-gray-700" />
      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-3/4">
          <Skeleton className="w-full aspect-video mb-4 bg-gray-700" />
          <Skeleton className="w-1/4 h-10 bg-gray-700" />
        </div>
        <div className="md:w-1/4">
          <Skeleton className="w-1/2 h-6 mb-4 bg-gray-700" />
          <div className="grid grid-cols-5 gap-2">
            {[...Array(20)].map((_, i) => (
              <Skeleton key={i} className="w-full aspect-square bg-gray-700" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function AnimeContent({
  animeInfo,
  currentEpisode,
  isSubbed,
  iframeUrl,
  subEpisodes,
  dubEpisodes,
  episodeNames,
  handleEpisodeChange,
  toggleSubDub,
  searchTerm,
  setSearchTerm,
}) {
  const filteredEpisodes = (isSubbed ? subEpisodes : dubEpisodes).filter((episode) =>
    episode.toString().includes(searchTerm),
  )

  const currentEpisodeName = episodeNames[currentEpisode - 1]?.title || `Episode ${currentEpisode}`
  const title = animeInfo?.title?.english || animeInfo?.title?.romaji || "Loading..."

  return (
    <div className="min-h-screen bg-gray-900 text-purple-300">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-4 text-purple-400">{title}</h1>
        <div className="flex flex-col md:flex-row gap-8">
          <div className="h-full w-full md:w-3/4 order-1">
            {iframeUrl ? (
              <>
                <h2 className="text-2xl font-semibold mb-4 text-purple-400">{currentEpisodeName}</h2>
                <iframe
                  id="wanime"
                  src={iframeUrl}
                  className="w-full aspect-video"
                  allowFullScreen
                  title={`${currentEpisodeName} (${isSubbed ? "Sub" : "Dub"})`}
                />
              </>
            ) : (
              <Alert variant="destructive" className="bg-red-900 border-red-500">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Video Unavailable</AlertTitle>
                <AlertDescription>
                  {isSubbed ? "Subbed" : "Dubbed"} version is not available for this episode.
                </AlertDescription>
              </Alert>
            )}
            <div className="mt-4 flex justify-between items-center">
              <Button
                onClick={toggleSubDub}
                className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2"
                disabled={subEpisodes.length === 0 || dubEpisodes.length === 0}
              >
                {isSubbed ? <Subtitles size={20} /> : <Volume2 size={20} />}
                Switch to {isSubbed ? "Dub" : "Sub"}
              </Button>
              <span className="text-yellow-400">
                {subEpisodes.length > 0 && `${subEpisodes.length} Subbed`}
                {subEpisodes.length > 0 && dubEpisodes.length > 0 && " | "}
                {dubEpisodes.length > 0 && `${dubEpisodes.length} Dubbed`}
                {subEpisodes.length === 0 && dubEpisodes.length === 0 && "No episodes available"}
              </span>
            </div>
          </div>
          <div className="w-full md:w-1/4 order-2">
            <h2 className="text-2xl font-semibold mb-4 text-purple-400">{isSubbed ? "Subbed" : "Dubbed"} Episodes</h2>
            <div className="mb-4 relative">
              <Input
                type="text"
                placeholder="Search episode..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-800 text-purple-300 border-purple-500"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-400" size={20} />
            </div>
            {filteredEpisodes.length > 0 ? (
              <div className="grid grid-cols-5 gap-2 max-h-[60vh] overflow-y-auto pr-2">
                {filteredEpisodes.map((episode) => (
                  <Button
                    key={episode}
                    onClick={() => handleEpisodeChange(episode)}
                    variant={currentEpisode === episode ? "default" : "outline"}
                    className={`aspect-square p-1 flex items-center justify-center ${
                      currentEpisode === episode ? "bg-purple-600 text-white" : "bg-gray-800 text-purple-300"
                    }`}
                    title={episodeNames[episode - 1]?.title || `Episode ${episode}`}
                  >
                    {episode}
                  </Button>
                ))}
              </div>
            ) : (
              <Alert className="bg-yellow-900 border-yellow-500">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>No Episodes Available</AlertTitle>
                <AlertDescription>
                  {isSubbed ? "Subbed" : "Dubbed"} episodes are not available for this anime.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function WatchAnimePage() {
  const { animeId } = useParams()
  const searchParams = useSearchParams()
  const [animeInfo, setAnimeInfo] = useState(null)
  const [currentEpisode, setCurrentEpisode] = useState(1)
  const [subEpisodes, setSubEpisodes] = useState([])
  const [dubEpisodes, setDubEpisodes] = useState([])
  const [episodeNames, setEpisodeNames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isSubbed, setIsSubbed] = useState(true)
  const [iframeUrl, setIframeUrl] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  
  const fetchSecureUrl = async (episodeNumber, isSubbed) => {
    try {
      const response = await fetch("/api/secure-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          animeId,
          episodeNumber,
          isSubbed,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Failed to fetch video URL: ${errorData.error || response.statusText}`)
      }

      const data = await response.json()
      console.log("Received token:", data.token) // Add this line
      setIframeUrl(data.url)
      return data.url
    } catch (err) {
      console.error("Error fetching secure URL:", err)
      setIframeUrl("")
      setError(err.message)
      return ""
    }
  }

  const fetchAnilistInfo = async (id) => {
    const query = `
      query ($id: Int) {
        Media (id: $id, type: ANIME) {
          id
          title {
            romaji
            english
            native
          }
          episodes
          streamingEpisodes {
            title
            thumbnail
            url
            site
          }
        }
      }
    `

    const response = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query,
        variables: { id },
      }),
    })

    const data = await response.json()
    return data.data.Media
  }

  useEffect(() => {
    const fetchAnimeAndEpisodes = async () => {
      try {
        // Fetch anime data from MongoDB
        const animeResponse = await fetch(`/api/anime/${animeId}`)
        if (!animeResponse.ok) {
          const errorData = await animeResponse.json()
          throw new Error(`Failed to fetch anime: ${errorData.message}`)
        }
        const animeData = await animeResponse.json()

        // Fetch anime info from AniList
        const anilistData = await fetchAnilistInfo(Number.parseInt(animeId, 10))
        if (!anilistData) {
          throw new Error("Failed to fetch anime info from AniList")
        }
        setAnimeInfo(anilistData)

        // Process episodes
        const availableEpisodes = animeData.episodes || []
        const subEps = availableEpisodes.filter((ep) => ep.sub_link).map((ep) => ep.no)
        const dubEps = availableEpisodes.filter((ep) => ep.dub_link).map((ep) => ep.no)

        setSubEpisodes(subEps)
        setDubEpisodes(dubEps)

        // Set episode names from AniList or generate default names
        const episodeNamesData =
          anilistData.streamingEpisodes ||
          Array.from({ length: anilistData.episodes || Math.max(...subEps, ...dubEps) }, (_, i) => ({
            title: `Episode ${i + 1}`,
          }))
        setEpisodeNames(episodeNamesData)

        // Set initial episode
        const ep = searchParams.get("ep")
        const initialEpisode = ep ? Number.parseInt(ep, 10) : Math.min(...subEps, ...dubEps)
        setCurrentEpisode(initialEpisode)

        // Set initial mode (sub/dub)
        const initialIsSubbed = subEps.includes(initialEpisode)
        setIsSubbed(initialIsSubbed)

        await fetchSecureUrl(initialEpisode, initialIsSubbed)
      } catch (err) {
        console.error("Error fetching anime data:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchAnimeAndEpisodes()
  }, [animeId, searchParams])

  const handleEpisodeChange = async (episodeNumber) => {
    setCurrentEpisode(episodeNumber)
    await fetchSecureUrl(episodeNumber, isSubbed)
  }

  const toggleSubDub = async () => {
    const newMode = !isSubbed
    setIsSubbed(newMode)
    await fetchSecureUrl(currentEpisode, newMode)
  }

  if (loading) {
    return (
      <Suspense fallback={<LoadingState />}>
        <LoadingState />
      </Suspense>
    )
  }

  if (error)
    return (
      <div className="min-h-screen bg-gray-900 text-red-500 p-4">
        <h1 className="text-2xl font-bold mb-4">Error</h1>
        <p>{error}</p>
        <p className="mt-4">Please try refreshing the page or contact support if the problem persists.</p>
      </div>
    )
  if (!animeInfo) return <div className="text-purple-300">Anime not found</div>

  return (
    <Suspense fallback={<LoadingState />}>
      <AnimeContent
        animeInfo={animeInfo}
        currentEpisode={currentEpisode}
        isSubbed={isSubbed}
        iframeUrl={iframeUrl}
        subEpisodes={subEpisodes}
        dubEpisodes={dubEpisodes}
        episodeNames={episodeNames}
        handleEpisodeChange={handleEpisodeChange}
        toggleSubDub={toggleSubDub}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />
    </Suspense>
  )
}
