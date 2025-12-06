import { MOCK_ENTRIES } from '@/constants/mockData';
import { groupEntriesByMonth } from '@/utils/groupEntries';
import { Box, HStack, Text, VStack } from '@gluestack-ui/themed';
import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { SectionList } from 'react-native';

export default function TabOneScreen() {
  const sections = groupEntriesByMonth(MOCK_ENTRIES);

  const renderSectionHeader = ({ section: { title } }: { section: { title: string } }) => (
    <Box bg="$backgroundLight0" px="$4" py="$3">
      <Text fontSize="$2xl" fontWeight="$bold" color="$textDark900">
        {title}
      </Text>
    </Box>
  );

  const renderItem = ({ item }: { item: typeof MOCK_ENTRIES[0] }) => {
    const date = parseISO(item.date);
    const day = format(date, 'dd');
    const weekDay = format(date, 'EEE', { locale: zhCN });

    return (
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
    );
  };

  return (
    <Box flex={1} bg="$backgroundLight0">
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </Box>
  );
}
