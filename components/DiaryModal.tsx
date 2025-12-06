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
import { useEffect, useState } from 'react';
import { DiaryEntry } from '../constants/mockData';

interface DiaryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (entry: Omit<DiaryEntry, 'id'>) => void;
    onDelete?: (id: string) => void;
    initialEntry?: DiaryEntry | null;
}

export default function DiaryModal({ isOpen, onClose, onSave, onDelete, initialEntry }: DiaryModalProps) {
    const [content, setContent] = useState('');
    const [location, setLocation] = useState('');
    const [tags, setTags] = useState('');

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

    const handleSave = () => {
        if (!content.trim()) return;

        const now = new Date();
        // Use existing date/time if editing, or current if submitting new
        // For simplicity in this iteration, editing keeps original date/time unless we add pickers
        const entryData: Omit<DiaryEntry, 'id'> = {
            date: initialEntry ? initialEntry.date : format(now, 'yyyy-MM-dd'),
            time: initialEntry ? initialEntry.time : format(now, 'HH:mm'),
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
            <ModalContent>
                <ModalHeader>
                    <Heading size="lg">{initialEntry ? 'Edit Entry' : 'New Entry'}</Heading>
                    <ModalCloseButton>
                        <Icon as={CloseIcon} />
                    </ModalCloseButton>
                </ModalHeader>
                <ModalBody>
                    <VStack space="md">
                        <FormControl>
                            <FormControlLabel mb="$1">
                                <FormControlLabelText>Content</FormControlLabelText>
                            </FormControlLabel>
                            <Textarea size="md" isReadOnly={false} isInvalid={false} isDisabled={false} w="$full">
                                <TextareaInput
                                    placeholder="What's on your mind?"
                                    value={content}
                                    onChangeText={setContent}
                                />
                            </Textarea>
                        </FormControl>

                        <FormControl>
                            <FormControlLabel mb="$1">
                                <FormControlLabelText>Location</FormControlLabelText>
                            </FormControlLabel>
                            <Input>
                                <InputField
                                    placeholder="Where are you?"
                                    value={location}
                                    onChangeText={setLocation}
                                />
                            </Input>
                        </FormControl>

                        <FormControl>
                            <FormControlLabel mb="$1">
                                <FormControlLabelText>Tags</FormControlLabelText>
                            </FormControlLabel>
                            <Input>
                                <InputField
                                    placeholder="Comma separated tags (e.g. work, happy)"
                                    value={tags}
                                    onChangeText={setTags}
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
                    >
                        <ButtonText>Cancel</ButtonText>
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
