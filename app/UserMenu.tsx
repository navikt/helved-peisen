'use client'

import { InternalHeaderUserButton } from '@navikt/ds-react/InternalHeader'
import { ActionMenu, BodyShort, Detail, Theme, VStack } from '@navikt/ds-react'
import { LeaveIcon } from '@navikt/aksel-icons'
import { useUser } from '@/app/UserProvider'
import { useChristmasTheme } from '@/app/ChristmasThemeProvider.tsx'
import { useTheme } from '@/hooks/useTheme.tsx'

export const UserMenu: React.FC = () => {
    const user = useUser()
    const theme = useTheme()
    const christmasTheme = useChristmasTheme()

    if (!user) {
        return <></>
    }

    return (
        <ActionMenu>
            <ActionMenu.Trigger>
                <InternalHeaderUserButton name={user.name} />
            </ActionMenu.Trigger>
            <Theme theme={theme ?? 'light'}>
                <ActionMenu.Content>
                    <ActionMenu.Label>
                        <VStack>
                            <BodyShort size="small">{user.name}</BodyShort>
                            <Detail>{user.ident}</Detail>
                        </VStack>
                    </ActionMenu.Label>
                    <ActionMenu.Divider />
                    <ActionMenu.Group label="Visning">
                        <ActionMenu.CheckboxItem
                            checked={christmasTheme.enabled}
                            onCheckedChange={christmasTheme.setEnabled}
                        >
                            Juletema
                        </ActionMenu.CheckboxItem>
                    </ActionMenu.Group>
                    <ActionMenu.Divider />
                    <ActionMenu.Group aria-label="Konto">
                        <ActionMenu.Item
                            as="a"
                            href="/oauth2/logout"
                            icon={<LeaveIcon fontSize="1.5rem" />}
                            iconPosition="right"
                        >
                            Logg ut
                        </ActionMenu.Item>
                    </ActionMenu.Group>
                </ActionMenu.Content>
            </Theme>
        </ActionMenu>
    )
}
