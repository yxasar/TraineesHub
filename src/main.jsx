import React from 'react';
import { createRoot } from 'react-dom/client';
import { useUuiServices, UuiContext } from '@epam/uui-core';
import { Modals, Snackbar } from '@epam/uui-components';
// Structural layout rules (input widths, FlexSpacer growth, ProgressBar fill height)
// ship separately from the themed skin, so both stylesheets are required.
import '@epam/uui-components/styles.css';
import '@epam/uui/styles.css';
import '@epam/assets/css/theme/theme_loveship.css';
import '@epam/assets/css/theme/theme_loveship_dark.css';
import './app.css';
import Gate from './Gate.jsx';

// This app switches screens with in-memory state, not URLs. UUI's ModalBlocker still
// calls uuiRouter.listen() to close modals on navigation, and crashes without a router,
// so provide an inert one. Defined at module level to keep a stable identity.
const noopRouter = {
    getCurrentLink: () => ({ pathname: '/' }),
    redirect: () => {},
    transfer: () => {},
    isActive: () => false,
    createHref: () => '/',
    listen: () => () => {},
    block: () => () => {},
};

function Root() {
    const { services } = useUuiServices({ router: noopRouter });
    return (
        <UuiContext.Provider value={services}>
            <Gate />
            <Modals />
            <Snackbar />
        </UuiContext.Provider>
    );
}
createRoot(document.getElementById('root')).render(<Root />);
