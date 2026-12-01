'use client'

import { createContext, type PropsWithChildren, useCallback, useContext, useState } from 'react'
import { CHRISTMAS_THEME_COOKIE } from '@/lib/christmasTheme.ts'

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365

type ChristmasThemeContextValue = {
    enabled: boolean
    setEnabled: (enabled: boolean) => void
}

const ChristmasThemeContext = createContext<ChristmasThemeContextValue>({
    enabled: true,
    setEnabled: () => {},
})

export const useChristmasTheme = () => useContext(ChristmasThemeContext)

type Props = PropsWithChildren<{
    initialEnabled: boolean
}>

export const ChristmasThemeProvider: React.FC<Props> = ({ initialEnabled, children }) => {
    const [enabled, setEnabledState] = useState(initialEnabled)

    const setEnabled = useCallback((enabled: boolean) => {
        setEnabledState(enabled)
        document.cookie = `${CHRISTMAS_THEME_COOKIE}=${enabled ? 'on' : 'off'}; path=/; max-age=${ONE_YEAR_IN_SECONDS}; samesite=lax`
    }, [])

    return <ChristmasThemeContext.Provider value={{ enabled, setEnabled }}>{children}</ChristmasThemeContext.Provider>
}
