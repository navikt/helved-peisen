import { Message } from '../kafka/types'

type PendingMismatch = {
    uid: string
    sakId?: string
    fagsystem?: string
}

type Avstemming = {
    fagsystem: string
    status: 'NOT_REQUIRED' | 'COMPLETED' | 'MISSING'
    sisteAvstemtDato?: string | null
    datoAvstemtFom?: string | null
    datoAvstemtTom?: string | null
}

export type DobbeltUtbetaling = {
    behandlingId: string
    klassekode: string
    fom: string
    tom: string
    sakId: string
    fagsystem: string
    beløp: number
    kilder: {
        [key: string]: {
            key: string
            partition: number
            offset: number
            timestampMs: number
        }
    }
}

export type KorrigertFeiletUtbetaling = {
    topic: string
    key: string
    reason: string
}

export type DashboardResponse = {
    feiletUtbetalinger: (Message & { value: string })[]
    korrigerteFeiletUtbetalinger: KorrigertFeiletUtbetaling[]
    pendingMismatch: PendingMismatch[]
    avstemming: Avstemming[]
    oppdragUtenKvittering: Message[]
    dobbeltutbetalinger: DobbeltUtbetaling[]
}
