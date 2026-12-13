import { useEffect } from 'react'
import { toast } from 'sonner'

import { getErrorMessage } from '../lib/runtime/core'
import { checkForUpdate, type PendingUpdate } from '../lib/runtime/update'

const UPDATE_TOAST = 'update-available'

const offerUpdate = (found: PendingUpdate) => {
    toast(`Version ${found.version} is out`, {
        action: {
            label: 'Install',
            onClick: () => {
                const id = toast.loading('Downloading the update…')

                found
                    .install(fraction =>
                        toast.loading(
                            `Downloading the update — ${Math.round(fraction * 100)}%`,
                            { id }
                        )
                    )
                    .catch((cause: unknown) =>
                        toast.error(getErrorMessage(cause), { id })
                    )
            },
        },
        closeButton: true,
        duration: Infinity,
        id: UPDATE_TOAST,
    })
}

export function useUpdateCheck() {
    useEffect(() => {
        checkForUpdate()
            .then(found => {
                if (found) {
                    offerUpdate(found)
                }
            })
            .catch(() => undefined)
    }, [])
}
