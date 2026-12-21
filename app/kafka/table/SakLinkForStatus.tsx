'use client'

import { useEffect, useState } from 'react'
import { ActionMenuItem } from '@navikt/ds-react/ActionMenu'
import type { Message } from '@/app/kafka/types.ts'
import { type ApiResponse, type PaginatedResponse, isFailureResponse } from '@/lib/api/types'
import { SakLink } from './SakLink'

export const fagsystemByTopic = new Map([
    ['aap.utbetaling.v1', 'AAP'],
    ['helved.utbetalinger-aap.v1', 'AAP'],
    ['teamdagpenger.utbetaling.v1', 'DAGPENGER'],
    ['helved.utbetalinger-dp.v1', 'DAGPENGER'],
    ['tpts.utbetaling-v1', 'TILTAKSPENGER'],
    ['helved.utbetalinger-tp.v1', 'TILTAKSPENGER'],
    ['tilleggsstonader.utbetaling.v1', 'TILLEGGSSTØNADER'],
    ['helved.utbetalinger-ts.v1', 'TILLEGGSSTØNADER'],
    ['historisk.utbetaling.v1', 'HISTORISK'],
    ['helved.utbetalinger-historisk.v1', 'HISTORISK'],
    ['team-mulighetsrommet.tilskudd.utbetaling-v1', 'VALP'],
    ['helved.utbetalinger-valp.v1', 'VALP'],
])

async function findUtbetaling(key: string, signal: AbortSignal): Promise<Message | null> {
    const params = new URLSearchParams({
        topics: [...fagsystemByTopic.keys()].join(','),
        key,
        orderBy: 'timestamp',
        direction: 'DESC',
        pageSize: '100',
    })

    const response = await fetch(`/api/messages?${params}`, { signal })
    if (!response.ok) throw new Error(`Klarte ikke hente utbetaling (${response.status})`)

    const result: ApiResponse<PaginatedResponse<Message>> = await response.json()
    if (isFailureResponse(result)) throw new Error(result.error)

    for (const utbetaling of result.data.items) {
        if (utbetaling.key === key && utbetaling.sakId && utbetaling.fagsystem) {
            return utbetaling
        }
    }

    return null
}

type SakLookup = { status: 'loading' } | { status: 'done'; payment: Message | null } | { status: 'error' }

export const useStatusSakLookup = (messageKey: string | null) => {
    const [open, setOpen] = useState(false)
    const [lookup, setLookup] = useState<SakLookup>({ status: 'loading' })

    useEffect(() => {
        if (!open || !messageKey) return

        const controller = new AbortController()
        void findUtbetaling(messageKey, controller.signal).then(
            (payment) => {
                if (!controller.signal.aborted) setLookup({ status: 'done', payment })
            },
            () => {
                if (!controller.signal.aborted) setLookup({ status: 'error' })
            }
        )
        return () => controller.abort()
    }, [open, messageKey])

    return {
        lookup,
        onOpenChange(nextOpen: boolean) {
            if (nextOpen && !open) setLookup({ status: 'loading' })
            setOpen(nextOpen)
        },
    }
}

export const SakLinkForStatus = ({ lookup }: { lookup: SakLookup }) => {
    switch (lookup.status) {
        case 'loading':
            return <ActionMenuItem disabled>Henter sak …</ActionMenuItem>
        case 'error':
            return <ActionMenuItem disabled>Klarte ikke hente sak</ActionMenuItem>
        case 'done':
            return lookup.payment ? (
                <SakLink message={lookup.payment} />
            ) : (
                <ActionMenuItem disabled>Fant ingen utbetaling for statusen</ActionMenuItem>
            )
    }
}
