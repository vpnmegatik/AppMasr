import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {requireAuth} from '@/lib/db/auth';
import {listCategories} from '@/lib/db/categories';
import {createAppSubmission} from '@/lib/db/apps';
import {isValidArabicSlug, toArabicSlug} from '@/lib/utils/slug';

type Props = {
  params: {locale: 'ar-EG' | 'en'};
};

export default async function SubmitAppPage({params}: Props) {
  const context = await requireAuth(params.locale);
  const categories = await listCategories();
  const isAr = params.locale === 'ar-EG';

  async function submitAction(formData: FormData) {
    'use server';

    const userContext = await requireAuth(params.locale);

    const rawSlug = String(formData.get('slug') ?? '');
    const slug = toArabicSlug(rawSlug);

    if (!isValidArabicSlug(slug)) {
      throw new Error('Invalid Arabic slug.');
    }

    await createAppSubmission({
      slug,
      nameAr: String(formData.get('nameAr') ?? ''),
      nameEn: String(formData.get('nameEn') ?? ''),
      shortDescriptionAr: String(formData.get('shortDescriptionAr') ?? ''),
      shortDescriptionEn: String(formData.get('shortDescriptionEn') ?? ''),
      fullDescriptionAr: String(formData.get('fullDescriptionAr') ?? ''),
      fullDescriptionEn: String(formData.get('fullDescriptionEn') ?? ''),
      categoryId: String(formData.get('categoryId') ?? ''),
      version: String(formData.get('version') ?? ''),
      sourceLicense: String(formData.get('sourceLicense') ?? ''),
      fileUrl: String(formData.get('fileUrl') ?? ''),
      coverImageUrl: String(formData.get('coverImageUrl') ?? ''),
      authorId: userContext.userId!
    });

    revalidatePath(`/${params.locale}/studio/moderator`);
    redirect(`/${params.locale}/studio?submitted=1`);
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-black text-dark">{isAr ? 'إرسال أداة جديدة' : 'Submit New Tool'}</h1>
        <p className="text-slate-600">
          {isAr
            ? 'يُسمح فقط بالأدوات المفتوحة المصدر والقانونية. أي محتوى مقرصن يتم رفضه تلقائياً.'
            : 'Only legal open-source tools are accepted. Pirated content is automatically rejected.'}
        </p>
      </header>

      <form action={submitAction} className="card grid gap-4 md:grid-cols-2">
        <input type="hidden" name="authorId" value={context.userId ?? ''} />

        <label className="space-y-1 text-sm md:col-span-1">
          <span>{isAr ? 'اسم الأداة (عربي)' : 'Arabic name'}</span>
          <input name="nameAr" required className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <label className="space-y-1 text-sm md:col-span-1">
          <span>{isAr ? 'اسم الأداة (English)' : 'English name'}</span>
          <input name="nameEn" required className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span>{isAr ? 'الرابط المختصر العربي (slug)' : 'Arabic slug'}</span>
          <input name="slug" required className="w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="اداة-تفليش" />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span>{isAr ? 'وصف مختصر عربي' : 'Short description (AR)'}</span>
          <textarea name="shortDescriptionAr" required rows={2} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span>{isAr ? 'وصف مختصر English' : 'Short description (EN)'}</span>
          <textarea name="shortDescriptionEn" required rows={2} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span>{isAr ? 'الوصف الكامل عربي' : 'Full description (AR)'}</span>
          <textarea name="fullDescriptionAr" required rows={6} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span>{isAr ? 'الوصف الكامل English' : 'Full description (EN)'}</span>
          <textarea name="fullDescriptionEn" required rows={6} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <label className="space-y-1 text-sm">
          <span>{isAr ? 'الإصدار' : 'Version'}</span>
          <input name="version" required className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <label className="space-y-1 text-sm">
          <span>{isAr ? 'الرخصة' : 'License'}</span>
          <input name="sourceLicense" required className="w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="MIT" />
        </label>

        <label className="space-y-1 text-sm md:col-span-1">
          <span>{isAr ? 'التصنيف' : 'Category'}</span>
          <select name="categoryId" required className="w-full rounded-xl border border-slate-300 px-3 py-2">
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {isAr ? category.name_ar : category.name_en}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm md:col-span-1">
          <span>{isAr ? 'رابط الصورة' : 'Cover image URL'}</span>
          <input name="coverImageUrl" className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span>{isAr ? 'رابط الملف' : 'File URL'}</span>
          <input name="fileUrl" required className="w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <div className="md:col-span-2">
          <button type="submit" className="btn-primary">
            {isAr ? 'إرسال للمراجعة' : 'Submit for moderation'}
          </button>
        </div>
      </form>
    </section>
  );
}
