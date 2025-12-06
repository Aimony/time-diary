import * as SQLite from 'expo-sqlite';
import { DiaryEntry } from '../constants/mockData';

const db = SQLite.openDatabaseSync('diary.db');

// 初始化数据库
export const initDatabase = async () => {
    try {
        await db.execAsync(`
      CREATE TABLE IF NOT EXISTS diary_entries (
        id TEXT PRIMARY KEY NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        content TEXT NOT NULL,
        location TEXT,
        tags TEXT,
        images TEXT
      );
    `);
        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Failed to initialize database:', error);
    }
};

// 获取所有日记
export const getEntries = async (): Promise<DiaryEntry[]> => {
    try {
        const allRows: any[] = await db.getAllAsync('SELECT * FROM diary_entries ORDER BY date DESC, time DESC');
        return allRows.map(row => ({
            ...row,
            tags: row.tags ? JSON.parse(row.tags) : [],
            images: row.images ? JSON.parse(row.images) : [],
        }));
    } catch (error) {
        console.error('Failed to get entries:', error);
        return [];
    }
};

// 添加日记到数据库
export const addEntryToDb = async (entry: DiaryEntry) => {
    try {
        await db.runAsync(
            'INSERT INTO diary_entries (id, date, time, content, location, tags, images) VALUES (?, ?, ?, ?, ?, ?, ?)',
            entry.id,
            entry.date,
            entry.time,
            entry.content,
            entry.location || '',
            JSON.stringify(entry.tags || []),
            JSON.stringify(entry.images || [])
        );
    } catch (error) {
        console.error('Failed to add entry:', error);
        throw error;
    }
};

// 更新数据库中的日记
export const updateEntryInDb = async (id: string, entry: Partial<DiaryEntry>) => {
    try {
        const fields = Object.keys(entry).filter(key => key !== 'id');
        if (fields.length === 0) return;

        const setClause = fields.map(field => `${field} = ?`).join(', ');
        const values = fields.map(field => {
            const value = (entry as any)[field];
            if (field === 'tags' || field === 'images') {
                return JSON.stringify(value || []);
            }
            return value;
        });

        await db.runAsync(
            `UPDATE diary_entries SET ${setClause} WHERE id = ?`,
            ...values,
            id
        );
    } catch (error) {
        console.error('Failed to update entry:', error);
        throw error;
    }
};

// 从数据库删除日记
export const deleteEntryFromDb = async (id: string) => {
    try {
        await db.runAsync('DELETE FROM diary_entries WHERE id = ?', id);
    } catch (error) {
        console.error('Failed to delete entry:', error);
        throw error;
    }
};
