const axios = require('axios');
const crypto = require('crypto');

// Generate a random string for state
const generateRandomString = (length) => {
  return crypto.randomBytes(60).toString('hex').slice(0, length);
};

exports.login = (req, res, clientId, redirectUri) => {
  const state = generateRandomString(16);
  const scope = 'user-read-private user-read-email playlist-modify-public playlist-modify-private';

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: scope,
    redirect_uri: redirectUri,
    state: state
  });

  res.redirect(`https://accounts.spotify.com/authorize?${params.toString()}`);
};

exports.callback = async (req, res, clientId, clientSecret, redirectUri) => {
  const code = req.query.code || null;

  if (!code) {
    res.redirect(`/?error=no_code`);
    return;
  }

  try {
    const response = await axios({
      method: 'post',
      url: 'https://accounts.spotify.com/api/token',
      data: new URLSearchParams({
        code: code,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      }).toString(),
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`
      }
    });

    const { access_token, refresh_token, expires_in } = response.data;
    
    // Redirect back to frontend with tokens (in a real production app, consider sending this more securely)
    res.redirect(`http://localhost:5173/callback?access_token=${access_token}&refresh_token=${refresh_token}&expires_in=${expires_in}`);
  } catch (error) {
    console.error('Spotify token exchange failed', error.response?.data || error.message);
    res.redirect(`/?error=token_exchange_failed`);
  }
};

exports.refresh = async (req, res, clientId, clientSecret) => {
  const { refresh_token } = req.query;

  if (!refresh_token) {
    res.status(400).json({ error: 'Refresh token is required' });
    return;
  }

  try {
    const response = await axios({
      method: 'post',
      url: 'https://accounts.spotify.com/api/token',
      data: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refresh_token
      }).toString(),
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('Spotify token refresh failed', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to refresh token' });
  }
};
