'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useDebounce } from 'use-debounce';
import Link from 'next/link';
import { Menu, Search, X, Radio } from 'lucide-react';
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ANILIST_API = 'https://graphql.anilist.co';

export default function NavBar() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [debouncedQuery] = useDebounce(query, 500);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const suggestionRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedQuery.length > 2) {
        setIsLoading(true);
        try {
          const data = await fetchAniListData(debouncedQuery);
          setSuggestions(data);
        } catch (error) {
          console.error('Error fetching suggestions:', error);
          setSuggestions([]);
        } finally {
          setIsLoading(false);
        }
      } else {
        setSuggestions([]);
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      setIsMenuOpen(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery('');
    setSuggestions([]);
    setIsMenuOpen(false);
    router.push(`/anime/${suggestion.id}`);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target) &&
          searchRef.current && !searchRef.current.contains(event.target)) {
        setSuggestions([]);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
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

  return (
    <nav className="bg-black border-b border-purple-700 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl sm:text-3xl font-bold text-purple-400">
            ToWatchAnime
          </Link>
          <div className="flex items-center">
            <div className="hidden sm:block sm:w-64 lg:w-96 mr-4">
              <SearchForm
                query={query}
                setQuery={setQuery}
                handleSearch={handleSearch}
                suggestions={suggestions}
                handleSuggestionClick={handleSuggestionClick}
                suggestionRef={suggestionRef}
                searchRef={searchRef}
                isLoading={isLoading}
                getStatusColor={getStatusColor}
              />
            </div>
            <Button
              variant="secondary"
              className="hidden sm:inline-flex bg-purple-600 text-white hover:bg-purple-700"
            >
              Login
            </Button>
            <div className="flex items-center sm:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="text-purple-400 hover:text-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-400 border border-purple-300 mr-2"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X size={24} /> : <Search size={24} style={{ fontWeight: 'bold' }}/>}
              </Button>
              <Button
                variant="secondary"
                className="bg-purple-600 text-white hover:bg-purple-700"
              >
                Login
              </Button>
            </div>
          </div>
        </div>
        <div className={`mt-4 sm:hidden ${isMenuOpen ? 'block' : 'hidden'}`}>
          <SearchForm
            query={query}
            setQuery={setQuery}
            handleSearch={handleSearch}
            suggestions={suggestions}
            handleSuggestionClick={handleSuggestionClick}
            suggestionRef={suggestionRef}
            searchRef={searchRef}
            isLoading={isLoading}
            getStatusColor={getStatusColor}
          />
        </div>
      </div>
    </nav>
  );
}

function SearchForm({ query, setQuery, handleSearch, suggestions, handleSuggestionClick, suggestionRef, searchRef, isLoading, getStatusColor }) {
  return (
    <div className="relative w-full" ref={searchRef}>
      <form onSubmit={handleSearch} className="relative">
        <div className="relative w-full">
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for anime..."
            className="w-full pr-10 bg-gray-800 text-white border border-purple-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-400"
          />
          <Button
            type="submit"
            className="absolute right-0 top-0 bottom-0 bg-purple-600 text-white px-3 rounded-r-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <Search size={20} />
          </Button>
        </div>
      </form>
      {(suggestions.length > 0 || isLoading) && (
        <div ref={suggestionRef} className="absolute z-10 w-full mt-1 bg-gray-800 border border-purple-600 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {isLoading ? (
            [...Array(3)].map((_, index) => (
              <div key={index} className="flex items-center p-2">
                <Skeleton className="w-10 h-14 mr-2" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4 mb-1" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))
          ) : (
            suggestions.map((suggestion) => (
              <Link key={suggestion.id} href={`/anime/${suggestion.id}`}>
              <button
                className="w-full text-left flex items-center p-2 hover:bg-gray-700 cursor-pointer text-purple-200 hover:text-white"
              >
                <img
                  src={suggestion.coverImage.medium || "/placeholder.svg"}
                  alt={suggestion.title.romaji}
                  className="w-10 h-14 object-cover mr-2"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/placeholder-image.jpg';
                  }}
                />
                <div className="flex-1">
                  <span className="line-clamp-1">{suggestion?.title?.english || suggestion?.title?.romaji}</span>
                  <div className="flex items-center text-sm mt-1">
                    <Radio className={`w-3 h-3 mr-1 ${getStatusColor(suggestion.status)}`} />
                    <span className={`text-xs ${getStatusColor(suggestion.status)}`}>
                      {suggestion.status === 'RELEASING' ? 'Airing' : 
                       suggestion.status === 'FINISHED' ? 'Finished' : 
                       suggestion.status === 'NOT_YET_RELEASED' ? 'Upcoming' : 
                       suggestion.status === 'CANCELLED' ? 'Cancelled' : 'Unknown'}
                    </span>
                  </div>
                </div>
              </button>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

async function fetchAniListData(query) {
  const searchQuery = `
    query ($search: String) {
      Page(page: 1, perPage: 10) {
        media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
          id
          title {
            romaji
            english
          }
          coverImage {
            medium
            large
          }
          averageScore
          episodes
          description
          status
        }
      }
    }
  `;

  const response = await fetch(ANILIST_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      query: searchQuery,
      variables: { search: query }
    })
  });

  const data = await response.json();
  return data.data.Page.media;
}

