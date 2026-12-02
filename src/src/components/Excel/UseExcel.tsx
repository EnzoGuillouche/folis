import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { loadWorkbook } from './Read';

export const SHEETS = {
  pageDeGarde: 'Page de garde',
  matchs: 'Matchs',
  joueurs: 'Joueurs',
} as const;

export function useExcel(url: string) {
  const [wb, setWb] = useState<XLSX.WorkBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadWorkbook(url)
      .then((w) => {
        if (!cancelled) setWb(w);
      })
      .catch((e) => {
        console.log('Erreur Excel :', e);
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { wb, loading, error };
}