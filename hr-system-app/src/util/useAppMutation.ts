// useAppMutation.ts

import {
    useMutation,
    useQueryClient,
    type QueryKey,
    type UseMutationOptions,
} from "@tanstack/react-query";

import { useSystemMessage } from "../context/SystemMessageContext";
import axios from "axios";

type AppMutationOptions<TData, TError, TVariables, TContext> =
    /*
    queryKey 항목 추가
    */
    Omit<UseMutationOptions<TData, TError, TVariables, TContext>, "onError"> & {
        queryKey: QueryKey;
        // true를 반환하면 해당 오류는 처리된 것으로 보고 기본 메시지를 생략한다.
        onError?: (...args: Parameters<NonNullable<UseMutationOptions<TData, TError, TVariables, TContext>["onError"]>>) => boolean | void | Promise<boolean | void>;
    };
/*
//위의 코드와 같은 동작
interface AppMutationOptions<
    TData,
    TError,
    TVariables,
    TContext,
> extends UseMutationOptions<TData, TError, TVariables, TContext> {
    queryKey: QueryKey;
}
*/
export function useAppMutation<
    TData = unknown,
    TError = Error,
    TVariables = void,
    TContext = unknown,
>(options: AppMutationOptions<TData, TError, TVariables, TContext>) {
    /*
    ...mutationOptions -> queryKey 를 제외한 나머지 모든 항목을 mutationOptions 라는 객체로 담는다...
    */
    const { queryKey, ...mutationOptions } = options;
    const queryClient = useQueryClient();
    const { setSystemMessage } = useSystemMessage();


    /*
    ...mutationOptions 앞선 객체에 mutationOptions 에 담긴것들로 덮어쓴다
    */
    const mutation = useMutation({
        // 기본설정 로딩바
        retry: false,

        meta: {
            showLoading: true,
        },

        ...mutationOptions,

        onError: async (...args) => {
            if (await options.onError?.(...args) === true) return;
            const [error] = args;
            if (axios.isAxiosError(error)) {
                console.log(error.response?.data?.message);
                setSystemMessage({
                    severity: "error",

                    message:
                        error.response?.data?.message
                        ?? "요청 처리 중 오류가 발생했습니다."
                });
            }
        },

        onSuccess: async (...args) => {
            await queryClient.invalidateQueries({
                queryKey,
            });

            await options.onSuccess?.(...args);
        },
    });

    // 기존 mutate를 감싼다
    const mutate = ( variables: TVariables, mutateOptions?: Parameters<typeof mutation.mutate>[1] ) => {
        // systemMessage init
        setSystemMessage(null);

        mutation.mutate(variables, mutateOptions);
    };

    return {
        ...mutation,
        mutate,
    };
}
