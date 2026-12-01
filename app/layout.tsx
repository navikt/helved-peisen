import React from 'react'
import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { Toaster } from 'react-hot-toast'

import { ThemeProvider } from '@/app/ThemeProvider'
import { LoggerProvider } from '@/app/LoggerProvider'
import { UserProvider } from '@/app/UserProvider'
import { ChristmasThemeProvider } from '@/app/ChristmasThemeProvider.tsx'
import { getUser } from '@/app/actions.ts'
import { Header } from '@/app/Header.tsx'
import { CHRISTMAS_THEME_COOKIE, isChristmasThemeEnabled } from '@/lib/christmasTheme.ts'

import './globals.css'

export const metadata: Metadata = {
    title: 'Peisen',
    description: 'Oversikt over meldinger i systemene til Team Hel Ved',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const user = await getUser()
    const christmasThemeEnabled = isChristmasThemeEnabled((await cookies()).get(CHRISTMAS_THEME_COOKIE)?.value)
    return (
        <html lang="en">
            <body>
                <UserProvider user={user}>
                    <LoggerProvider>
                        <ThemeProvider>
                            <ChristmasThemeProvider initialEnabled={christmasThemeEnabled}>
                                <Header />
                            </ChristmasThemeProvider>
                            <Toaster position="bottom-center" />
                            <main className="relative flex flex-col p-4">{children}</main>
                        </ThemeProvider>
                    </LoggerProvider>
                </UserProvider>
            </body>
        </html>
    )
}
