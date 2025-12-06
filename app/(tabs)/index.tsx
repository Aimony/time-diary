import DiaryModal from '@/components/DiaryModal';
import FloatingActionButton from '@/components/FloatingActionButton';
import { DiaryEntry } from '@/constants/mockData';
import { useDiary } from '@/context/DiaryContext';
import { groupEntriesByMonth } from '@/utils/groupEntries';
import { Box, CloseIcon, HStack, Icon, Input, InputField, InputIcon, InputSlot, Pressable, SearchIcon, Text, TrashIcon, VStack } from '@gluestack-ui/themed';
import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useState } from 'react';
import { Alert, SectionList } from 'react-native';
import { GestureHandlerRootView, Swipeable } from 'react-native-gesture-handler';

import { useColorScheme } from 'react-native';

export default function TabOneScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { entries, addEntry, updateEntry, deleteEntry } = useDiary();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);

  const filteredEntries = entries.filter((entry) => {
    const query = searchQuery.toLowerCase();
    const contentMatch = entry.content.toLowerCase().includes(query);
    const locationMatch = entry.location?.toLowerCase().includes(query);
    const tagsMatch = entry.tags?.some(tag => tag.toLowerCase().includes(query));
    return contentMatch || locationMatch || tagsMatch;
  });

  const sections = groupEntriesByMonth(filteredEntries);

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
      addEntry(data);
    }
  };

  const handleDelete = (id: string) => {
    deleteEntry(id);
  };

  const ExampleRightAction = (id: string) => {
    return (
      <Pressable
        onPress={() => {
          Alert.alert(
            "Delete Entry",
            "Are you sure you want to delete this entry?",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", onPress: () => handleDelete(id), style: "destructive" }
            ]
          );
        }}
        w="$20"
        bg="$error500"
        justifyContent="center"
        alignItems="center"
      >
        <Icon as={TrashIcon} color="$white" />
      </Pressable>
    );
  };

  const renderSectionHeader = ({ section: { title } }: { section: { title: string } }) => (
    <Box bg={isDark ? '$backgroundDark950' : '$backgroundLight0'} px="$4" py="$3">
      <Text fontSize="$2xl" fontWeight="$bold" color={isDark ? '$textLight50' : '$textDark900'}>
        {title}
      </Text>
    </Box>
  );

  const renderItem = ({ item }: { item: DiaryEntry }) => {
    const date = parseISO(item.date);
    const day = format(date, 'dd');
    const weekDay = format(date, 'EEE', { locale: zhCN });

    return (
      <Swipeable
        renderRightActions={() => ExampleRightAction(item.id)}
      >
        <Pressable
          onPress={() => handleOpenEdit(item)}
          bg={isDark ? '$backgroundDark950' : '$backgroundLight0'}
        >
          <Box
            borderBottomWidth={1}
            borderColor={isDark ? '$borderDark800' : '$borderLight100'}
            bg={isDark ? '$backgroundDark900' : '$white'}
            px="$4"
            py="$4"
          >
            <HStack space="md">
              {/* Date Column */}
              <VStack w="$16" alignItems="center">
                <Text fontSize="$sm" color={isDark ? '$textLight400' : '$textDark500'} fontWeight="$medium">
                  {weekDay}
                </Text>
                <Text fontSize="$2xl" fontWeight="$bold" color={isDark ? '$textLight50' : '$textDark900'} lineHeight="$2xl">
                  {day}
                </Text>
                <Text fontSize="$xs" color={isDark ? '$textLight500' : '$textDark400'}>
                  {item.time}
                </Text>
              </VStack>

              {/* Content Column */}
              <VStack flex={1} space="xs">
                <Text
                  fontSize="$md"
                  color={isDark ? '$textLight100' : '$textDark800'}
                  numberOfLines={3}
                  ellipsizeMode="tail"
                >
                  {item.content}
                </Text>
                {item.location && (
                  <Text fontSize="$xs" color={isDark ? '$textLight400' : '$textDark400'}>
                    📍 {item.location}
                  </Text>
                )}
                {item.tags && (
                  <HStack space="xs" flexWrap="wrap">
                    {item.tags.map(tag => (
                      <Box key={tag} bg={isDark ? '$backgroundDark800' : '$backgroundLight100'} px="$2" py="$1" rounded="$sm">
                        <Text fontSize="$xs" color={isDark ? '$primary400' : '$primary500'}>#{tag}</Text>
                      </Box>
                    ))}
                  </HStack>
                )}
              </VStack>
            </HStack>
          </Box>
        </Pressable>
      </Swipeable>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Box flex={1} bg={isDark ? '$backgroundDark950' : '$backgroundLight0'}>
        <Box px="$4" py="$2" bg={isDark ? '$backgroundDark900' : '$white'}>
          <Input borderColor={isDark ? '$borderDark700' : '$borderLight300'}>
            <InputSlot pl="$3">
              <InputIcon as={SearchIcon} color={isDark ? '$textLight400' : '$textDark400'} />
            </InputSlot>
            <InputField
              placeholder="Search diaries..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              color={isDark ? '$textLight50' : '$textDark900'}
              placeholderTextColor={isDark ? '$textLight400' : '$textLight500'}
            />
            {searchQuery.length > 0 && (
              <InputSlot pr="$3" onPress={() => setSearchQuery('')}>
                <InputIcon as={CloseIcon} color={isDark ? '$textLight400' : '$textDark400'} />
              </InputSlot>
            )}
          </Input>
        </Box>
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={{ paddingBottom: 80 }}
        />
        <FloatingActionButton onPress={handleOpenCreate} />
        <DiaryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          onDelete={handleDelete}
          initialEntry={selectedEntry}
        />
      </Box>
    </GestureHandlerRootView>
  );
}
