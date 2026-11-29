import type { TabDef } from './catalog.types'

import { game, percent, toggle } from './catalog.builders'

export const VIDEO_TAB: TabDef = {
    groups: [
        {
            fields: [
                toggle(
                    game('General', 'RelativeTeamColors'),
                    'Use relative team colours',
                    '0'
                ),
                toggle(
                    game('General', 'EnableScreenShake'),
                    'Enable screen shake'
                ),
                toggle(
                    game('HUD', 'ShowFPSAndLatency'),
                    'Show FPS and latency',
                    '0'
                ),
            ],
            label: 'General',
        },
        {
            fields: [
                percent(game('Accessibility', 'ColorLevel'), 'Colour level'),
                percent(game('Accessibility', 'ColorGamma'), 'Colour gamma'),
                percent(
                    game('Accessibility', 'ColorBrightness'),
                    'Colour brightness'
                ),
                percent(
                    game('Accessibility', 'ColorContrast'),
                    'Colour contrast'
                ),
            ],
            hint: 'League writes these as 0–1; shown here as percentages.',
            label: 'Accessibility',
        },
    ],
    id: 'video',
    label: 'Video',
}
