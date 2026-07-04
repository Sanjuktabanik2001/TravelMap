import axios from 'axios';
import { env } from '../../../config/env.js';
import type { TrainOption } from '@roamwise/shared';

interface RailYatriTrain {
  train_number: string;
  train_name: string;
  from_time: string;
  to_time: string;
  duration: string;
  fare?: {
    SL?: number;
    '3A'?: number;
    '2A'?: number;
    '1A'?: number;
  };
  running_days?: string[];
}

export async function searchTrains(
  fromCode: string,
  toCode: string,
  date: string
): Promise<TrainOption[]> {
  try {
    const formattedDate = date.replace(/-/g, '');
    const { data } = await axios.get(
      `${env.RAILYATRI_BASE_URL}/api/trains-between-stations-v2`,
      {
        params: {
          from_station_code: fromCode,
          to_station_code: toCode,
          date: formattedDate,
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; RoamWise/1.0)',
          Accept: 'application/json',
        },
        timeout: 15000,
      }
    );

    const trains: RailYatriTrain[] = data?.trains ?? data?.data?.trains ?? [];
    return trains.slice(0, 20).map((t, i) => normalizeTrainOption(t, i, fromCode, toCode, date));
  } catch {
    return [];
  }
}

function normalizeTrainOption(
  t: RailYatriTrain,
  index: number,
  from: string,
  to: string,
  date: string
): TrainOption {
  const durationMinutes = parseDurationToMinutes(t.duration ?? '0h 0m');

  return {
    id: `${t.train_number}-${index}`,
    trainName: t.train_name ?? 'Unknown Train',
    trainNo: t.train_number ?? '',
    departure: t.from_time ?? '',
    arrival: t.to_time ?? '',
    duration: durationMinutes,
    price: {
      sleeper: t.fare?.SL,
      ac3: t.fare?.['3A'],
      ac2: t.fare?.['2A'],
      ac1: t.fare?.['1A'],
    },
    availability: 'AVAILABLE',
    source: 'railyatri',
    origin: from,
    destination: to,
    date,
    runsOn: t.running_days ?? [],
  };
}

function parseDurationToMinutes(dur: string): number {
  const match = dur.match(/(\d+)h\s*(\d+)m/);
  if (!match) return 0;
  return parseInt(match[1]) * 60 + parseInt(match[2]);
}
