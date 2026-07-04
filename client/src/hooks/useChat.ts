import { useCallback } from 'react';
import { toast } from 'sonner';
import { useChatStore } from '../store/chatStore.js';
import { useMapStore } from '../store/mapStore.js';
import { useAuthStore } from '../store/authStore.js';
import { parseSSEChunk } from '../utils/parseSSEStream.js';
import type { AIChatResponse, ItineraryDay, Place } from '@roamwise/shared';

export function useChat(tripId: string) {
  const { isStreaming, streamBuffer, setStreaming, appendBuffer, clearBuffer, addMessage } =
    useChatStore();
  const { setPlaces, setItineraryDays, flyTo } = useMapStore();
  const { accessToken } = useAuthStore();

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isStreaming) return;

      const userMsg = {
        _id: crypto.randomUUID(),
        tripId,
        role: 'user' as const,
        content,
        timestamp: new Date().toISOString(),
      };
      addMessage(userMsg);
      setStreaming(true);
      clearBuffer();

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ tripId, message: content }),
        });

        if (!response.ok || !response.body) {
          throw new Error('Chat request failed');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accum = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          accum += decoder.decode(value, { stream: true });
          const boundary = accum.lastIndexOf('\n\n');
          if (boundary === -1) continue;

          const toProcess = accum.slice(0, boundary + 2);
          accum = accum.slice(boundary + 2);

          const chunks = parseSSEChunk(toProcess);
          for (const chunk of chunks) {
            if (chunk.event === 'token') {
              appendBuffer((chunk.data as { token: string }).token);
            } else if (chunk.event === 'status') {
              toast.info((chunk.data as { message: string }).message, { duration: 2000 });
            } else if (chunk.event === 'complete') {
              const payload = chunk.data as {
                data: AIChatResponse;
                coords?: { lat: number; lng: number };
              };

              const aiMsg = {
                _id: crypto.randomUUID(),
                tripId,
                role: 'assistant' as const,
                content: payload.data.reply ?? '',
                timestamp: new Date().toISOString(),
              };
              addMessage(aiMsg);

              if (payload.data.places?.length) {
                setPlaces(payload.data.places as Place[]);
              }
              if (payload.data.itinerary?.length) {
                setItineraryDays(payload.data.itinerary as ItineraryDay[]);
              }
              if (payload.coords && flyTo) {
                flyTo(payload.coords.lat, payload.coords.lng, 12);
              }

              clearBuffer();
              setStreaming(false);
            } else if (chunk.event === 'error') {
              toast.error((chunk.data as { message: string }).message);
              setStreaming(false);
              clearBuffer();
            }
          }
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Chat failed');
        setStreaming(false);
        clearBuffer();
      }
    },
    [tripId, isStreaming, accessToken, addMessage, setStreaming, clearBuffer, appendBuffer, setPlaces, setItineraryDays, flyTo]
  );

  return { isStreaming, streamBuffer, sendMessage };
}
