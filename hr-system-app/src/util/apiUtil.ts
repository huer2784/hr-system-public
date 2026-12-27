import axios, { type InternalAxiosRequestConfig } from "axios";

type RetryConfig = InternalAxiosRequestConfig & {
    _retry?: boolean;
}

const config = {
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials : true
}

//기본 api 
const api = axios.create(config);

//토큰만료시 재발급요청 api
const refreshApi = axios.create(config);

function redirectToLogin() {
    sessionStorage.removeItem("jwt");
    sessionStorage.removeItem("sessionUser");
    sessionStorage.setItem("message", "세션이 만료되었습니다. 다시 로그인해 주세요.");
    window.location.href = "/login";
}

let refreshPromise: Promise<void> | null = null;

async function refreshAccessToken(): Promise<void> {
    const res = await refreshApi.post("/api/token/auth");
    const token = res.headers.authorization;

    if(!token){
        throw new Error("token not found from response header");
    }

    sessionStorage.setItem("jwt", token);
    sessionStorage.setItem("sessionUser", JSON.stringify(res.data));
}


api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("jwt");

    if (token) {
        config.headers.Authorization = token;
    }

    return config;
});

api.interceptors.response.use(
    response => response,
    async (error) => {
        const request: RetryConfig | undefined = error.config;

        //401 에대해서 재인증시도 그외는 기존 error 콜백을 태운다
        //request : error 로 발생됐을 api 호출 request 정보
        if (error.response?.status !== 401 || !request || request._retry) {
            throw error;
        }

        request._retry = true;

        try {
            // 토큰재발급api 중복 호출을 막기위함
            // 3번이 들어오면 첫번째만 호출하고 나머지 두개는 대기
            if (refreshPromise === null) {
                refreshPromise = refreshAccessToken().finally(() => {
                    refreshPromise = null;
                });
            }

            //두번째 세번째는 대기상태... 첫번째가 완료되면 밑의 return api 호출이 각각(3개) 발생
            await refreshPromise;

        } catch (refreshError) {
            redirectToLogin();
            throw refreshError;
        }

        //재발급 성공시 기존에 request로 api 재호출
        return api(request);
    },
);

export default api;
