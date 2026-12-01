import { CSSProperties, FC } from 'react'

const NUMBER_OF_FLAKES = 50

const pseudoRandom = (seed: number) => {
    const x = Math.sin(seed * 9301 + 49297) * 233280
    return x - Math.floor(x)
}

export const ChristmasSnow: FC = () => {
    return (
        <div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-40 overflow-hidden opacity-50 motion-reduce:hidden"
        >
            {new Array(NUMBER_OF_FLAKES).fill(0).map((_, i) => {
                const size = 10 + pseudoRandom(i) * 10
                const duration = 10 + pseudoRandom(i + 100) * 15
                return (
                    <div
                        key={i}
                        className="absolute -top-5 animate-snowfall"
                        style={
                            {
                                '--snow-drift': `${(pseudoRandom(i + 200) - 0.5) * 120}px`,
                                '--snow-spin': `${(pseudoRandom(i + 600) - 0.5) * 360}deg`,
                                left: `${pseudoRandom(i + 300) * 100}%`,
                                width: size,
                                height: size,
                                opacity: 0.4 + pseudoRandom(i + 400) * 0.5,
                                backgroundColor: 'var(--ax-border-accent)',
                                mask: 'url(/snowflake.svg) center / contain no-repeat',
                                animationDuration: `${duration.toFixed(1)}s`,
                                animationDelay: `-${(pseudoRandom(i + 500) * duration).toFixed(1)}s`,
                            } as CSSProperties
                        }
                    />
                )
            })}
        </div>
    )
}
