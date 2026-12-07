import request from '@/utils/request/request';
import { baseService, getData } from '@/utils/request';
import type { LoginParams, LoginResultData } from '@/views/login/config';
import type { ResponseBody } from '@/types/api';
import type { MenuInfoData } from '@/views/user/menuInfo/config';

// 将请求数据转换为form-data格式
let baseUrl = '/api/v1';

enum Api {
	login = '/user/login',
	logout = '/user/logout',
	refreshToken = '/user/refreshToken',
	menus = '/user/menus',
}

export function loginApi(params: LoginParams): Promise<ResponseBody<LoginResultData>> {
	return request.post(baseService.user + baseUrl + Api.login, null, { params });
}

export function logoutApi(refreshToken?: string): Promise<ResponseBody<any>> {
	return request.post(baseService.user + baseUrl + Api.logout, null, {
		params: refreshToken ? { refreshToken } : undefined,
	});
}

export function refreshTokenApi(
	refreshToken: string,
): Promise<ResponseBody<{ token: string; refreshToken?: string }>> {
	return request.post(baseService.user + baseUrl + Api.refreshToken, { refreshToken });
}

export function getUserMenusApi(): Promise<ResponseBody<MenuInfoData[]>> {
	return getData(baseService.user + Api.menus);
}
