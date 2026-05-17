'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';

const ANILIST_API = 'https://graphql.anilist.co';

const AnimeCarousel = () => {
  const [trendingAnime, setTrendingAnime] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTrendingAnime = useCallback(async () => {
    const query = `
      query {
        Page(page: 1, perPage: 10) {
          media(type: ANIME, sort: TRENDING_DESC) {
            id
            title {
              romaji
              english
            }
            coverImage {
              large
              extraLarge
            }
            bannerImage
            description
            genres
            averageScore
            status
            nextAiringEpisode {
              airingAt
              timeUntilAiring
              episode
            }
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

      if (!response.ok) {
        throw new Error(`AniList API responded with status: ${response.status}`);
      }

      const data = await response.json();

      if (data.errors) {
        console.error('AniList API returned errors:', data.errors);
        throw new Error('Error in AniList API response');
      }

      setTrendingAnime(data.data.Page.media);
    } catch (error) {
      console.error('Error fetching trending anime:', error);
      setError(error.message || 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % trendingAnime.length);
  }, [trendingAnime.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + trendingAnime.length) % trendingAnime.length);
  }, [trendingAnime.length]);

  const goToSlide = useCallback((index) => {
    setCurrentIndex(index);
  }, []);

  useEffect(() => {
    fetchTrendingAnime();
  }, [fetchTrendingAnime]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => clearInterval(intervalId);
  }, [nextSlide]);

  if (loading) {
    return (
      <div className="w-full h-[400px] md:h-[500px] bg-gray-900 rounded-lg overflow-hidden mb-6 md:mb-12">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-[400px] md:h-[500px] bg-gray-900 rounded-lg overflow-hidden mb-6 md:mb-12 flex items-center justify-center">
        <p className="text-white text-xl">Error: {error}</p>
      </div>
    );
  }

  if (trendingAnime.length === 0) {
    return (
      <div className="w-full h-[400px] md:h-[500px] bg-gray-900 rounded-lg overflow-hidden mb-6 md:mb-12 flex items-center justify-center">
        <p className="text-white text-xl">No trending anime available at the moment.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[400px] md:h-[500px] bg-gray-900 rounded-lg overflow-hidden mb-6 md:mb-12">
      <AnimatePresence initial={false} custom={currentIndex}>
        <motion.div
          key={currentIndex}
          custom={currentIndex}
          variants={{
            enter: (direction) => ({
              x: direction > 0 ? 1000 : -1000,
              opacity: 0,
            }),
            center: {
              zIndex: 1,
              x: 0,
              opacity: 1,
            },
            exit: (direction) => ({
              zIndex: 0,
              x: direction < 0 ? 1000 : -1000,
              opacity: 0,
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 30 },
            opacity: { duration: 0.2 },
          }}
          className="absolute w-full h-full"
        >
          {trendingAnime[currentIndex] && (
            <>
              <div 
                className="absolute inset-0 bg-cover bg-center hidden md:block"
                style={{backgroundImage: `url(${trendingAnime[currentIndex].bannerImage || trendingAnime[currentIndex].coverImage.extraLarge || trendingAnime[currentIndex].coverImage.large})`}}
              />
              <div 
                className="absolute inset-0 bg-cover bg-center md:hidden"
                style={{backgroundImage: `url(${trendingAnime[currentIndex].coverImage.extraLarge || trendingAnime[currentIndex].coverImage.large})`}}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10 text-white">
                <div className="w-full md:w-2/3 lg:w-1/2">
                  <Badge className="mb-2 bg-purple-600 text-white">#{currentIndex + 1} Spotlight</Badge>
                  <h2 className="text-2xl md:text-4xl font-bold mb-2 line-clamp-2">
                    {trendingAnime[currentIndex].title.english || trendingAnime[currentIndex].title.romaji}
                  </h2>
                  <p className="text-sm md:text-base text-gray-300 line-clamp-3 mb-4">
                    {trendingAnime[currentIndex].description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {trendingAnime[currentIndex].genres.slice(0, 3).map((genre, index) => (
                      <Badge key={index} variant="secondary" className="bg-gray-800/60 text-gray-200">
                        {genre}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex items-center">
                      <span className="text-yellow-400 mr-1">★</span>
                      <span>{trendingAnime[currentIndex].averageScore / 10}</span>
                    </div>
                    <Badge variant="outline" className="text-green-400 border-green-400 bg-black/30">
                      {trendingAnime[currentIndex].status}
                    </Badge>
                  </div>
                  <Link href={`/anime/${trendingAnime[currentIndex].id}`}>
                    <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                      Watch Now
                    </Button>
                  </Link>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="absolute bottom-4 md:bottom-6 right-4 md:right-6 flex space-x-2 z-20">
        {trendingAnime.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentIndex ? 'bg-white scale-125' : 'bg-gray-500 hover:bg-gray-400'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default AnimeCarousel;

