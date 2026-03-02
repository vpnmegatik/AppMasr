import {NextResponse} from 'next/server';
import {z} from 'zod';
import {generateArabicContent} from '@/lib/ai/openai';
import {getAuthContext, hasElevatedRole} from '@/lib/db/auth';

const schema = z.object({
  appName: z.string().min(2),
  features: z.array(z.string().min(2)).min(1),
  locale: z.enum(['ar-EG', 'en']).default('ar-EG')
});

export async function POST(request: Request) {
  try {
    const context = await getAuthContext();
    if (!hasElevatedRole(context.role)) {
      return NextResponse.json({message: 'Forbidden'}, {status: 403});
    }

    const body = schema.parse(await request.json());

    const prompt =
      body.locale === 'ar-EG'
        ? `اكتب وصف احترافي موجز لتطبيق ${body.appName}. الخصائص: ${body.features.join('، ')}`
        : `Write a concise professional app description for ${body.appName}. Features: ${body.features.join(', ')}`;

    const description = await generateArabicContent(prompt);

    return NextResponse.json({description});
  } catch (error) {
    console.error(error);
    return NextResponse.json({message: 'Failed to generate description.'}, {status: 400});
  }
}
