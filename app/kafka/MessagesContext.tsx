'use client'

import { createContext, type PropsWithChildren, useCallback, useEffect, useRef, useState } from 'react'
import { type ApiResponse, PaginatedResponse } from '@/lib/api/types'
import type { Message } from '@/app/kafka/types'
import { useFiltere } from './Filtere'

function sanitizeFilters(obj: Record<string, string | number | boolean | null>): Record<string, string> {
    return Object.fromEntries(
        Object.entries(obj)
            .filter(([, value]) => value != null && value !== '')
            .map(([key, value]) => [key, String(value)])
            .map(([key, value]) => [key, value === 'now' ? new Date().toISOString() : value])
    ) as Record<string, string>
}

type FetchMessagesOptions = {
    signal?: AbortSignal
    silent?: boolean
}

type MessagesContextValue = {
    loading: boolean
    refreshing: boolean
    messages: ApiResponse<PaginatedResponse<Message>> | null
    fetchMessages: (options?: FetchMessagesOptions) => Promise<void>
}

export const MessagesContext = createContext<MessagesContextValue>({
    loading: false,
    refreshing: false,
    messages: null,
    fetchMessages: async () => {},
})

export const MessagesProvider: React.FC<PropsWithChildren> = ({ children }) => {
    const [messages, setMessages] = useState<ApiResponse<PaginatedResponse<Message>> | null>(null)
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const filtere = useFiltere()
    const latestRequestId = useRef(0)
    const inFlight = useRef(0)

    const fetchMessages = useCallback(
        async ({ signal, silent = false }: FetchMessagesOptions = {}) => {
            if (silent && inFlight.current > 0) return

            const requestId = ++latestRequestId.current
            const isCurrent = () => requestId === latestRequestId.current && !signal?.aborted

            if (silent) {
                setRefreshing(true)
            } else {
                setLoading(true)
            }

            const query = new URLSearchParams(sanitizeFilters({ ...filtere, setFiltere: null })).toString()

            inFlight.current++
            try {
                const response = await fetch(`/api/messages?${query}`, { signal })
                const data = (await response.json()) as ApiResponse<PaginatedResponse<Message>>

                if (isCurrent()) {
                    setMessages(data)
                }
            } catch (err) {
                if (err instanceof DOMException && err.name === 'AbortError') {
                    return
                }
                if (silent) return
                throw err
            } finally {
                inFlight.current--
                if (silent) {
                    setRefreshing(false)
                }
                if (isCurrent()) {
                    setLoading(false)
                }
            }
        },
        [filtere]
    )

    useEffect(() => {
        if (!filtere.fom || !filtere.tom) return

        const controller = new AbortController()
        void fetchMessages({ signal: controller.signal })

        return () => {
            controller.abort()
        }
    }, [filtere.fom, filtere.tom, fetchMessages])

    return (
        <MessagesContext.Provider value={{ loading, refreshing, messages, fetchMessages }}>
            {children}
        </MessagesContext.Provider>
    )
}
