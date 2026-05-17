'use client';

import Link from 'next/link';
import { Button } from "@/components/ui/button";

const genres = [
  "Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror", "Mecha", "Mystery",
  "Romance", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Thriller"
];

export default function AnimeGenres() {
  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold text-purple-500 mb-4">Genres</h2>
      <div className="flex flex-wrap gap-2">
        {genres.map((genre) => (
          <Link key={genre} href={`/genre/${genre.toLowerCase()}`}>
            <Button variant="outline" className="bg-gray-700 text-white hover:bg-purple-600">
              {genre}
            </Button>
          </Link>
        ))}
      </div>
    </div>
  );
}

