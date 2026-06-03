const { onRequest } = require("firebase-functions/v2/https");
const { defineString } = require('firebase-functions/params');
const spotifyAuth = require("./spotifyAuth");

// Define parameters (can be configured in .env or via firebase config)
const SPOTIFY_CLIENT_ID = defineString('SPOTIFY_CLIENT_ID');
const SPOTIFY_CLIENT_SECRET = defineString('SPOTIFY_CLIENT_SECRET');
const SPOTIFY_REDIRECT_URI = defineString('SPOTIFY_REDIRECT_URI');

// Spotify OAuth endpoints
exports.spotifyLogin = onRequest({ cors: true }, (req, res) => {
    spotifyAuth.login(req, res, SPOTIFY_CLIENT_ID.value(), SPOTIFY_REDIRECT_URI.value());
});

exports.spotifyCallback = onRequest({ cors: true }, (req, res) => {
    spotifyAuth.callback(req, res, SPOTIFY_CLIENT_ID.value(), SPOTIFY_CLIENT_SECRET.value(), SPOTIFY_REDIRECT_URI.value());
});

exports.spotifyRefresh = onRequest({ cors: true }, (req, res) => {
    spotifyAuth.refresh(req, res, SPOTIFY_CLIENT_ID.value(), SPOTIFY_CLIENT_SECRET.value());
});

const GEMINI_API_KEY = defineString('GEMINI_API_KEY');

const geminiService = require('./gemini');

exports.analyzeVibe = onRequest({ cors: true }, (req, res) => {
    geminiService.analyzeVibe(req, res, GEMINI_API_KEY.value());
});
