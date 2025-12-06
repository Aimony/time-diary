import { AddIcon, Fab, FabIcon, FabLabel } from '@gluestack-ui/themed';

interface FloatingActionButtonProps {
    onPress: () => void;
}

export default function FloatingActionButton({ onPress }: FloatingActionButtonProps) {
    return (
        <Fab
            size="lg"
            placement="bottom right"
            isHovered={false}
            isDisabled={false}
            isPressed={false}
            onPress={onPress}
            bg="$primary500"
        >
            <FabIcon as={AddIcon} mr="$1" />
            <FabLabel>New</FabLabel>
        </Fab>
    );
}
