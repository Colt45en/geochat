import { GoogleGenAI } from '@google/genai';
import { Message, ChatMode, Location } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function sendMessage(
  text: string,
  history: Message[],
  mode: ChatMode,
  location: Location | null
) {
  const contents = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.text }]
  }));

  contents.push({ role: 'user', parts: [{ text }] });

  let model = 'gemini-3.1-pro-preview';
  let config: any = {};

  if (mode === 'maps') {
    model = 'gemini-2.5-flash';
    config.tools = [{ googleMaps: {} }];
    if (location) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: location.latitude,
            longitude: location.longitude
          }
        }
      };
    }
  } else if (mode === 'search') {
    model = 'gemini-3-flash-preview';
    config.tools = [{ googleSearch: {} }];
  }

  const response = await ai.models.generateContent({
    model,
    contents,
    config: Object.keys(config).length > 0 ? config : undefined
  });

  const responseText = response.text || '';
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

  return { text: responseText, groundingChunks };
}
