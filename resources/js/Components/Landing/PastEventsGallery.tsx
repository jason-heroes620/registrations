import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface PastEventImage {
    image_url: string;
    name?: string;
    location_name?: string | null;
}

interface PastEventsGalleryProps {
    items: PastEventImage[];
    className?: string;
}

const FALLBACK_IMAGE = '/images/event-default-header.svg';

/** Pixels advanced per ~60fps frame. */
const SCROLL_SPEED = 0.6;
/** Delay before auto-scroll resumes after a touch interaction. */
const RESUME_DELAY_MS = 900;

const LocationIcon = () => (
    <svg
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.75}
        stroke="currentColor"
        aria-hidden="true"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
        />
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
        />
    </svg>
);

/**
 * Full-bleed, seamless auto-scrolling gallery of past event photos.
 *
 * The marquee advances the container's `scrollLeft` every frame and wraps at
 * half the content width. Because the item sequence is rendered twice, the wrap
 * is visually identical to the start — no jump or flicker. Using real scroll
 * offset (instead of a CSS transform) also gives us free native touch swipe.
 */
export default function PastEventsGallery({
    items,
    className = '',
}: PastEventsGalleryProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const pausedRef = useRef(false);
    const timerRef = useRef<number | null>(null);
    const [repeat, setRepeat] = useState(1);
    const [reduceMotion, setReduceMotion] = useState(false);

    useEffect(() => {
        setReduceMotion(
            window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        );
    }, []);

    // Keep one looping sequence at least a viewport wide so wide screens never
    // reveal empty space as the marquee wraps.
    useLayoutEffect(() => {
        const el = scrollRef.current;
        if (!el || items.length === 0) {
            return;
        }

        const measure = () => {
            const first = el.firstElementChild as HTMLElement | null;
            const itemWidth = first?.offsetWidth ?? 0;
            if (!itemWidth || !el.clientWidth) {
                return;
            }

            const needed = Math.ceil(el.clientWidth / itemWidth) + 1;
            const next = Math.max(1, Math.ceil(needed / items.length));
            setRepeat((current) => (current === next ? current : next));
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [items.length]);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el || reduceMotion || items.length === 0) {
            return;
        }

        let frameId = 0;
        let last = performance.now();

        const frame = (now: number) => {
            const delta = now - last;
            last = now;

            if (!pausedRef.current) {
                const half = el.scrollWidth / 2;
                if (half > el.clientWidth) {
                    let next = el.scrollLeft + SCROLL_SPEED * (delta / 16.67);
                    if (next >= half) {
                        next -= half;
                    }
                    el.scrollLeft = next;
                }
            }

            frameId = requestAnimationFrame(frame);
        };

        frameId = requestAnimationFrame(frame);
        return () => cancelAnimationFrame(frameId);
    }, [reduceMotion, repeat, items.length]);

    useEffect(
        () => () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        },
        [],
    );

    const pause = () => {
        pausedRef.current = true;
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    };

    const resume = () => {
        pausedRef.current = false;
    };

    const resumeSoon = () => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
            pausedRef.current = false;
            timerRef.current = null;
        }, RESUME_DELAY_MS);
    };

    if (items.length === 0) {
        return null;
    }

    const sequence = Array.from({ length: repeat }, () => items).flat();

    return (
        <div className={`relative ${className}`.trim()}>
            <div
                ref={scrollRef}
                role="region"
                aria-label="Past events gallery"
                tabIndex={0}
                onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') {
                        pause();
                    }
                }}
                onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse') {
                        resume();
                    }
                }}
                onPointerDown={pause}
                onPointerUp={resumeSoon}
                onPointerCancel={resumeSoon}
                onFocus={pause}
                onBlur={resume}
                className="flex overflow-x-auto overscroll-x-contain focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {[...sequence, ...sequence].map((item, index) => {
                    const duplicate = index >= sequence.length;
                    const hasCaption = Boolean(
                        item.name || item.location_name,
                    );

                    return (
                        <div
                            key={index}
                            className="w-[100vw] shrink-0 pr-5 sm:w-72 sm:pr-6 lg:w-80"
                            aria-hidden={duplicate || undefined}
                        >
                            <article className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-gray-100 shadow-md ring-1 ring-black/5 motion-safe:transition-shadow motion-safe:duration-300 hover:shadow-2xl">
                                <img
                                    src={item.image_url || FALLBACK_IMAGE}
                                    alt={
                                        duplicate
                                            ? ''
                                            : item.name || 'Past BonBon event'
                                    }
                                    loading="lazy"
                                    decoding="async"
                                    draggable={false}
                                    className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-110"
                                />

                                {hasCaption && (
                                    <>
                                        <div
                                            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                                            aria-hidden="true"
                                        />
                                        <div className="absolute inset-x-0 bottom-0 p-5">
                                            {item.name && (
                                                <h3 className="text-base font-bold leading-snug text-white sm:text-lg">
                                                    {item.name}
                                                </h3>
                                            )}
                                            {item.location_name && (
                                                <p className="mt-1 flex items-center gap-1.5 text-sm text-white/90">
                                                    <LocationIcon />
                                                    <span className="min-w-0 truncate">
                                                        {item.location_name}
                                                    </span>
                                                </p>
                                            )}
                                        </div>
                                    </>
                                )}
                            </article>
                        </div>
                    );
                })}
            </div>

            {/* Soft edge fades blend the marquee into the white section. */}
            <div
                className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent sm:w-20"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent sm:w-20"
                aria-hidden="true"
            />
        </div>
    );
}
