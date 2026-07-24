import { ApplicationProvider } from "./application-provider";
import { CommandPaletteProvider } from "./command-palette-provider";
import { GlobalErrorBoundary } from "./error-boundary";
import { ModalProvider } from "./modal-provider";
import { ReactQueryProvider } from "./react-query-provider";
import { ThemeProvider } from "./theme-provider";
import { AuthenticationProvider, NotificationProvider } from "@/src/contexts";

export function RootProviders({ children }: { children: React.ReactNode }) {
  return (
    <GlobalErrorBoundary>
      <ThemeProvider>
        <ReactQueryProvider>
          <ApplicationProvider>
            <AuthenticationProvider>
              <NotificationProvider>
                <ModalProvider>
                  <CommandPaletteProvider>{children}</CommandPaletteProvider>
                </ModalProvider>
              </NotificationProvider>
            </AuthenticationProvider>
          </ApplicationProvider>
        </ReactQueryProvider>
      </ThemeProvider>
    </GlobalErrorBoundary>
  );
}

export * from "./application-provider";
export * from "./command-palette-provider";
export * from "./error-boundary";
export * from "./modal-provider";
export * from "./react-query-provider";
export * from "./theme-provider";
