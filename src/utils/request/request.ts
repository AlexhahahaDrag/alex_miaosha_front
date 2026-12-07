import { useUserStore } from '@/store/modules/user/user';
import type { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';
import type { ResponseBody } from '@/types/api';
import { message } from 'ant-design-vue';
import router from '@/router';
import { decrypt, decryptGcm } from '@/utils/crypto';

/**
 * 根据运行环境动态获取请求超时时间 (ms)
 * - 开发环境 (development): 1 分钟 (60000ms)
 * - 测试环境 (test): 45 秒 (45000ms)
 * - 正式环境 (production): 30 秒 (30000ms)
 */
export const getRequestTimeout = (): number => {
	if (import.meta.env.VITE_APP_REQUEST_TIMEOUT) {
		const parsed = Number(import.meta.env.VITE_APP_REQUEST_TIMEOUT);
		if (!Number.isNaN(parsed) && parsed > 0) {
			return parsed;
		}
	}
	const mode = import.meta.env.MODE || import.meta.env.VITE_MODE;
	if (mode === 'development') {
		return 60 * 1000;
	}
	if (mode === 'test') {
		return 45 * 1000;
	}
	return 30 * 1000;
};

const request = axios.create({
	timeout: getRequestTimeout(),
});

const requestFile = axios.create({
	timeout: getRequestTimeout(),
});

axios.defaults.headers.post['Content-Type'] = 'application/json';

const REFRESH_URL = '/api/am-user/api/v1/user/refreshToken';
const AUTH_WHITE_LIST = ['/user/login', '/user/captcha', '/user/register', '/user/refreshToken'];

const isAuthWhiteListUrl = (url?: string): boolean =>
	Boolean(url && AUTH_WHITE_LIST.some((path) => url.includes(path)));

let isRefreshing = false;
let pendingQueue: Array<{
	resolve: (token: string) => void;
	reject: (err: unknown) => void;
}> = [];

const flushPendingQueue = (newToken: string | null, err?: unknown) => {
	pendingQueue.forEach(({ resolve, reject }) => {
		if (newToken) {
			resolve(newToken);
		} else {
			reject(err);
		}
	});
	pendingQueue = [];
};

const clearAuthAndRedirect = (tip = '登录态已失效，请重新登录！') => {
	message.warning(tip, 3);
	const userStore = useUserStore();
	userStore.resetAuth();
	router.push({ name: 'login' });
};

const refreshAccessToken = async (): Promise<string | null> => {
	const userStore = useUserStore();
	const currentRefreshToken = userStore.getRefreshToken;
	if (!currentRefreshToken) {
		return null;
	}
	try {
		const { code, data } = (await request.post(REFRESH_URL, {
			refreshToken: currentRefreshToken,
		})) as ResponseBody<{ token?: string; refreshToken?: string }>;
		if ((String(code) === '200') && data?.token) {
			userStore.setToken(data.token);
			if (data.refreshToken) {
				userStore.setRefreshToken(data.refreshToken);
			}
			return data.token;
		}
		return null;
	} catch {
		return null;
	}
};

type RetryableConfig = AxiosRequestConfig<any> & { _retry?: boolean };

const tryRefreshAndRetry = async (
	type: string,
	config?: RetryableConfig,
	tip?: string,
): Promise<any> => {
	if (!config || config._retry || isAuthWhiteListUrl(config.url)) {
		clearAuthAndRedirect(tip);
		return null;
	}
	config._retry = true;
	const instance = type === 'file' ? requestFile : request;

	if (isRefreshing) {
		return new Promise((resolve, reject) => {
			pendingQueue.push({
				resolve: (newToken: string) => {
					if (config.headers) {
						config.headers['Authorization'] = newToken;
					}
					resolve(instance(config));
				},
				reject,
			});
		});
	}

	isRefreshing = true;
	try {
		const newToken = await refreshAccessToken();
		if (newToken) {
			flushPendingQueue(newToken);
			if (config.headers) {
				config.headers['Authorization'] = newToken;
			}
			return instance(config);
		}
		const err = new Error('Refresh token invalid');
		flushPendingQueue(null, err);
		clearAuthAndRedirect(tip);
		return null;
	} finally {
		isRefreshing = false;
	}
};

// 异常拦截处理器
const errorHandler = (type: string) => {
	return async (error: AxiosError): Promise<any> => {
		let response = null;
		if ('ECONNABORTED' == error.code) {
			message.warning('请求超时，请稍后再试！', 3);
			return Promise.reject(error);
		}
		if (error.response) {
			const { status, headers } = error.response;
			if (status === 401) {
				const retried = await tryRefreshAndRetry(type, error.config as RetryableConfig);
				return retried ?? Promise.resolve(error);
			}
			if (status === 403) {
				message.warning('暂无操作权限！', 3);
				return Promise.resolve(error);
			}
			if (type === 'file') {
				return Promise.reject(error.response);
			}
			const { data } = error.response;
			if (data) {
				const version = headers ? (headers['x-crypto-version'] || headers['X-Crypto-Version']) : null;
				if (version === '2.0' && typeof data === 'string') {
					response = await decryptGcm(data);
				} else {
					response = decrypt(data as string);
				}
			}
		} else if (type === 'file') {
			return Promise.reject(error.response);
		}
		return Promise.resolve(response);
	};
};

// 请求拦截器
const requestHandler = (type: string) => {
	return (
		config: AxiosRequestConfig<any>,
	): AxiosRequestConfig<any> | Promise<AxiosRequestConfig<any>> | any => {
		if (config?.headers) {
			config.headers['X-Crypto-Version'] = '2.0';
		}
		const userStore = useUserStore();
		const token = userStore.getToken;
		if (token) {
			if (config?.headers) {
				config.headers['Authorization'] = token;
				// FormData 必须由浏览器自动带 boundary；勿手写 multipart/form-data
				if (
					type === 'file' &&
					typeof FormData !== 'undefined' &&
					config.data instanceof FormData
				) {
					const headers = config.headers as {
						delete?: (name: string) => void;
						[key: string]: unknown;
					};
					if (typeof headers.delete === 'function') {
						headers.delete('Content-Type');
					} else {
						delete headers['Content-Type'];
					}
				}
			}
		} else if (!isAuthWhiteListUrl(config.url)) {
			router.push({ name: 'login' });
		}
		return config;
	};
};

// 响应拦截器
const responseHandler = (type: string) => {
	return async (
		response: AxiosResponse<any>,
	): Promise<ResponseBody<any> | AxiosResponse<any> | any> => {
		// 下载类 blob 原样返回；上传等 JSON 与普通请求一致解密业务体
		if (type === 'file' && response.config.responseType === 'blob') {
			return response;
		}
		const { data, headers } = response;
		const version = headers ? (headers['x-crypto-version'] || headers['X-Crypto-Version']) : null;
		let resData;
		if (version === '2.0' && typeof data === 'string') {
			resData = await decryptGcm(data);
		} else {
			resData = decrypt(data);
		}
		if (String(resData?.code) === '401') {
			return tryRefreshAndRetry(
				type,
				response.config as RetryableConfig,
				resData?.message || '登录态已失效，请重新登录！',
			);
		}
		if (String(resData?.code) === '403') {
			message.warning(resData?.message || '暂无操作权限！', 3);
			return resData;
		}
		return resData;
	};
};

// 添加请求拦截器
request.interceptors.request.use(requestHandler(''), errorHandler(''));
// 添加响应拦截器
request.interceptors.response.use(responseHandler(''), errorHandler(''));

// 添加请求拦截器
requestFile.interceptors.request.use(
	requestHandler('file'),
	errorHandler('file'),
);

requestFile.interceptors.response.use(
	responseHandler('file'),
	errorHandler('file'),
);

export default request;
export { requestFile };
