import React, { useState, useEffect, useRef } from 'react';
import { MapPin, AlertCircle } from 'lucide-react';
import { Message, Location, ChatMode } from './types';
import { sendMessage } from './services/gemini';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([{
    id: 'welcome',
    role: 'model',
    text: 'Hello! I am GeoChat AI. I can help you find local places using Google Maps, search the web for real-time information, or answer complex questions. What would you like to explore today?'
  }]);
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<Location | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLocationError(null);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setLocationError('Location access denied. Maps queries will not be personalized to your current location.');
        }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser.');
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text: string, mode: ChatMode) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      mode
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const { text: responseText, groundingChunks } = await sendMessage(
        text,
        messages.filter(m => m.id !== 'welcome'),
        mode,
        location
      );

      const modelMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        groundingChunks,
        mode
      };

      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: 'I encountered an error while processing your request. Please try again.'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-sm">
            <MapPin className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight">GeoChat AI</h1>
            <p className="text-sm text-slate-500">Maps, Search & Reasoning</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          {location ? (
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full font-medium">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Location Active
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-full font-medium" title={locationError || 'Locating...'}>
              <AlertCircle size={14} />
              {locationError ? 'Location Disabled' : 'Locating...'}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto divide-y divide-slate-100">
          {messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex gap-4 p-6 bg-slate-50">
              <div className="flex-shrink-0 mt-1">
                <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                </div>
              </div>
              <div className="flex-1 py-1">
                <div className="h-4 bg-slate-200 rounded w-1/4 animate-pulse" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <ChatInput onSend={handleSend} disabled={isLoading} />
    </div>
  );
}
