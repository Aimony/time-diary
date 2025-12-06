import { createContext, ReactNode, useContext, useState } from 'react';
import { DiaryEntry, MOCK_ENTRIES } from '../constants/mockData';

interface DiaryContextType {
    entries: DiaryEntry[];
    addEntry: (entry: Omit<DiaryEntry, 'id'>) => void;
    updateEntry: (id: string, entry: Partial<DiaryEntry>) => void;
    deleteEntry: (id: string) => void;
}

const DiaryContext = createContext<DiaryContextType | undefined>(undefined);

export function DiaryProvider({ children }: { children: ReactNode }) {
    const [entries, setEntries] = useState<DiaryEntry[]>(MOCK_ENTRIES);

    const addEntry = (newEntry: Omit<DiaryEntry, 'id'>) => {
        const entry: DiaryEntry = {
            ...newEntry,
            id: Math.random().toString(36).substr(2, 9), // Simple ID generation
        };
        setEntries((prev) => [entry, ...prev].sort((a, b) =>
            new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()
        ));
    };

    const updateEntry = (id: string, updatedFields: Partial<DiaryEntry>) => {
        setEntries((prev) =>
            prev.map((entry) => (entry.id === id ? { ...entry, ...updatedFields } : entry))
        );
    };

    const deleteEntry = (id: string) => {
        setEntries((prev) => prev.filter((entry) => entry.id !== id));
    };

    return (
        <DiaryContext.Provider value={{ entries, addEntry, updateEntry, deleteEntry }}>
            {children}
        </DiaryContext.Provider>
    );
}

export function useDiary() {
    const context = useContext(DiaryContext);
    if (context === undefined) {
        throw new Error('useDiary must be used within a DiaryProvider');
    }
    return context;
}
