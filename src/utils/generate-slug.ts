export type SlugifyOptions = {
  lower?: boolean; // приводить к нижнему регистру (default: true)
  strict?: boolean; // убрать все не ASCII-символы кроме дефиса (default: false)
  replacement?: string; // символ для замены пробелов/неалфавитных (default: '-')
  maxLength?: number; // обрезать до указанной длины (default: undefined)
  transliterate?: boolean; // делать простую транслитерацию кириллицы (default: true)
};

const defaultOptions: SlugifyOptions = {
  lower: true,
  strict: false,
  replacement: '-',
  transliterate: true
};

const cyrillicMap: Record<string, string> = {
  // русский/украинский базовый набор
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  ґ: 'g',
  д: 'd',
  е: 'e',
  ё: 'yo',
  є: 'ye',
  ж: 'zh',
  з: 'z',
  и: 'i',
  і: 'i',
  ї: 'i',
  й: 'j',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ь: '',
  ъ: '',
  ю: 'yu',
  я: 'ya',
  '’': '',
  "'": '',
  ʼ: '',
  '–': '-',
  '—': '-'
};

function transliterate(str: string): string {
  return str
    .split('')
    .map(ch => {
      const lower = ch.toLowerCase();
      if (cyrillicMap[lower]) {
        // preserve case by simple heuristic: if original uppercase, capitalize translit
        const out = cyrillicMap[lower];
        return ch === lower ? out : out.charAt(0).toUpperCase() + out.slice(1);
      }
      return ch;
    })
    .join('');
}

/**
 * generateSlug - converts arbitrary string to URL-friendly slug
 */
export function generateSlug(input: string, opts?: SlugifyOptions): string {
  const options = { ...defaultOptions, ...(opts || {}) };
  if (!input) return '';

  let s = input.trim();

  if (options.transliterate) {
    s = transliterate(s);
  }

  // normalize unicode to decompose accents (NFKD)
  s = s.normalize ? s.normalize('NFKD') : s;

  // remove combining marks (accents)
  s = s.replace(/[\u0300-\u036f]/g, '');

  // replace non-alphanumeric (unicode) with replacement
  const rep = options.replacement ?? '-';

  // if strict, first remove all non ASCII letters/digits (except replacement)
  if (options.strict) {
    s = s.replace(/[^A-Za-z0-9]+/g, rep);
  } else {
    // allow unicode letters/digits, but replace spaces/punctuation with replacement
    // keep letters, numbers; replace anything else with replacement
    s = s.replace(/[^-\p{L}\p{N}]+/gu, rep);
  }

  // collapse multiple replacements into one
  const esc = rep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rxCollapse = new RegExp(`${esc}{2,}`, 'g');
  s = s.replace(rxCollapse, rep);

  // trim replacement from edges
  const rxTrim = new RegExp(`(^${esc}|${esc}$)`, 'g');
  s = s.replace(rxTrim, '');

  if (options.lower) s = s.toLowerCase();

  if (options.maxLength && s.length > options.maxLength) {
    s = s.slice(0, options.maxLength);
    // trim trailing replacement if any after cut
    s = s.replace(rxTrim, '');
  }

  return s;
}
