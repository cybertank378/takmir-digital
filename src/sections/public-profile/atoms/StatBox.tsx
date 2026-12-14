interface StatBoxProps {
    readonly label: string;
    readonly value: string;
}

export function StatBox({ label, value }: StatBoxProps) {
    return (
        <div className="px-4 py-3.5">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-0.5 text-sm font-bold text-slate-900">{value}</p>
        </div>
    );
}