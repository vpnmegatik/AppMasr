import {NextResponse} from 'next/server';
import {z} from 'zod';
import {approveOrRejectTutorial} from '@/lib/db/tutorials';
import {getAuthContext, hasElevatedRole} from '@/lib/db/auth';

const schema = z.object({
  status: z.enum(['approved', 'rejected'])
});

export async function POST(request: Request, {params}: {params: {id: string}}) {
  try {
    const context = await getAuthContext();
    if (!hasElevatedRole(context.role)) {
      return NextResponse.json({message: 'Forbidden'}, {status: 403});
    }

    const body = schema.parse(await request.json());
    await approveOrRejectTutorial(params.id, body.status);

    return NextResponse.json({ok: true});
  } catch (error) {
    console.error(error);
    return NextResponse.json({message: 'Failed to update tutorial moderation status.'}, {status: 400});
  }
}
