import {generateToken} from './authService';
const BASE_URL = 'https://api.localstreaming.org/pops/v1';
const API_KEY = '4aNIKmQO.XbIDiwl7UJxWrRBsaX7QvFyIYs1bEG3K';
const STATION_ID = '2ffdf2c5-6507-4c8c-8409-ea3aa4ef29b9';
const COHORT = 'PROSPECT';
const COUNTRY = 'US';

const getHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
  Accept: 'application/json',
  'Content-Type': 'application/json',
  'Auth-Provider': 'apiKeyAuth',
});

const getToken = async () => {
  return generateToken(API_KEY);
};

const makeRequest = async (
  endpoint: string,
  params: URLSearchParams,
) => {
  const token = await getToken();
  const response = await fetch(
    `${BASE_URL}/${endpoint}?${params.toString()}`,
    {
      method: 'GET',
      headers: getHeaders(token),
    },
  );

  const raw = await response.text();

  if (!response.ok) {
    throw new Error(
      `${endpoint} failed (${response.status}): ${raw}`,
    );
  }

  return JSON.parse(raw);
};

// HEROES STARTS HERE
export const fetchHomeHeroes = async (): Promise<any[]> => {
  const params = new URLSearchParams();
  params.append('stationId', STATION_ID);
  params.append('cohort', COHORT);
  params.append('country', COUNTRY);
  params.append('platformType', 'MOBILE');
  params.append('contentType', 'SHOW');
  params.append('contentType', 'VIDEO');
  try {
    const result = await makeRequest('getHomeScreenHeroes', params,);
    const heroes = result?.data?.homeScreenData?.heroes;
    return Array.isArray(heroes) ? heroes : [];
  } catch (error) {
    console.error('HOME HERO ERROR:', error);
    throw error;
  }
};
//HEROS ENDS HERE

// HOME SCREEN CAROUSELS STARTS HERE
export const fetchHomeManifest = async (): Promise<any> => {
  const params = new URLSearchParams({
    stationId: STATION_ID,
    cohort: COHORT,
    country: COUNTRY,
  });
  try {
    const result = await makeRequest('getHomeScreenCollectionGroup',params,);
    //console.log( 'HOME MANIFEST:', JSON.stringify(result, null, 2), ;

    return result?.data?.collectionGroup ?? null;
  } catch (error) {
    console.error('HOME MANIFEST ERROR:', error);
    throw error;
  }
};
// HOME SCREEN CAROUSELS ENDS HERE
 
// HOME RAILS STARTS HERE
export const fetchHomeRails = async (
  id: string,
  skip = 0,
  limit = 20,
  itemsLimit?: number,
): Promise<any[]> => {
  const params = new URLSearchParams({
    stationId: STATION_ID,
    cohort: COHORT,
    country: COUNTRY,
    id,
    skip: String(skip),
    limit: String(limit),
  });
  if (itemsLimit !== undefined) {
    params.append('itemsLimit', String(itemsLimit));
  }
  try {
    const result = await makeRequest( 'getCollectionGroupCollections',  params, );
    //console.log('HOME RAILS:',JSON.stringify(result, null, 2),);
    return result?.data?.collections ?? [];
  } catch (error) {
    console.error('HOME RAILS ERROR:', error);
    throw error;
  }
};
// HOME RAILS ENDS HERE