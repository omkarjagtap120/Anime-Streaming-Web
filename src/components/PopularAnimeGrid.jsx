'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Star, PlayCircle, Radio } from 'lucide-react';
import Link from 'next/link';

const ANILIST_API = 'https://graphql.anilist.co';

export default function PopularAnimeGrid() {
  const [popularAnime, setPopularAnime] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPopularAnime() {
      const query = `
        query {
          Page(page: 1, perPage: 8) {
            media(type: ANIME, sort: POPULARITY_DESC) {
              id
              title {
                romaji
                english
              }
              coverImage {
                large
              }
              description
              genres
              averageScore
              episodes
              status
            }
          }
        }
      `;

      try {
        const response = await fetch(ANILIST_API, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ query }),
        });

        const data = await response.json();
        console.log("AniList API Response:", data);

        if (data.errors) {
          console.error('AniList API GraphQL Errors:', data.errors);
          setPopularAnime([]);
        } else {
          setPopularAnime(data.data?.Page?.media || []);
        }

      } catch (error) {
        console.error('Error fetching popular anime:', error);
        setPopularAnime([]);
      } finally {
        setLoading(false);
      }
    }

    fetchPopularAnime();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'RELEASING':
        return 'text-green-400';
      case 'FINISHED':
        return 'text-blue-400';
      case 'NOT_YET_RELEASED':
        return 'text-yellow-400';
      case 'CANCELLED':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-12">
        {[...Array(8)].map((_, index) => (
          <Skeleton key={index} className="w-full h-80" />
        ))}
      </div>
    );
  }

  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold text-purple-500 mb-4">Popular Anime</h2>
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
      >
        {popularAnime.map((anime) => (
          <motion.div
            key={anime.id}
            variants={itemVariants}
            transition={{ duration: 0.5 }}
            className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-purple-500/50 transition-shadow duration-300 group"
          >
            <Link href={`/anime/${anime.id}`}>
              <div className="relative">
                <img
                  src={anime.coverImage.large}
                  alt={anime.title.english || anime.title.romaji}
                  className="w-full h-64 object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/placeholder.svg?height=256&width=256';
                  }}
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-70 transition-opacity duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="bg-purple-600 text-white px-4 py-2 rounded-full hover:bg-purple-700 transition-colors duration-300">
                    View Details
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold mb-2 text-purple-200 line-clamp-1">
                  {anime.title.english || anime.title.romaji}
                </h3>
                <div className="flex items-center text-sm text-gray-400 mb-2">
                  <Star className="w-4 h-4 mr-1 text-yellow-500" />
                  <span>{anime.averageScore / 10}/10</span>
                  <PlayCircle className="w-4 h-4 ml-3 mr-1" />
                  <span>{anime.episodes || 'N/A'} ep</span>
                </div>
                <div className="flex items-center text-sm mb-2">
                  <Radio className={`w-4 h-4 mr-1 ${getStatusColor(anime.status)}`} />
                  <span className={getStatusColor(anime.status)}>
                    {anime.status === 'RELEASING' ? 'Airing' :
                     anime.status === 'FINISHED' ? 'Finished' :
                     anime.status === 'NOT_YET_RELEASED' ? 'Upcoming' :
                     anime.status === 'CANCELLED' ? 'Cancelled' : 'Unknown'}
                  </span>
                </div>
                <p className="text-xs text-gray-500 line-clamp-2 mb-2">{anime.description}</p>
                <div className="flex flex-wrap gap-1">
                  {anime.genres.slice(0, 3).map((genre, index) => (
                    <Badge key={index} variant="secondary" className="bg-purple-600/30 text-purple-200 text-xs">
                      {genre}
                    </Badge>
                  ))}
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
