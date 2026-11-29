import type { TabDef } from './catalog.types'

import { choice, game, percent, slider, toggle } from './catalog.builders'

const CAMERA_LOCK = [
    { label: 'Per-side offset', value: '0' },
    { label: 'Fixed offset', value: '1' },
    { label: 'Semi-locked', value: '2' },
]

export const GAME_TAB: TabDef = {
    groups: [
        {
            fields: [
                toggle(
                    game('General', 'OSXMouseAcceleration'),
                    'Use software mouse',
                    '0',
                    {
                        hint: 'Vertical sync must be off.',
                        wide: true,
                    }
                ),
                slider(
                    game('General', 'GameMouseSpeed'),
                    'Mouse speed',
                    { max: 20, min: 0, scale: 1 },
                    '10'
                ),
                percent(
                    game('HUD', 'MapScrollSpeed'),
                    'Camera move speed (mouse)'
                ),
                percent(
                    game('HUD', 'KeyboardScrollSpeed'),
                    'Camera move speed (keyboard)'
                ),
                percent(
                    game('HUD', 'MiddleMouseScrollSpeed'),
                    'Camera move speed (middle mouse)'
                ),
                toggle(
                    game('General', 'SnapCameraOnRespawn'),
                    'Move camera on revive'
                ),
                toggle(
                    game('HUD', 'ScrollSmoothingEnabled'),
                    'Enable smooth camera',
                    '0'
                ),
                toggle(
                    game('HUD', 'MiddleClickDragScrollEnabled'),
                    'Mouse button drag scroll',
                    '0'
                ),
                choice(
                    game('HUD', 'CameraLockMode'),
                    'Camera lock mode',
                    CAMERA_LOCK,
                    '1'
                ),
            ],
            label: 'Controls',
        },
        {
            fields: [
                toggle(game('General', 'AutoAcquireTarget'), 'Auto attack'),
                toggle(
                    game('General', 'PredictMovement'),
                    'Use movement prediction',
                    '0'
                ),
                toggle(
                    game('General', 'ShowTurretRangeIndicators'),
                    'Show turret range indicators (co-op vs AI)'
                ),
                toggle(
                    game('General', 'EnableTargetedAttackMove'),
                    'Attack move on cursor'
                ),
                toggle(
                    game('General', 'EnableLeftMouseButtonAttackMove'),
                    'Left click triggers attack move',
                    '0'
                ),
                toggle(
                    game('General', 'TargetChampionsOnlyAsToggle'),
                    'Treat "target champions only" as a toggle'
                ),
                toggle(
                    game('General', 'RecommendJunglePaths'),
                    'Display recommended jungle path',
                    '0'
                ),
            ],
            label: 'Gameplay',
        },
        {
            fields: [
                toggle(
                    game('HUD', 'SmartCastOnKeyRelease'),
                    'Replace quick cast with quick cast with indicator in the quickbind UI',
                    '0',
                    { wide: true }
                ),
                toggle(
                    game(
                        'HUD',
                        'SmartCastWithIndicator_CastWhenNewSpellSelected'
                    ),
                    'Cast the pressed spell when another spell is pressed',
                    '0',
                    { wide: true }
                ),
            ],
            label: 'Quick cast with indicator',
        },
        {
            fields: [
                toggle(
                    game('Chat', 'EnableChatFilter'),
                    'Enable language filter'
                ),
            ],
            label: 'Chat',
        },
    ],
    id: 'game',
    label: 'Game',
}
