import {NextResponse} from 'next/server';
import {getAuthContext, hasElevatedRole} from '@/lib/db/auth';
import {resolveReport} from '@/lib/db/reports';

export async function POST(_: Request, {params}: {params: {id: string}}) {
  try {
    const context = await getAuthContext();
    if (!hasElevatedRole(context.role)) {
      return NextResponse.json({message: 'Forbidden'}, {status: 403});
    }

    await resolveReport(params.id);
    return NextResponse.json({ok: true});
  } catch {
    return NextResponse.json({message: 'Failed to resolve report.'}, {status: 400});
  }
}
