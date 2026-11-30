import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LiveButton } from './LiveButton'
import { MessagesContext } from './MessagesContext.tsx'
import { type PropsWithChildren } from 'react'

const FakeMessagesContextProvider: React.FC<
    PropsWithChildren & { onFetchMessages: (options?: { silent?: boolean }) => Promise<void> }
> = ({
    children,
    onFetchMessages,
}) => {
    return (
        <MessagesContext.Provider
            value={{
                loading: false,
                refreshing: false,
                messages: null,
                fetchMessages: onFetchMessages,
            }}
        >
            {children}
        </MessagesContext.Provider>
    )
}

describe('LiveButton', () => {
    it('fetches additional messages silently on an interval', () => {
        vi.useFakeTimers()

        const calls: unknown[] = []

        render(
            <FakeMessagesContextProvider
                onFetchMessages={async (options) => {
                    calls.push(options)
                }}
            >
                <LiveButton />
            </FakeMessagesContextProvider>
        )

        const button = screen.getByRole('button')

        fireEvent.click(button)
        vi.advanceTimersByTime(2500)
        expect(calls).toEqual([{ silent: true }])
        vi.advanceTimersByTime(2500)
        expect(calls).toHaveLength(2)

        fireEvent.click(button)
        vi.advanceTimersByTime(2500)
        expect(calls).toHaveLength(2)

        vi.useRealTimers()
    })
})
