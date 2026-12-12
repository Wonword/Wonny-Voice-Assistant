import { GoogleGenAI, Modality } from '@google/genai';
import { buildWonnySystemInstruction, SupportedLanguage } from '../data/wonProfile.js';

const VALID_LANGUAGES = new Set<SupportedLanguage>(['en', 'fr', 'es', 'pt', 'ko']);

export function normalizeLanguage(raw: unknown): SupportedLanguage {
  if (typeof raw === 'string' && VALID_LANGUAGES.has(raw as SupportedLanguage)) {
    return raw as SupportedLanguage;
  }
  return 'en';
}

// Dedicated module-scope client for minting single-use v1alpha ephemeral Live API tokens.
// Keeps GEMINI_API_KEY strictly on the server while enabling serverless deployments (e.g., Vercel).
let cachedAuthTokenAi: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function getAuthTokenClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY to your deployment environment variables and redeploy.'
    );
  }
  if (!cachedAuthTokenAi || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedAuthTokenAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1alpha',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAuthTokenAi;
}

export interface LiveTokenPayload {
  token: string;
  wsUrl: string;
  model: string;
  expiresAt: string;
}

export async function createWonnyLiveToken(rawLanguage?: unknown): Promise<LiveTokenPayload> {
  const lang = normalizeLanguage(rawLanguage);
  const ai = getAuthTokenClient();

  const expireTime = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  const newSessionExpireTime = new Date(Date.now() + 2 * 60 * 1000).toISOString();

  const authToken = await ai.authTokens.create({
    config: {
      uses: 1,
      expireTime,
      newSessionExpireTime,
      liveConnectConstraints: {
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              // Charon provides a composed, resonant male professional voice
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildWonnySystemInstruction(lang),
        },
      },
      httpOptions: {
        apiVersion: 'v1alpha',
      },
    },
  });

  if (!authToken.name) {
    throw new Error('Gemini API did not return an ephemeral session token.');
  }

  const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(
    authToken.name
  )}`;

  return {
    token: authToken.name,
    wsUrl,
    model: 'models/gemini-4-live',
    expiresAt: expireTime,
  };
}
