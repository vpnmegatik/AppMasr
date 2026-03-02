'use client';

import {useState} from 'react';

type Props = {
  appId: string;
  locale: 'ar-EG' | 'en';
};

export function DownloadButton({appId, locale}: Props) {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string>('');

  async function handleDownload() {
    setLoading(true);
    setFeedback('');

    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({appId})
      });

      const data = (await response.json()) as {
        message: string;
        downloadUrl?: string;
      };

      if (!response.ok) {
        setFeedback(data.message);
        return;
      }

      setFeedback(data.message);

      if (data.downloadUrl) {
        window.location.href = data.downloadUrl;
      }
    } catch {
      setFeedback(locale === 'ar-EG' ? 'حدث خطأ أثناء تجهيز التحميل.' : 'Failed to prepare download.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" onClick={handleDownload} disabled={loading} className="btn-primary disabled:opacity-60">
        {loading
          ? locale === 'ar-EG'
            ? 'جارٍ التجهيز...'
            : 'Preparing...'
          : locale === 'ar-EG'
            ? 'تحميل الآن'
            : 'Download now'}
      </button>

      {feedback ? <p className="text-xs text-slate-600">{feedback}</p> : null}
    </div>
  );
}
