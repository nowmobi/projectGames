export const BASE_URL = "https://datajson.pages.dev/games9/db4.json";

const baseUrl = 'https://games9-4av.pages.dev';

const URL_PATTERN = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
const HTML_TAG_PATTERN = /<[^>]*>/g;

function cleanDescription(description) {
  if (typeof description !== "string") return "";

  return description
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, " ")
    .replace(HTML_TAG_PATTERN, " ")
    .replace(URL_PATTERN, " ")
    .replace(/\s+(?:Website\s+Developer|Website\s+dev|Web\s+Dev)\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

let gameDetails = [];
let dataLoadPromise = null;

export async function loadGameData() {
  if (dataLoadPromise) {
    const result = await dataLoadPromise;
   
    if (result && result.length > 0) {
      return result;
    }
   
    dataLoadPromise = null;
  }
  
  dataLoadPromise = (async () => {
    try {
      const response = await fetch(BASE_URL);
      if (!response.ok) {
        throw new Error(`Failed to load game data: ${response.status}`);
      }
      const data = await response.json();
      const mappedData = data.map(game => ({
        ...game,
        description: cleanDescription(game.description),
        image: getImgUrl(game)
      }));
      gameDetails = mappedData;
      return mappedData;
    } catch (error) {
      gameDetails = [];
      return [];
    }
  })();
  
  return dataLoadPromise;
}


loadGameData();

export function getGameDetail(id) {
  const numericId = parseInt(id, 10);
  return gameDetails.find(game => game.id === numericId) || null;
}

export function getGameUrl(gameId) {
  return `${baseUrl}/games/${gameId}/index.html`;
}

export function getDataBaseUrl() {
  return baseUrl;
}

const DEFAULT_CATEGORIES = [
  "puzzle",
  "action",
  "adventure",
  "racing",
  "sports",
  "kids",
  "girl",
];


export async function getCategoryOrder() {
  const infoType = 'info4';
  try {
    const data = await loadGameData();
    if (Array.isArray(data) && data.length > 0 && data[0] && data[0][infoType]) {
      const categories = data[0][infoType];
      if (Array.isArray(categories) && categories.length > 0) {
        return categories;
      }
    }

    return DEFAULT_CATEGORIES;
  } catch (error) {
    return DEFAULT_CATEGORIES;
  }
}

export function getImgUrl(game) {

  if (!game.img && !game.image) {
    return `${baseUrl}/icons/${game.id}.jpg`;
  }

  let imgFileName = game.img || game.image;
  if (imgFileName.includes("/")) {
    imgFileName = imgFileName.split("/").pop();
  }

  return `${baseUrl}/icons/${imgFileName}`;
}
export { gameDetails };

