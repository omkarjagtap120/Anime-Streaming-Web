import { Suspense } from 'react';
import { SearchResults } from './SearchResults';

const ANILIST_API = 'https://graphql.anilist.co';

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

  if (!response.ok) {
    throw new Error('Failed to fetch data');
  }

  const data = await response.json();
  return data.data.Page.media;
}

export default async function SearchPage({ searchParams }) {
  const query = await searchParams.q;
  let animeData = [];

  if (query) {
    animeData = await fetchAniListData(query);
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto py-5 px-4">
        <h1 className="text-3xl font-bold mb-6 text-purple-300">Search Result : {`${query}`}</h1>
        <Suspense fallback={<SearchSkeleton />}>
          <SearchResults initialData={animeData} initialQuery={query} />
        </Suspense>
      </div>
    </div>
  );
}

function SearchSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-8">
      {[...Array(10)].map((_, index) => (
        <div key={index} className="bg-gray-800 rounded-lg overflow-hidden shadow-lg">
          <div className="w-full h-64 bg-gray-700 animate-pulse" />
          <div className="p-4">
            <div className="h-6 w-3/4 bg-gray-700 animate-pulse mb-2" />
            <div className="h-4 w-1/2 bg-gray-700 animate-pulse mb-2" />
            <div className="h-4 w-full bg-gray-700 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

