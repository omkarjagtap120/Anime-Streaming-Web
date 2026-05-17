import TrendingAnimeCarousel from '@/components/TrendingAnimeCarousel'
import PopularAnimeGrid from '@/components/PopularAnimeGrid'
import RecentlyUpdated from '@/components/RecentlyUpdated'
import TopAiringAnime from '@/components/TopAiringAnime'
import AnimeGenres from '@/components/AnimeGenres'

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white">
      <main className="container mx-auto px-4 py-8">
        <TrendingAnimeCarousel />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <PopularAnimeGrid />
            <RecentlyUpdated />
          </div>
          <div className="space-y-8">
            <TopAiringAnime />
            <AnimeGenres />
          </div>
        </div>
      </main>
      <footer className="bg-gray-900 text-white py-6">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2023 ToWatchAnime. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}