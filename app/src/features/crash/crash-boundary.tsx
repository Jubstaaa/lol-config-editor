import type { ReactNode } from 'react'

import { useState } from 'react'
import { ErrorBoundary } from 'react-error-boundary'

import { Button } from '@/components/ui/button'

interface CrashBoundaryProps {
    children: ReactNode
}

interface CrashScreenProps {
    error: unknown
    onRetry: () => void
    where: string
}

const stackOf = (error: unknown): string =>
    error instanceof Error ? (error.stack ?? error.message) : String(error)

export default function CrashBoundary({ children }: CrashBoundaryProps) {
    const [where, setWhere] = useState('')

    return (
        <ErrorBoundary
            fallbackRender={({ error, resetErrorBoundary }) => (
                <CrashScreen
                    error={error}
                    onRetry={resetErrorBoundary}
                    where={where}
                />
            )}
            onError={(error, info) => {
                setWhere(info.componentStack ?? '')
                console.error('render failed', error, info.componentStack)
            }}
            onReset={() => {
                setWhere('')
            }}>
            {children}
        </ErrorBoundary>
    )
}

function CrashScreen({ error, onRetry, where }: CrashScreenProps) {
    return (
        <div className="grid h-full place-items-center p-6">
            <div className="max-w-full space-y-3 overflow-auto">
                <p className="text-sm font-semibold text-danger-400">
                    Something in the editor crashed
                </p>
                <pre className="text-[11px] whitespace-pre-wrap text-gold-300">
                    {stackOf(error)}
                </pre>
                <pre className="text-[10px] whitespace-pre-wrap text-gold-500">
                    {where.split('\n').slice(0, 12).join('\n')}
                </pre>
                <Button onClick={onRetry} type="button" variant="outline">
                    Try again
                </Button>
            </div>
        </div>
    )
}
