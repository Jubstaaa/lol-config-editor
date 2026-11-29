import type { TabDef } from './catalog.types'

import { choice, game, percent, toggle } from './catalog.builders'

export const SOUND_TAB: TabDef = {
    groups: [
        {
            fields: [
                percent(game('Volume', 'MasterVolume'), 'Master volume'),
                percent(
                    game('Volume', 'MusicVolume'),
                    'Music volume',
                    '0.7500'
                ),
                percent(
                    game('Volume', 'AnnouncerVolume'),
                    'Announcer volume',
                    '0.5900'
                ),
                percent(
                    game('Volume', 'VoiceVolume'),
                    'Voice volume',
                    '0.5900'
                ),
                percent(
                    game('Volume', 'SfxVolume'),
                    'Sound FX volume',
                    '0.7500'
                ),
                percent(
                    game('Volume', 'AmbienceVolume'),
                    'Ambience volume',
                    '0.7500'
                ),
                percent(
                    game('Volume', 'PingsVolume'),
                    'Pings volume',
                    '0.7500'
                ),
                percent(
                    game('Volume', 'NotificationsVolume'),
                    'Notifications volume',
                    '0.7500'
                ),
            ],
            label: 'Volume',
        },
        {
            fields: [
                toggle(game('Volume', 'MasterMute'), 'Mute master', '0'),
                toggle(game('Volume', 'MusicMute'), 'Mute music', '0'),
                toggle(game('Volume', 'SfxMute'), 'Mute sound FX', '0'),
                toggle(game('Volume', 'VoiceMute'), 'Mute voice', '0'),
                toggle(game('Volume', 'AnnouncerMute'), 'Mute announcer', '0'),
                toggle(game('Volume', 'AmbienceMute'), 'Mute ambience', '0'),
                toggle(game('Volume', 'PingsMute'), 'Mute pings', '0'),
                toggle(
                    game('Volume', 'NotificationsMute'),
                    'Mute notifications',
                    '0'
                ),
            ],
            hint: 'League stores these the plain way round: 1 means muted.',
            label: 'Mute channels',
        },
        {
            fields: [
                toggle(
                    game('General', 'EnableAudio'),
                    'Disable all sound',
                    '1',
                    { invert: true }
                ),
                choice(
                    game('General', 'ThemeMusic'),
                    'Theme music',
                    [
                        { label: 'Updated', value: '0' },
                        { label: 'Classic', value: '1' },
                    ],
                    '0'
                ),
            ],
            label: 'General',
        },
        {
            fields: [
                toggle(
                    game('Voice', 'ShowVoiceChatHalos'),
                    'Show voice chat halos'
                ),
                toggle(
                    game('Voice', 'ShowVoicePanelWithScoreboard'),
                    'Show voice panel with scoreboard'
                ),
            ],
            label: 'Voice chat',
        },
    ],
    id: 'sound',
    label: 'Sound',
}
