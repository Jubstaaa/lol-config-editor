export default function FieldHint({ hint }: { hint?: string | undefined }) {
    if (!hint) {
        return null
    }

    return <span className="mt-1 block text-[11px] text-gold-500">{hint}</span>
}
