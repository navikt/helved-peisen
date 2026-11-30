import { useContext } from 'react'
import { Button, Loader } from '@navikt/ds-react'
import { ArrowsCirclepathIcon } from '@navikt/aksel-icons'
import { MessagesContext } from './MessagesContext.tsx'

export const RefreshButton = () => {
    const { loading, refreshing, fetchMessages } = useContext(MessagesContext)
    const busy = loading || refreshing
    return (
        <Button
            size="small"
            variant={busy ? 'secondary' : 'secondary-neutral'}
            onClick={() => fetchMessages()}
            aria-label={busy ? 'Henter meldinger' : 'Oppdater meldinger'}
            aria-busy={busy}
        >
            {busy ? <Loader size="xsmall" /> : <ArrowsCirclepathIcon aria-hidden />}
        </Button>
    )
}
