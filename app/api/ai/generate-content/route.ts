import {NextResponse} from 'next/server';
import {z} from 'zod';
import {getAuthContext, hasElevatedRole} from '@/lib/db/auth';
import {generateArabicContent} from '@/lib/ai/openai';

const schema = z.object({
  topic: z.string().min(5),
  contentType: z.enum(['tutorial', 'guide', 'app_review'])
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

    const prompt = `
اكتب محتوى ${body.contentType} حول: ${body.topic}
أرجع JSON صحيح فقط بالمفاتيح التالية:
{
  "title_ar": "",
  "title_en": "",
  "excerpt_ar": "",
  "excerpt_en": "",
  "body_ar": "",
  "body_en": "",
  "slug_ar": "",
  "seo_keywords": ["", ""]
}
    `;

    const raw = await generateArabicContent(prompt);
    const parsed = extractJson(raw);

    if (!parsed) {
      return NextResponse.json({message: 'Model returned invalid format.'}, {status: 422});
    }

    return NextResponse.json({data: parsed});
  } catch (error) {
    console.error(error);
    return NextResponse.json({message: 'Failed to generate content.'}, {status: 400});
  }
}
