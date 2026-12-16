import '@inertiajs/core';
import { AxiosInstance } from 'axios';
import { route as ziggyRoute } from 'ziggy-js';
import { SharedPageProps as AppSharedPageProps } from './';

declare global {
    interface Window {
        axios: AxiosInstance;
        fbq?: (
            action: string, 
            eventName: string, 
            params?: Record<string, any>, 
            options?: { eventID?: string } // Added support for the 4th parameter
        ) => void;
    }

    /* eslint-disable no-var */
    var route: typeof ziggyRoute;
}

declare module '@inertiajs/core' {
    interface PageProps extends AppSharedPageProps {}
    interface InertiaConfig {
        sharedPageProps: AppSharedPageProps;
    }
}


declare global {
  interface Window {
    fbq?: (
      action: string, 
      eventName: string, 
      params?: Record<string, any>, 
      options?: { eventID?: string } // Added support for the 4th parameter
    ) => void;
  }
}
export {};