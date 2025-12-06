export interface DiaryEntry {
    id: string;
    date: string; // YYYY-MM-DD
    time: string;
    content: string;
    location?: string;
    tags?: string[];
    images?: string[];
}

export const MOCK_ENTRIES: DiaryEntry[] = [
    {
        id: '1',
        date: '2025-12-06',
        time: '10:00',
        content: 'Started building the diary app today using Expo and Gluestack. It looks promising!',
        location: 'Home',
        tags: ['coding', 'react-native'],
    },
    {
        id: '2',
        date: '2025-12-06',
        time: '14:30',
        content: 'Debugging some layout issues. Coffee is helping.',
        location: 'Cafe',
    },
    {
        id: '3',
        date: '2025-12-05',
        time: '09:00',
        content: 'Planning phase complete. Ready to code.',
    },
    {
        id: '4',
        date: '2025-12-04',
        time: '20:00',
        content: 'Went for a run. The weather was nice.',
        location: 'Park',
        tags: ['exercise'],
    },
    {
        id: '5',
        date: '2025-12-26',
        time: '10:00',
        content: 'Christmas hangover.',
    }
];
