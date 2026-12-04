/// <reference types="vite/client" />

interface Window {
    mateConfig?: {
        apiRootUrl?: string;
        asgardeoClientId?: string;
        asgardeoBaseUrl?: string;
        signInRedirectUrl?: string;
        signOutRedirectUrl?: string;
    };
}
