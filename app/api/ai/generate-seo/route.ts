import {NextResponse} from 'next/server';
import {z} from 'zod';
import {generateArabicContent} from '@/lib/ai/openai';
import {getAuthContext, hasElevatedRole} from '@/lib/db/auth';

const schema = z.object({
  title: z.string().min(5),
  summary: z.string().min(10),
  locale: z.enum(['ar-EG', 'en']).default('ar-EG')
});

function extractJson(text: string) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) return null;

  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const context = await getAuthContext();
    if (!hasElevatedRole(context.role)) {
      return NextResponse.json({message: 'Forbidden'}, {status: 403});
    }

    const body = schema.parse(await request.json());

    const prompt =
      body.locale === 'ar-EG'
        ? `انشئ SEO meta بالعربي لهذا المحتوى: العنوان ${body.title}، الملخص ${body.summary}. أرجع JSON فقط بهذا الشكل {"meta_title":"","meta_description":"","keywords":[""]}`
        : `Generate SEO metadata for content title ${body.title}, summary ${body.summary}. Return strict JSON: {"meta_title":"","meta_description":"","keywords":[""]}`;

    const raw = await generateArabicContent(prompt);
    const parsed = extractJson(raw);

    if (!parsed) {
      return NextResponse.json({message: 'Invalid model response format.'}, {status: 422});
    }

    return NextResponse.json({data: parsed});
  } catch (error) {
    console.error(error);
    return NextResponse.json({message: 'Failed to generate SEO data.'}, {status: 400});
  }
}
