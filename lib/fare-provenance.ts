const YEAR_MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/**
 * 來源與核對年月都齊、日期為 YYYY-MM 時，顯示「出處 · 年月核對」。
 * 缺欄、空白或日期格式不對，顯示參考值。
 */
export function fareProvenanceLabel(
    source: string | undefined,
    checkedOn: string | undefined
): string {
    const trimmedSource = (source ?? '').trim();
    const match = YEAR_MONTH.exec((checkedOn ?? '').trim());
    if (!trimmedSource || !match) return '票價為參考值';

    const month = String(Number(match[2]));
    return `${trimmedSource} · ${match[1]}年${month}月核對`;
}
