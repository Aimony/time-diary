import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { DiaryEntry, MOCK_ENTRIES } from '../constants/mockData';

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

    // Load entries from storage on mount
    useEffect(() => {
        const loadEntries = async () => {
            try {
                const storedEntries = await AsyncStorage.getItem('diary_entries');
                if (storedEntries) {
                    setEntries(JSON.parse(storedEntries));
                } else {
                    // Initial load, use mock data if needed, or start empty.
                    // Using MOCK_ENTRIES for now as per previous behavior, 
                    // but usually you want to start empty or check if it's first run.
                    // Let's stick to MOCK_ENTRIES for first run ensuring user sees something.
                    setEntries(MOCK_ENTRIES);
                }
            } catch (error) {
                console.error('Failed to load diary entries:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadEntries();
    }, []);

    // Save entries to storage whenever they change
    useEffect(() => {
        if (!isLoading) {
            const saveEntries = async () => {
                try {
                    await AsyncStorage.setItem('diary_entries', JSON.stringify(entries));
                } catch (error) {
                    console.error('Failed to save diary entries:', error);
                }
            };
            saveEntries();
        }
    }, [entries, isLoading]);

    const addEntry = (newEntry: Omit<DiaryEntry, 'id'>) => {
        const entry: DiaryEntry = {
            ...newEntry,
            id: Math.random().toString(36).substr(2, 9),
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
