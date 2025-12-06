import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { DiaryEntry } from '../constants/mockData';
import { addEntryToDb, deleteEntryFromDb, getEntries, initDatabase, updateEntryInDb } from '../utils/database';

interface DiaryContextType {
    entries: DiaryEntry[];
    addEntry: (entry: Omit<DiaryEntry, 'id'>) => void;
    updateEntry: (id: string, entry: Partial<DiaryEntry>) => void;
    deleteEntry: (id: string) => void;
}

const DiaryContext = createContext<DiaryContextType | undefined>(undefined);

export function DiaryProvider({ children }: { children: ReactNode }) {
    const [entries, setEntries] = useState<DiaryEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Initialize DB and load entries on mount
    useEffect(() => {
        const setup = async () => {
            try {
                await initDatabase();
                const storedEntries = await getEntries();
                setEntries(storedEntries);
            } catch (error) {
                console.error('Failed to initialize or load diary entries:', error);
            } finally {
                setIsLoading(false);
            }
        };

        setup();
    }, []);

    const addEntry = async (newEntry: Omit<DiaryEntry, 'id'>) => {
        const entry: DiaryEntry = {
            ...newEntry,
            id: Math.random().toString(36).substr(2, 9),
        };
        try {
            await addEntryToDb(entry);
            setEntries((prev) => [entry, ...prev].sort((a, b) =>
                new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()
            ));
        } catch (error) {
            console.error("Failed to add entry", error);
        }
    };

    const updateEntry = async (id: string, updatedFields: Partial<DiaryEntry>) => {
        try {
            await updateEntryInDb(id, updatedFields);
            setEntries((prev) =>
                prev.map((entry) => (entry.id === id ? { ...entry, ...updatedFields } : entry))
            );
        } catch (error) {
            console.error("Failed to update entry", error);
        }
    };

    const deleteEntry = async (id: string) => {
        try {
            await deleteEntryFromDb(id);
            setEntries((prev) => prev.filter((entry) => entry.id !== id));
        } catch (error) {
            console.error("Failed to delete entry", error);
        }
    };

    if (isLoading) {
        return null; // Or a loading spinner
    }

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
