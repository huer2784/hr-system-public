import { type ReactNode } from "react";
import { Backdrop, CircularProgress } from "@mui/material";
import { useIsFetching, useIsMutating } from "@tanstack/react-query";

export function LoadingProvider({ children }: { children: ReactNode }) {

    const isFetching = useIsFetching({
        predicate: (query) =>
            query.meta?.showLoading === true
    });

    const isMutating = useIsMutating({
        predicate: (mutation) =>
            mutation.meta?.showLoading === true
    });

    const loading = isFetching > 0 || isMutating > 0;

    return (
        <>
            {children}

            <Backdrop
                open={loading}
                sx={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 9999,
                    backgroundColor: "rgba(0, 0, 0, 0.15)",
                }}
            >
                <CircularProgress />
            </Backdrop>
        </>
    );
}