import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import {
    errorReports,
    getErrorMessage,
    setErrorReports,
} from '../lib/runtime/core'

export function useErrorReports() {
    const [on, setOn] = useState(false)

    useEffect(() => {
        errorReports()
            .then(setOn)
            .catch(() => undefined)
    }, [])

    const toggle = () => {
        const next = !on

        setErrorReports(next)
            .then(() => {
                setOn(next)
                toast(
                    `Error reports turn ${next ? 'on' : 'off'} the next time the app opens`
                )
            })
            .catch((cause: unknown) => toast.error(getErrorMessage(cause)))
    }

    return { on, toggle }
}
