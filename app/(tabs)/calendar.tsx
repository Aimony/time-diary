import { Box, HStack, Pressable, Text, VStack } from '@gluestack-ui/themed';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { FlatList } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import DiaryModal from '../../components/DiaryModal';
import FloatingActionButton from '../../components/FloatingActionButton';
import { DiaryEntry } from '../../constants/mockData';
import { useDiary } from '../../context/DiaryContext';

// Setup Chinese Locale for Calendar
LocaleConfig.locales['zh'] = {
    monthNames: [
        '一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'
    ],
    monthNamesShort: ['1.', '2.', '3.', '4.', '5.', '6.', '7.', '8.', '9.', '10.', '11.', '12.'],
    dayNames: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
    dayNamesShort: ['日', '一', '二', '三', '四', '五', '六'],
    today: "今天"
};
LocaleConfig.defaultLocale = 'zh';

export default function CalendarScreen() {
    const { entries, addEntry, updateEntry, deleteEntry } = useDiary();
    const today = format(new Date(), 'yyyy-MM-dd');
    const [selectedDate, setSelectedDate] = useState(today);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);

    const handleOpenCreate = () => {
        setSelectedEntry(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (entry: DiaryEntry) => {
        setSelectedEntry(entry);
        setIsModalOpen(true);
    };

    const handleSave = (data: Omit<DiaryEntry, 'id'>) => {
        if (selectedEntry) {
            updateEntry(selectedEntry.id, data);
        } else {
            // Ensure the new entry has the selected date if we are adding from calendar view on a specific day?
            // For now let's just use the modal's date which defaults to Today or whatever the user picked.
            // Actually, it might be nice to pre-fill the selected date.
            // But DiaryModal uses 'initialEntry'.
            // Let's just use the default behavior for now (Today).
            addEntry(data);
        }
    };

    const handleDelete = (id: string) => {
        deleteEntry(id);
    };

    // Filter entries for selected date
    const selectedEntries = useMemo(() => {
        return entries.filter(entry => entry.date === selectedDate);
    }, [selectedDate, entries]);

    // Generate marked dates
    const markedDates = useMemo(() => {
        const marks: any = {};
        entries.forEach(entry => {
            marks[entry.date] = { marked: true, dotColor: '#00adf5' };
        });

        // Add selection style
        marks[selectedDate] = {
            ...marks[selectedDate],
            selected: true,
            selectedColor: '#00adf5',
            disableTouchEvent: true
        };
        return marks;
    }, [selectedDate, entries]);

    const renderItem = ({ item }: { item: DiaryEntry }) => {
        return (
            <Pressable onPress={() => handleOpenEdit(item)}>
                <Box
                    borderBottomWidth={1}
                    borderColor="$borderLight100"
                    bg="$white"
                    px="$4"
                    py="$4"
                >
                    <VStack space="xs">
                        <HStack justifyContent="space-between">
                            <Text fontSize="$sm" color="$textDark500">{item.time}</Text>
                            {item.location && <Text fontSize="$xs" color="$textDark400">📍 {item.location}</Text>}
                        </HStack>
                        <Text fontSize="$md" color="$textDark800">{item.content}</Text>
                    </VStack>
                </Box>
            </Pressable>
        );
    };

    return (
        <Box flex={1} bg="$backgroundLight0">
            <Calendar
                // Initially visible month
                current={today}
                // Handler which gets executed on day press
                onDayPress={day => {
                    setSelectedDate(day.dateString);
                }}
                // Month format in calendar title. Formatting values: http://arshaw.com/xdate/#Formatting
                monthFormat={'yyyy年 MM月'}
                // Hide month navigation arrows
                hideArrows={false}
                // Do not show days of other months in month page
                hideExtraDays={true}
                // If firstDay=1 week starts from Monday
                firstDay={1}
                // Enable swiping dates
                enableSwipeMonths={true}
                markedDates={markedDates}
                theme={{
                    todayTextColor: '#00adf5',
                    selectedDayBackgroundColor: '#00adf5',
                    arrowColor: '#00adf5',
                }}
            />

            <Box flex={1} mt="$4">
                <Box px="$4" py="$2" bg="$backgroundLight100">
                    <Text fontSize="$sm" fontWeight="$bold" color="$textDark500">
                        {selectedDate} ({selectedEntries.length})
                    </Text>
                </Box>
                <FlatList
                    data={selectedEntries}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    ListEmptyComponent={
                        <Box py="$10" alignItems="center">
                            <Text color="$textDark400">No entries for this day.</Text>
                        </Box>
                    }
                    contentContainerStyle={{ paddingBottom: 80 }}
                />
            </Box>
            <FloatingActionButton onPress={handleOpenCreate} />
            <DiaryModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                onDelete={handleDelete}
                initialEntry={selectedEntry}
                initialDate={selectedDate}
            />
        </Box>
    );
}
