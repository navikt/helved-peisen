'use client'

import React, { useState } from 'react'
import { Message } from '@/app/kafka/types.ts'
import { TableDataCell, TableExpandableRow } from '@navikt/ds-react/Table'
import { ActionMenu, Alert, Button } from '@navikt/ds-react'
import { formatDate } from 'date-fns'

import { TopicNameTag } from '@/components/TopicNameTag.tsx'
import { MessageStatus } from '@/components/MessageStatus.tsx'
import { ActionMenuContent, ActionMenuItem, ActionMenuTrigger } from '@navikt/ds-react/ActionMenu'
import { MenuElipsisVerticalIcon } from '@navikt/aksel-icons'
import { GrafanaTraceLink } from '@/components/GrafanaTraceLink.tsx'
import { SakLink } from '@/app/kafka/table/SakLink.tsx'
import { SakLinkForStatus, useStatusSakLookup } from '@/app/kafka/table/SakLinkForStatus.tsx'
import { AddKvitteringButton } from './actionMenu/AddKvitteringButton'
import { FlyttTilUtbetalingerButton } from '@/app/kafka/table/actionMenu/FlyttTilUtbetalingerButton.tsx'
import { TombstoneUtbetalingButton } from '@/app/kafka/table/actionMenu/TombstoneUtbetalingButton.tsx'
import { EndreUtbetalingButton } from '@/app/kafka/table/actionMenu/EndreUtbetalingButton.tsx'
import { ResendMessageButton } from './actionMenu/ResendMessageButton'
import { SendOKStatusButton } from './actionMenu/SendOKStatusButton.tsx'
import { FilterLink } from '@/components/FilterLink'
import { RemigrateButton } from './actionMenu/RemigrateButton.tsx'
import { MessageView } from '@/components/MessageView.tsx'
import { useUser } from '@/app/UserProvider'

const formatFagsystem = (fagsystem?: string | null) => {
    if (!fagsystem) {
        return null
    }

    switch (fagsystem) {
        case 'DP':
        case 'DAGPENGER':
            return 'DAGPENGER'
        case 'TILTPENG':
        case 'TILTAKSPENGER':
            return 'TILTAKSPENGER'
        case 'TILLEGGSSTØNADER':
        case 'TILLST':
            return 'TILLEGGSSTØNADER'
        case 'HISTORISK':
        case 'HELSREF':
            return 'HISTORISK'
        case 'TILSOPP':
        case 'VALP':
            return 'VALP'
        case 'AAP':
            return 'AAP'
        default: {
            if (fagsystem?.startsWith('TILLST')) {
                return 'TILLEGGSSTØNADER'
            } else {
                return (
                    <Alert className="whitespace-nowrap" size="small" variant="error">
                        Klarte ikke formatere fagsystem: {fagsystem}
                    </Alert>
                )
            }
        }
    }
}

type Props = {
    message: Message
}

const RowContents: React.FC<Props> = ({ message }) => {
    const user = useUser()
    const isAdmin = user?.isAdmin ?? false
    const fagsystemHeader = message.headers?.find((header) => header.key === 'fagsystem')?.value
    const statusKey = message.topic_name === 'helved.status.v1' ? message.key : null
    const { lookup, onOpenChange } = useStatusSakLookup(statusKey)

    return (
        <>
            <TableDataCell style={{ width: 0 }}>
                <TopicNameTag message={message} />
            </TableDataCell>
            <TableDataCell style={{ width: 0 }}>
                <MessageStatus message={message} />
            </TableDataCell>
            <TableDataCell>{formatFagsystem(message.fagsystem ?? fagsystemHeader)}</TableDataCell>
            <TableDataCell style={{ width: 0 }}>
                <FilterLink
                    filter="key"
                    value={message.key}
                    className="max-w-150 text-ellipsis block whitespace-nowrap overflow-hidden cursor-pointer"
                >
                    {message.key}
                </FilterLink>
            </TableDataCell>
            <TableDataCell>
                <span className="whitespace-nowrap">
                    {formatDate(message.system_time_ms, 'yyyy-MM-dd - HH:mm:ss.SSS')}
                </span>
            </TableDataCell>
            <TableDataCell>{message.partition}</TableDataCell>
            <TableDataCell>{message.offset}</TableDataCell>
            <TableDataCell>
                <ActionMenu onOpenChange={statusKey ? onOpenChange : undefined}>
                    <ActionMenuTrigger>
                        <Button
                            variant="tertiary-neutral"
                            size="small"
                            icon={<MenuElipsisVerticalIcon title="Kontekstmeny" />}
                        />
                    </ActionMenuTrigger>
                    <ActionMenuContent>
                        {statusKey ? <SakLinkForStatus lookup={lookup} /> : <SakLink message={message} />}
                        {message.topic_name === 'helved.oppdrag.v1' && (
                            <>
                                <AddKvitteringButton message={message} disabled={!isAdmin} />
                                <ResendMessageButton
                                    message={message}
                                    label="Bygg og send oppdrag på nytt"
                                    disabled={!isAdmin}
                                />
                            </>
                        )}
                        {message.topic_name === 'helved.pending-utbetalinger.v1' && (
                            <FlyttTilUtbetalingerButton message={message} disabled={!isAdmin} />
                        )}
                        {message.topic_name === 'helved.utbetalinger.v1' && (
                            <>
                                <TombstoneUtbetalingButton messageKey={message.key} disabled={!isAdmin} />
                                <EndreUtbetalingButton message={message} disabled={!isAdmin} />
                                <RemigrateButton message={message} disabled={!isAdmin} />
                            </>
                        )}
                        {[
                            'teamdagpenger.utbetaling.v1',
                            'tilleggsstonader.utbetaling.v1',
                            'aap.utbetaling.v1',
                        ].includes(message.topic_name) && (
                            <ResendMessageButton
                                message={message}
                                label="Send inn utbetaling på nytt"
                                disabled={!isAdmin}
                            />
                        )}
                        {message.topic_name === 'helved.status.v1' && message.status === 'FEILET' && (
                            <SendOKStatusButton message={message} disabled={!isAdmin} />
                        )}
                        <ActionMenuItem>
                            <GrafanaTraceLink traceId={message.trace_id} />
                        </ActionMenuItem>
                    </ActionMenuContent>
                </ActionMenu>
            </TableDataCell>
        </>
    )
}

export const MessageTableRow: React.FC<Props> = ({ message }) => {
    const [open, setOpen] = useState(false)
    const [didOpen, setDidOpen] = useState(false)

    const toggleOpen = (open: boolean) => {
        if (!didOpen) {
            setDidOpen(true)
        }
        setOpen(open)
    }

    return (
        <TableExpandableRow
            open={open}
            onOpenChange={toggleOpen}
            content={didOpen && <MessageView message={message} />}
        >
            <RowContents message={message} />
        </TableExpandableRow>
    )
}
