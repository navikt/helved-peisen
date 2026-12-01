import { CSSProperties, FC } from 'react'

const NUMBER_OF_LIGHTS = 24
const GLOW_DURATION_SECONDS = 2.4

const COLORS = ['--ax-danger-500', '--ax-accent-500', '--ax-success-500', '--ax-warning-500', '--ax-meta-purple-500']

export const ChristmasLights: FC = () => {
    return (
        <div
            aria-hidden
            className="pointer-events-none absolute top-full mt-px h-7 w-full flex justify-around overflow-hidden"
        >
            {new Array(NUMBER_OF_LIGHTS).fill(0).map((_, i) => {
                const color = `var(${COLORS[i % COLORS.length]})`
                return (
                    <div key={i} className="relative flex flex-col items-center">
                        <div className="relative h-1 w-1 bg-[gray]" />
                        <div
                            className="h-2 w-2 rounded-2xl motion-safe:animate-glow"
                            style={
                                {
                                    '--glow-color': color,
                                    backgroundColor: `color-mix(in srgb, ${color} 15%, white)`,
                                    boxShadow: `0 0 4px 1px ${color}, 0 0 10px 3px ${color}`,
                                    animationDelay: `-${((i * 0.7) % GLOW_DURATION_SECONDS).toFixed(1)}s`,
                                } as CSSProperties
                            }
                        />
                    </div>
                )
            })}
        </div>
    )
}
