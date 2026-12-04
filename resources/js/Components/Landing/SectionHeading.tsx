interface SectionHeadingProps {
    eyebrow?: string;
    title: string;
    subtitle?: string;
    align?: 'left' | 'center';
}

export default function SectionHeading({
    eyebrow,
    title,
    subtitle,
    align = 'center',
}: SectionHeadingProps) {
    return (
        <div
            className={
                align === 'center'
                    ? 'mx-auto max-w-2xl text-center'
                    : 'max-w-2xl'
            }
        >
            {eyebrow && (
                <p className="text-sm font-semibold uppercase tracking-widest text-brand">
                    {eyebrow}
                </p>
            )}
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                {title}
            </h2>
            {subtitle && (
                <p className="mt-4 text-base leading-relaxed text-gray-600">
                    {subtitle}
                </p>
            )}
        </div>
    );
}
