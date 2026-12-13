const NAMED: Record<string, string> = {
    ' ': 'Space',
    'ArrowDown': 'Down Arrow',
    'ArrowLeft': 'Left Arrow',
    'ArrowRight': 'Right Arrow',
    'ArrowUp': 'Up Arrow',
    'Control': 'Ctrl',
    'Enter': 'Return',
    'Escape': 'Esc',
    'Meta': 'Ctrl',
}

const BUTTONS: Record<number, string> = {
    0: 'Button 1',
    1: 'Button 3',
    2: 'Button 2',
    3: 'Button 4',
    4: 'Button 5',
}

export const tokenForKey = (key: string): string => {
    const named = NAMED[key]

    if (named) {
        return named
    }

    return key.length === 1 ? key.toLowerCase() : key
}

export const tokenForButton = (button: number): string =>
    BUTTONS[button] ?? `Button ${button + 1}`

const ORDER = ['Ctrl', 'Alt', 'Shift']

export const orderTokens = (tokens: string[]): string[] => {
    const modifiers = ORDER.filter(name => tokens.includes(name))
    const rest = tokens.filter(token => !ORDER.includes(token))

    return [...modifiers, ...rest]
}
