import { Alert, Link, Skeleton } from '@navikt/ds-react'
import { Table, TableBody, TableDataCell, TableHeader, TableHeaderCell, TableRow } from '@navikt/ds-react/Table'
import type { DashboardResponse } from '@/app/dashboard/types.ts'
import { HåndterDobbeltutbetalingButton } from '@/app/dashboard/HåndterDobbeltutbetalingButton.tsx'
import { tilFagsystem } from '@/lib/sak-url.ts'

type Props = {
    dobbeltutbetalinger: DashboardResponse['dobbeltutbetalinger']
    onHåndtert: (nøkkel: string) => void
}

export const DobbeltutbetalingTable: React.FC<Props> = ({ dobbeltutbetalinger, onHåndtert }) => {
    if (dobbeltutbetalinger.length === 0) {
        return (
            <Alert className="animate-fade-in" variant="success">
                Fant ingen potensielle dobbeltutbetalinger.
            </Alert>
        )
    }

    return (
        <Table size="small">
            <TableHeader>
                <TableRow>
                    <TableHeaderCell>SakId</TableHeaderCell>
                    <TableHeaderCell>Fagsystem</TableHeaderCell>
                    <TableHeaderCell>BehandlingId</TableHeaderCell>
                    <TableHeaderCell>Klassekode</TableHeaderCell>
                    <TableHeaderCell>Fom</TableHeaderCell>
                    <TableHeaderCell>Tom</TableHeaderCell>
                    <TableHeaderCell>Beløp</TableHeaderCell>
                    <TableHeaderCell>Antall kilder</TableHeaderCell>
                    <TableHeaderCell />
                </TableRow>
            </TableHeader>
            <TableBody className="animate-fade-in">
                {dobbeltutbetalinger.map((kandidat) => {
                    const nøkkel = `${kandidat.sakId}-${kandidat.fagsystem}-${kandidat.behandlingId}-${kandidat.klassekode}-${kandidat.fom}-${kandidat.tom}`
                    return (
                        <TableRow key={nøkkel}>
                            <TableDataCell>
                                {kandidat.sakId && kandidat.fagsystem ? (
                                    <Link
                                        href={`/sak?sakId=${encodeURIComponent(kandidat.sakId)}&fagsystem=${tilFagsystem(kandidat.fagsystem)}`}
                                    >
                                        {kandidat.sakId}
                                    </Link>
                                ) : (
                                    kandidat.sakId
                                )}
                            </TableDataCell>
                            <TableDataCell>{kandidat.fagsystem}</TableDataCell>
                            <TableDataCell>{kandidat.behandlingId}</TableDataCell>
                            <TableDataCell>{kandidat.klassekode}</TableDataCell>
                            <TableDataCell>{kandidat.fom}</TableDataCell>
                            <TableDataCell>{kandidat.tom}</TableDataCell>
                            <TableDataCell>{kandidat.beløp.toLocaleString('nb-NO')}</TableDataCell>
                            <TableDataCell>{Object.entries(kandidat.kilder).length}</TableDataCell>
                            <TableDataCell>
                                <HåndterDobbeltutbetalingButton
                                    kandidat={kandidat}
                                    onHåndtert={() => onHåndtert(nøkkel)}
                                />
                            </TableDataCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    )
}

export const DobbeltUtbetalingTableSkeleton = () => {
    return (
        <Table size="small">
            <TableHeader>
                <TableRow>
                    <TableHeaderCell>SakId</TableHeaderCell>
                    <TableHeaderCell>Fagsystem</TableHeaderCell>
                    <TableHeaderCell>BehandlingId</TableHeaderCell>
                    <TableHeaderCell>Klassekode</TableHeaderCell>
                    <TableHeaderCell>Fom</TableHeaderCell>
                    <TableHeaderCell>Tom</TableHeaderCell>
                    <TableHeaderCell>Beløp</TableHeaderCell>
                    <TableHeaderCell>Antall kilder</TableHeaderCell>
                    <TableHeaderCell />
                </TableRow>
            </TableHeader>
            <TableBody>
                {new Array(2).fill(0).map((_, i) => (
                    <TableRow key={i}>
                        <TableDataCell>
                            <Skeleton />
                        </TableDataCell>
                        <TableDataCell>
                            <Skeleton />
                        </TableDataCell>
                        <TableDataCell>
                            <Skeleton />
                        </TableDataCell>
                        <TableDataCell>
                            <Skeleton />
                        </TableDataCell>
                        <TableDataCell>
                            <Skeleton />
                        </TableDataCell>
                        <TableDataCell>
                            <Skeleton />
                        </TableDataCell>
                        <TableDataCell>
                            <Skeleton />
                        </TableDataCell>
                        <TableDataCell>
                            <Skeleton />
                        </TableDataCell>
                        <TableDataCell />
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}
