import DiaryModal from '@/components/DiaryModal';
import FloatingActionButton from '@/components/FloatingActionButton';
import { DiaryEntry } from '@/constants/mockData';
import { useDiary } from '@/context/DiaryContext';
import { Box, HStack, Pressable, Text, VStack } from '@gluestack-ui/themed';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { FlatList, useColorScheme } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';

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
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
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
                    borderColor={isDark ? '$borderDark800' : '$borderLight100'}
                    bg={isDark ? '$backgroundDark900' : '$white'}
                    px="$4"
                    py="$4"
                >
                    <VStack space="xs">
                        <HStack justifyContent="space-between">
                            <Text fontSize="$sm" color={isDark ? '$textLight400' : '$textDark500'}>{item.time}</Text>
                            {item.location && <Text fontSize="$xs" color={isDark ? '$textLight500' : '$textDark400'}>📍 {item.location}</Text>}
                        </HStack>
                        <Text fontSize="$md" color={isDark ? '$textLight100' : '$textDark800'}>{item.content}</Text>
                    </VStack>
                </Box>
            </Pressable>
        );
    };

    return (
        <Box flex={1} bg={isDark ? '$backgroundDark950' : '$backgroundLight0'}>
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
                key={colorScheme} // Force re-render on theme change
                theme={{
                    calendarBackground: colorScheme === 'dark' ? '#0f0f0f' : '#ffffff', // $backgroundDark950 approx
                    textSectionTitleColor: colorScheme === 'dark' ? '#a6a6a6' : '#b6c1cd',
                    selectedDayBackgroundColor: '#00adf5',
                    selectedDayTextColor: '#ffffff',
                    todayTextColor: '#00adf5',
                    dayTextColor: colorScheme === 'dark' ? '#f0f0f0' : '#2d4150',
                    textDisabledColor: colorScheme === 'dark' ? '#404040' : '#d9e1e8',
                    dotColor: '#00adf5',
                    selectedDotColor: '#ffffff',
                    arrowColor: '#00adf5',
                    disabledArrowColor: '#d9e1e8',
                    monthTextColor: colorScheme === 'dark' ? '#f0f0f0' : '#2d4150',
                    indicatorColor: '#00adf5',
                }}
            />

            <Box flex={1} mt="$4">
                <Box px="$4" py="$2" bg={isDark ? '$backgroundDark900' : '$backgroundLight100'}>
                    <Text fontSize="$sm" fontWeight="$bold" color={isDark ? '$textLight300' : '$textDark500'}>
                        {selectedDate} ({selectedEntries.length})
                    </Text>
                </Box>
                <FlatList
                    data={selectedEntries}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    ListEmptyComponent={
                        <Box py="$10" alignItems="center">
                            <Text color={isDark ? '$textLight400' : '$textDark400'}>No entries for this day.</Text>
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
