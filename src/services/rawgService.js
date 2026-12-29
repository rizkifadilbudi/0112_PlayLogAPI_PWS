const AppError = require('../utils/AppError');

const getRawgConfig = () => {
  const apiKey = process.env.RAWG_API_KEY;
  const baseUrl = (process.env.RAWG_BASE_URL || 'https://api.rawg.io/api').replace(/\/$/, '');

  if (!apiKey) {
    throw new AppError('RAWG_API_KEY belum dikonfigurasi di environment.', 500);
  }

  return { apiKey, baseUrl };
};

const fetchFromRawg = async (endpoint, queryParams = {}) => {
  const { apiKey, baseUrl } = getRawgConfig();
  const url = new URL(`${baseUrl}${endpoint}`);
  url.searchParams.set('key', apiKey);

  Object.entries(queryParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  let response;
  try {
    response = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
    });
  } catch (err) {
    throw new AppError(`Gagal menghubungi RAWG API: ${err.message}`, 502);
  }

  if (response.status === 404) {
    throw new AppError('Game tidak ditemukan di RAWG API.', 404);
  }

  if (!response.ok) {
    throw new AppError(`RAWG API mengembalikan status ${response.status}.`, 502);
  }

  return response.json();
};

const mapPlatforms = (platforms) => {
  if (!Array.isArray(platforms) || platforms.length === 0) {
    return 'Unknown';
  }
  const names = platforms
    .map((entry) => entry?.platform?.name)
    .filter(Boolean);
  const joined = names.slice(0, 5).join(', ');
  return joined.length > 80 ? `${joined.slice(0, 77)}...` : joined || 'Unknown';
};

const searchRawgGames = async (search, page = 1, pageSize = 10) => {
  const data = await fetchFromRawg('/games', {
    search,
    page,
    page_size: pageSize,
  });

  const results = (data.results || []).map((item) => ({
    rawg_id: item.id,
    title: item.name,
    platform: mapPlatforms(item.platforms),
    release_year: item.released ? parseInt(item.released.slice(0, 4), 10) : null,
    cover_url: item.background_image || null,
    rating: item.rating || null,
    genres: (item.genres || []).map((g) => ({
      name: g.name,
      slug: g.slug,
    })),
  }));

  return {
    total: data.count || 0,
    page,
    page_size: pageSize,
    results,
  };
};

const getRawgGameDetail = async (rawgId) => {
  const item = await fetchFromRawg(`/games/${rawgId}`);

  const developers = Array.isArray(item.developers)
    ? item.developers.map((d) => d.name).filter(Boolean)
    : [];
  const publishers = Array.isArray(item.publishers)
    ? item.publishers.map((p) => p.name).filter(Boolean)
    : [];

  return {
    rawg_id: item.id,
    title: item.name ? item.name.slice(0, 150) : 'Untitled',
    developer: (developers.join(', ') || 'Unknown').slice(0, 100),
    publisher: publishers.length > 0 ? publishers.join(', ').slice(0, 100) : null,
    platform: mapPlatforms(item.platforms),
    release_year: item.released ? parseInt(item.released.slice(0, 4), 10) : null,
    description: item.description_raw || null,
    cover_url: item.background_image ? item.background_image.slice(0, 255) : null,
    genres: (item.genres || []).map((g) => ({
      name: g.name.slice(0, 60),
      slug: g.slug.slice(0, 60),
    })),
  };
};

module.exports = {
  searchRawgGames,
  getRawgGameDetail,
};
