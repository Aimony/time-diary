import DiaryModal from '@/components/DiaryModal';
import FloatingActionButton from '@/components/FloatingActionButton';
import { DiaryEntry } from '@/constants/mockData';
import { useDiary } from '@/context/DiaryContext';
import { groupEntriesByMonth } from '@/utils/groupEntries';
import { Box, HStack, Icon, Input, InputField, InputIcon, InputSlot, Pressable, SearchIcon, Text, TrashIcon, VStack } from '@gluestack-ui/themed';
import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useState } from 'react';
import { Alert, SectionList } from 'react-native';
import { GestureHandlerRootView, Swipeable } from 'react-native-gesture-handler';

export default function TabOneScreen() {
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
    <Box bg="$backgroundLight0" px="$4" py="$3">
      <Text fontSize="$2xl" fontWeight="$bold" color="$textDark900">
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
          bg="$backgroundLight0"
        >
          <Box
            borderBottomWidth={1}
            borderColor="$borderLight100"
            bg="$white"
            px="$4"
            py="$4"
          >
            <HStack space="md">
              {/* Date Column */}
              <VStack w="$16" alignItems="center">
                <Text fontSize="$sm" color="$textDark500" fontWeight="$medium">
                  {weekDay}
                </Text>
                <Text fontSize="$2xl" fontWeight="$bold" color="$textDark900" lineHeight="$2xl">
                  {day}
                </Text>
                <Text fontSize="$xs" color="$textDark400">
                  {item.time}
                </Text>
              </VStack>

              {/* Content Column */}
              <VStack flex={1} space="xs">
                <Text
                  fontSize="$md"
                  color="$textDark800"
                  numberOfLines={3}
                  ellipsizeMode="tail"
                >
                  {item.content}
                </Text>
                {item.location && (
                  <Text fontSize="$xs" color="$textDark400">
                    📍 {item.location}
                  </Text>
                )}
                {item.tags && (
                  <HStack space="xs" flexWrap="wrap">
                    {item.tags.map(tag => (
                      <Box key={tag} bg="$backgroundLight100" px="$2" py="$1" rounded="$sm">
                        <Text fontSize="$xs" color="$primary500">#{tag}</Text>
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
      <Box flex={1} bg="$backgroundLight0">
        <Box px="$4" py="$2" bg="$white">
          <Input>
            <InputSlot pl="$3">
              <InputIcon as={SearchIcon} />
            </InputSlot>
            <InputField
              placeholder="Search diaries..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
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
