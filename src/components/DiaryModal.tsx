import {
    Button,
    ButtonText,
    CloseIcon,
    FormControl,
    FormControlLabel,
    FormControlLabelText,
    Heading,
    Icon,
    Input,
    InputField,
    Modal,
    ModalBackdrop,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    Textarea,
    TextareaInput,
    VStack
} from '@gluestack-ui/themed';
import { format } from 'date-fns';
import * as Location from 'expo-location';
import { MapPin } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { DiaryEntry } from '../constants/mockData';

interface DiaryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (entry: Omit<DiaryEntry, 'id'>) => void;
    onDelete?: (id: string) => void;
    initialEntry?: DiaryEntry | null;
    initialDate?: string;
}

import { useColorScheme } from 'react-native';

export default function DiaryModal({ isOpen, onClose, onSave, onDelete, initialEntry, initialDate }: DiaryModalProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const [content, setContent] = useState('');
    const [location, setLocation] = useState('');
    const [tags, setTags] = useState('');
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);

    // Reset or populate form when modal opens or initialEntry changes
    useEffect(() => {
        if (isOpen) {
            if (initialEntry) {
                setContent(initialEntry.content);
                setLocation(initialEntry.location || '');
                setTags(initialEntry.tags ? initialEntry.tags.join(', ') : '');
            } else {
                // Create mode
                setContent('');
                setLocation('');
                setTags('');
            }
        }
    }, [isOpen, initialEntry]);

    const handleGetLocation = async () => {
        setIsLoadingLocation(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission denied', 'Permission to access location was denied');
                return;
            }

            // Try to get last known position first for speed
            let location = await Location.getLastKnownPositionAsync({});

            // If no last known position, fetch current with timeout logic
            if (!location) {
                location = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                    timeInterval: 5000 // waiting 5 seconds
                });
            }

            if (!location) {
                throw new Error('Could not fetch location');
            }

            // Attempt Geocoding
            try {
                const address = await Location.reverseGeocodeAsync({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude
                });

                if (address && address.length > 0) {
                    const addr = address[0];
                    // Customize address format for China/Generic context
                    // e.g. "Chaoyang District, Beijing" or "Street, City"
                    const parts = [addr.city || addr.region, addr.district || addr.subregion, addr.street].filter(Boolean);
                    // Remove duplicates
                    const uniqueParts = [...new Set(parts)];
                    const locationString = uniqueParts.join(', ');
                    setLocation(locationString || `${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}`);
                } else {
                    // Fallback to coordinates
                    setLocation(`${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}`);
                }
            } catch (geoError) {
                console.warn('Geocoding failed:', geoError);
                // If geocoding fails (e.g. no Google Play Services), use coordinates
                setLocation(`${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}`);
                Alert.alert('Address unavailable', 'Could not get address from coordinates. Using Lat/Long instead.');
            }

        } catch (error: any) {
            console.error('Location Error:', error);
            Alert.alert('Error fetching location', error.message || 'Unknown error occurred');
        } finally {
            setIsLoadingLocation(false);
        }
    };

    const handleSave = () => {
        if (!content.trim()) return;

        const now = new Date();
        // Use existing date/time if editing, or current if submitting new
        // For simplicity in this iteration, editing keeps original date/time unless we add pickers
        const entryData: Omit<DiaryEntry, 'id'> = {
            date: initialEntry ? initialEntry.date : (initialDate || format(now, 'yyyy-MM-dd')),
            time: initialEntry ? initialEntry.time : format(now, 'HH:mm:ss'),
            content,
            location: location.trim() || undefined,
            tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0),
        };

        onSave(entryData);
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            finalFocusRef={undefined}
        >
            <ModalBackdrop />
            <ModalContent bg={isDark ? '$backgroundDark900' : '$white'}>
                <ModalHeader>
                    <Heading size="lg" color={isDark ? '$textLight50' : '$textDark900'}>{initialEntry ? 'Edit Entry' : 'New Entry'}</Heading>
                    <ModalCloseButton>
                        <Icon as={CloseIcon} color={isDark ? '$textLight400' : '$textDark500'} />
                    </ModalCloseButton>
                </ModalHeader>
                <ModalBody>
                    <VStack space="md">
                        <FormControl>
                            <FormControlLabel mb="$1">
                                <FormControlLabelText color={isDark ? '$textLight200' : '$textDark700'}>Content</FormControlLabelText>
                            </FormControlLabel>
                            <Textarea size="md" isReadOnly={false} isInvalid={false} isDisabled={false} w="$full" borderColor={isDark ? '$borderDark700' : '$borderLight200'}>
                                <TextareaInput
                                    placeholder="What's on your mind?"
                                    value={content}
                                    onChangeText={setContent}
                                    color={isDark ? '$textLight50' : '$textDark900'}
                                    placeholderTextColor={isDark ? '$textLight400' : '$textLight500'}
                                />
                            </Textarea>
                        </FormControl>

                        <FormControl>
                            <FormControlLabel mb="$1">
                                <FormControlLabelText color={isDark ? '$textLight200' : '$textDark700'}>Location</FormControlLabelText>
                            </FormControlLabel>
                            <Input borderColor={isDark ? '$borderDark700' : '$borderLight200'}>
                                <InputField
                                    placeholder="Where are you?"
                                    value={location}
                                    onChangeText={setLocation}
                                    color={isDark ? '$textLight50' : '$textDark900'}
                                    placeholderTextColor={isDark ? '$textLight400' : '$textLight500'}
                                />
                                <Button
                                    variant="link"
                                    onPress={handleGetLocation}
                                    isDisabled={isLoadingLocation}
                                    p="$2"
                                >
                                    <Icon as={MapPin} size="md" color="$primary500" />
                                </Button>
                            </Input>
                        </FormControl>

                        <FormControl>
                            <FormControlLabel mb="$1">
                                <FormControlLabelText color={isDark ? '$textLight200' : '$textDark700'}>Tags</FormControlLabelText>
                            </FormControlLabel>
                            <Input borderColor={isDark ? '$borderDark700' : '$borderLight200'}>
                                <InputField
                                    placeholder="Comma separated tags (e.g. work, happy)"
                                    value={tags}
                                    onChangeText={setTags}
                                    color={isDark ? '$textLight50' : '$textDark900'}
                                    placeholderTextColor={isDark ? '$textLight400' : '$textLight500'}
                                />
                            </Input>
                        </FormControl>
                    </VStack>
                </ModalBody>
                <ModalFooter>
                    <Button
                        variant="outline"
                        action="secondary"
                        mr="$3"
                        onPress={onClose}
                        borderColor={isDark ? '$borderDark700' : '$borderLight300'}
                    >
                        <ButtonText color={isDark ? '$textLight300' : '$textDark700'}>Cancel</ButtonText>
                    </Button>
                    <Button
                        size="md"
                        action="primary"
                        borderWidth="$0"
                        bg="$primary500"
                        onPress={handleSave}
                        isDisabled={!content.trim()}
                    >
                        <ButtonText>Save</ButtonText>
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
