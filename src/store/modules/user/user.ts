import { loginApi } from '@/views/login/api';
import { getAuthInfo } from '@/store/modules/user/typing';
import type { MenuInfoData } from '@/views/user/menuInfo/config';
import type { LoginParams } from '@/views/login/config';
import { piniaPersistConfig } from '@/config/piniaPersist';
import { message } from 'ant-design-vue';
import { refreshRouter } from '@/router';
import type { UserInfo } from '@/types/store';
import type { RoleInfoData } from '@/views/user/roleInfo/config';
import type { OrgInfoData } from '@/views/user/orgInfo/config';
import { normalizePermissionContext } from '@/utils/permission';
import type { PermissionContext } from '@/utils/permission';

export const useUserStore = defineStore(
	'app-user',
	() => {
		const userInfo = ref<UserInfo | null>(null);
		const token = ref<string | undefined>(undefined);
		const refreshToken = ref<string | undefined>(undefined);
		const roleList = ref<RoleInfoData[]>([]);
		const sessionTimeout = ref<boolean>(false);
		const lastUpdateTime = ref<number>(0);
		const menuInfo = ref<MenuInfoData[] | null>(null);
		const hasMenu = ref<boolean>(false);
		const orgInfo = ref<OrgInfoData | null>(null);
		const roleInfo = ref<RoleInfoData | null>(null);
		const permissionContext = ref<PermissionContext | null>(null);

		const getUserInfo = computed((): UserInfo => {
			return userInfo.value || getAuthInfo('userInfo');
		});

		const getToken = computed((): string => {
			const localStorage = window.localStorage;
			return token.value || localStorage.getItem('token') || '';
		});

		const getRefreshToken = computed((): string => {
			const localStorage = window.localStorage;
			return refreshToken.value || localStorage.getItem('refreshToken') || '';
		});

		const getMenuInfo = computed((): MenuInfoData[] | null => {
			if (menuInfo.value && menuInfo.value.length > 0) {
				return menuInfo.value;
			}
			const cached = getAuthInfo('menuInfo');
			return cached && cached.length > 0 ? cached : null;
		});

		const getSessionTimeout = computed((): boolean => {
			return !!sessionTimeout.value;
		});

		const getLastUpdateTime = computed((): number => {
			return lastUpdateTime.value;
		});

		const getRouteStatus = computed((): boolean => {
			return hasMenu.value;
		});

		const getRoleInfo = computed((): RoleInfoData => {
			return roleInfo.value || getAuthInfo('roleInfo');
		});

		const getOrgInfo = computed((): OrgInfoData | null => {
			return orgInfo.value || getAuthInfo('orgInfo');
		});

		const getPermissionContext = computed((): PermissionContext | null => {
			const cachedContext =
				permissionContext.value || getAuthInfo('permissionContext');
			if (cachedContext) {
				return cachedContext;
			}
			const cachedUserInfo = userInfo.value || getAuthInfo('userInfo');
			return cachedUserInfo ? normalizePermissionContext(cachedUserInfo) : null;
		});

		function setToken(info: string | undefined) {
			token.value = info ? info : '';
			localStorage.setItem('token', token.value);
		}

		function setRefreshToken(info: string | undefined) {
			refreshToken.value = info || '';
			localStorage.setItem('refreshToken', refreshToken.value);
		}

		function setMenuInfo(info: MenuInfoData[] | null | undefined) {
			menuInfo.value = info ?? null;
			localStorage.setItem('menuInfo', JSON.stringify(menuInfo.value));
		}

		function changeRouteStatus(state: any) {
			hasMenu.value = !!state;
		}

		//设置用户信息
		function setUserInfo(admin: UserInfo) {
			userInfo.value = admin;
			localStorage.setItem('userInfo', JSON.stringify(userInfo.value));
		}

		function setRoleInfo(info: RoleInfoData | null) {
			roleInfo.value = info;
			localStorage.setItem('roleInfo', JSON.stringify(roleInfo.value));
		}

		function setOrgInfo(info: OrgInfoData | null | undefined) {
			orgInfo.value = info ?? null;
			localStorage.setItem('orgInfo', JSON.stringify(orgInfo.value));
		}

		function setPermissionContext(info: PermissionContext | null) {
			permissionContext.value = info;
			localStorage.setItem(
				'permissionContext',
				JSON.stringify(permissionContext.value),
			);
		}

		async function login(
			params: LoginParams & {
				goHome?: boolean;
			},
		) {
			try {
				const { ...loginParams } = params;
				const {
					code,
					data,
					message: messageInfo,
				} = await loginApi(loginParams);
				if (code == '200' && data) {
					const {
						token: tokenVal,
						refreshToken: refreshTokenVal,
						admin,
					} = data;
					console.log('【登录响应 - 个人信息 admin】:', admin);
					const normalizedContext = normalizePermissionContext(admin);
					// save userInfo（LoginAdminData 缺少 UserInfo 必需字段，登录边界归一化补齐）
					setUserInfo({
						...admin,
						userId: admin.id ?? '',
						username: admin.username ?? '',
						nickName: admin.nickName ?? '',
						avatar: admin.avatar ?? admin.avatarUrl ?? '',
						roles: [],
					} as UserInfo);
					// save token
					setToken(tokenVal);
					setRefreshToken(refreshTokenVal);
					setPermissionContext(normalizedContext);
					// Menus loaded on enter via GET /user/menus (login slim)
					setMenuInfo(null);
					setRoleInfo(normalizedContext.roleList[0] || null);
					setOrgInfo(normalizedContext.orgInfo);
					changeRouteStatus(false);
					refreshRouter();
					return true;
				} else {
					message.error(messageInfo || '删除失败！', 3);
				}
			} catch (error: unknown) {
				console.error('错误信息：', error);
				message.error(
					'系统错误，请联系管理员！' + (error as Error).message || '未知错误',
					3,
				);
				throw error;
			}
		}

		function resetAuth() {
			token.value = '';
			refreshToken.value = '';
			userInfo.value = null;
			roleList.value = [];
			menuInfo.value = null;
			hasMenu.value = false;
			orgInfo.value = null;
			roleInfo.value = null;
			permissionContext.value = null;
			sessionTimeout.value = false;
			const keys = [
				'token',
				'refreshToken',
				'userInfo',
				'menuInfo',
				'hasRoute',
				'roleInfo',
				'orgInfo',
				'permissionContext',
				'app-user',
			];
			keys.forEach((key) => localStorage.removeItem(key));
			refreshRouter();
		}

		return {
			userInfo,
			token,
			refreshToken,
			roleList,
			sessionTimeout,
			lastUpdateTime,
			menuInfo,
			hasMenu,
			orgInfo,
			roleInfo,
			permissionContext,
			getUserInfo,
			getToken,
			getRefreshToken,
			getMenuInfo,
			getSessionTimeout,
			getLastUpdateTime,
			getRouteStatus,
			getRoleInfo,
			getOrgInfo,
			getPermissionContext,
			setToken,
			setRefreshToken,
			setMenuInfo,
			changeRouteStatus,
			setUserInfo,
			setRoleInfo,
			setOrgInfo,
			setPermissionContext,
			login,
			resetAuth,
		};
	},
	{
		persist: piniaPersistConfig('app-user', [
			'userInfo',
			'token',
			'refreshToken',
			'roleList',
			'menuInfo',
			'orgInfo',
			'roleInfo',
			'permissionContext',
		]),
	},
);
