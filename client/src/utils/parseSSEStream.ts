export interface SSEChunk {
  event: string;
  data: unknown;
}

export function parseSSEChunk(raw: string): SSEChunk[] {
  const events: SSEChunk[] = [];
  const blocks = raw.split('\n\n').filter(Boolean);

  for (const block of blocks) {
    const lines = block.split('\n');
    let event = 'message';
    let dataStr = '';

    for (const line of lines) {
      if (line.startsWith('event: ')) event = line.slice(7).trim();
      else if (line.startsWith('data: ')) dataStr = line.slice(6).trim();
    }

    if (dataStr) {
      try {
        events.push({ event, data: JSON.parse(dataStr) });
      } catch {
        events.push({ event, data: dataStr });
      }
    }
  }

  return events;
}
