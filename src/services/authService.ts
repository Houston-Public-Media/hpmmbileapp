export const generateToken = async (
  apiKey: string,
): Promise<string> => {
  try {
    const response = await fetch( 'https://api.localstreaming.org/apiAuth',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({key: apiKey}),
      },
    );
    const responseText = await response.text();
    if (!response.ok) {
      throw new Error(`Authentication failed: ${response.status}`);
    }
    if (!responseText) {
      throw new Error('Authentication returned empty response');
    }
    const data = JSON.parse(responseText);
    if (!data.token) {
      throw new Error('Token not found');
    }
    return String(data.token);
  } catch (error: any) {
    console.error('TOKEN ERROR:', error.message);
    throw error;
  }
};
