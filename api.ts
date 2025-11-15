/**
 * API service để fetch danh sách phim gợi ý
 */

interface APIMovie {
  title: string;
  year?: number;
  rating?: number;
}

/**
 * Fetch danh sách phim gợi ý từ API
 * Sử dụng mock API hoặc real API
 */
export const fetchSuggestedMovies = async (): Promise<APIMovie[]> => {
  try {
    // Mock data - Trong thực tế có thể dùng API thật như TMDB, OMDB, etc.
    // const response = await fetch('https://api.example.com/movies/suggested');
    // const data = await response.json();
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock suggested movies
    const suggestedMovies: APIMovie[] = [
      { title: 'The Shawshank Redemption', year: 1994, rating: 5 },
      { title: 'The Godfather', year: 1972, rating: 5 },
      { title: 'Pulp Fiction', year: 1994, rating: 5 },
      { title: 'The Matrix', year: 1999, rating: 5 },
      { title: 'Fight Club', year: 1999, rating: 4 },
      { title: 'Forrest Gump', year: 1994, rating: 5 },
      { title: 'The Lord of the Rings', year: 2001, rating: 5 },
      { title: 'Star Wars', year: 1977, rating: 5 },
      { title: 'Titanic', year: 1997, rating: 4 },
      { title: 'Avatar', year: 2009, rating: 4 },
    ];

    console.log('✅ Fetched suggested movies from API');
    return suggestedMovies;
  } catch (error) {
    console.error('❌ Error fetching suggested movies:', error);
    throw new Error('Failed to fetch suggested movies');
  }
};

/**
 * Fetch từ TMDB API (nếu có API key)
 */
export const fetchFromTMDB = async (apiKey: string): Promise<APIMovie[]> => {
  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=en-US&page=1`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch from TMDB');
    }

    const data = await response.json();
    
    return data.results.slice(0, 10).map((movie: any) => ({
      title: movie.title,
      year: movie.release_date ? new Date(movie.release_date).getFullYear() : undefined,
      rating: Math.round(movie.vote_average / 2), // Convert 10-scale to 5-scale
    }));
  } catch (error) {
    console.error('❌ Error fetching from TMDB:', error);
    throw error;
  }
};
