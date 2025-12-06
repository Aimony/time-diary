import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { DiaryEntry } from '../constants/mockData';

export interface GroupedEntries {
    title: string; // "2025-12" or "十二月 2025"
    data: DiaryEntry[];
}

export function groupEntriesByMonth(entries: DiaryEntry[]): GroupedEntries[] {
    const groups: { [key: string]: DiaryEntry[] } = {};

    entries.forEach(entry => {
        const date = parseISO(entry.date);
        const monthKey = format(date, 'yyyy-MM'); // Sortable key

        if (!groups[monthKey]) {
            groups[monthKey] = [];
        }
        groups[monthKey].push(entry);
    });

    // Sort months descending
    const sortedMonths = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    return sortedMonths.map(monthKey => {
        // Format title as "十二月 2025" or similar
        const date = parseISO(monthKey + '-01');
        const title = format(date, 'MMMM yyyy', { locale: zhCN });

        // Sort entries within month descending
        const sortedEntries = groups[monthKey].sort((a, b) => {
            const timeA = new Date(`${a.date}T${a.time}`).getTime();
            const timeB = new Date(`${b.date}T${b.time}`).getTime();
            return timeB - timeA;
        });

        return {
            title,
            data: sortedEntries,
        };
    });
}
