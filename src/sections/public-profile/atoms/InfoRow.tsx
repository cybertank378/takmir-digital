interface InfoRowProps {
    readonly label: string;
    readonly value: string | null | undefined;
}

export function InfoRow({ label, value }: InfoRowProps) {
    const displayValue = value?.trim() ? value : "-";

    return (
        <div className="rounded-xl bg-slate-50 px-4 py-3">
            <dt className="text-xs font-medium text-slate-500">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                {displayValue}
            </dd>
        </div>
    );
}