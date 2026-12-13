import { toast } from 'sonner'

const WORK = 'lol-config-work'

let loading = false

export const notifyProgress = (message: string) => {
    loading = true
    toast.loading(message, { duration: Infinity, id: WORK })
}

export const notifyDone = (message: string) => {
    loading = false
    toast.success(message, { duration: 2200, id: WORK })
}

export const notifyFailed = (message: string) => {
    loading = false
    toast.error(message, { duration: 6000, id: WORK })
}

export const notifyIdle = () => {
    if (loading) {
        toast.dismiss(WORK)
    }

    loading = false
}
