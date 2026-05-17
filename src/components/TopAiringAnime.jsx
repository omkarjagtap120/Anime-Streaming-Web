'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Link from 'next/link';

const ANILIST_API = 'https://graphql.anilist.co';

async function fetchTopAiring() {
  const query = `
    query {
      Page(page: 1, perPage: 5) {
        media(type: ANIME, status: RELEASING, sort: SCORE_DESC) {
          id
          title {
            romaji
            english
          }
          coverImage {
            large
          }
          averageScore
        }
      }
    }
  `;

  try {
    const response = await fetch(ANILIST_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ query }),
    });

    const data = await response.json();
    return data.data.Page.media;
  } catch (error) {
    console.error('Error fetching top airing anime:', error);
    throw new Error('Failed to fetch top airing anime');
  }
}

export default function TopAiringAnime() {
  const [topAiring, setTopAiring] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getTopAiring() {
      try {
        const data = await fetchTopAiring();
        setTopAiring(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching top airing anime:', error);
        setLoading(false);
      }
    }

    getTopAiring();
  }, []);

  if (loading) {
    return (
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-purple-500 mb-4">Top Airing</h2>
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <Skeleton key={index} className="w-full h-16" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold text-purple-500 mb-4">Top Airing</h2>
      <div className="space-y-4">
        {topAiring.map((anime, index) => (
          <motion.div
            key={anime.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Link href={`/anime/${anime.id}`}>
              <Card className="bg-gray-800">
                <CardContent className="p-4 flex items-center">
                  <span className="text-2xl font-bold text-purple-500 mr-4">{index + 1}</span>
                  <img
                    src={anime.coverImage.large}
                    alt={anime.title.english || anime.title.romaji}
                    className="w-12 h-12 object-cover rounded-md mr-4"
                  />
                  <div>
                    <h3 className="text-md font-semibold text-white line-clamp-1">{anime.title.english || anime.title.romaji}</h3>
                    <p className="text-sm text-gray-400">Score: {anime.averageScore}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

