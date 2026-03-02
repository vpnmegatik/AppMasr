import {NextResponse} from 'next/server';
import {z} from 'zod';
import {logAnalyticsEvent} from '@/lib/db/analytics';

const schema = z.object({
  eventName: z.string().min(3).max(100),
  payload: z.record(z.unknown()).optional()
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    await logAnalyticsEvent(body.eventName, body.payload ?? {});

    return NextResponse.json({ok: true});
  } catch {
    return NextResponse.json({message: 'Invalid analytics event payload.'}, {status: 400});
  }
}
