import {NextResponse} from 'next/server';
import {getAuthContext} from '@/lib/db/auth';
import {toggleAdStatus} from '@/lib/db/ads';

export async function POST(_: Request, {params}: {params: {id: string}}) {
  try {
    const context = await getAuthContext();
    if (context.role !== 'admin') {
      return NextResponse.json({message: 'Forbidden'}, {status: 403});
    }

    await toggleAdStatus(params.id);
    return NextResponse.json({ok: true});
  } catch {
    return NextResponse.json({message: 'Failed to toggle ad status.'}, {status: 400});
  }
}
