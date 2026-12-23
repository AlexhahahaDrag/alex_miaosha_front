import {
	getData,
	postData,
	putData,
	deleteData,
	baseService,
	postFileData,
} from '@/utils/request';

const baseFileManager = '/file-info';

/** 文件上传/编辑的附加参数（type 为业务域标识，id 为编辑时目标文件 ID） */
export interface FileManagerUploadConfig {
	type?: string;
	id?: string;
}

const fileUrl = {
	page: '/page',
	url: '',
};

// 获取文件列表
export function getFilePage(
	params: Record<string, unknown>,
	pageNum: number | null | undefined,
	pageSize: number | null | undefined,
): Promise<any> {
	let url = baseService.file + baseFileManager + fileUrl.page;
	return postData(url, params, {
		pageNum: pageNum ?? 1,
		pageSize: pageSize ?? 10,
	});
}

// 获取文件详情
export function getFileDetail(id: string): Promise<any> {
	return getData(
		baseService.file + baseFileManager + fileUrl.url + '?id=' + id,
	);
}

// 添加文件
export function addFileManager(
	params: FormData,
	config: FileManagerUploadConfig,
): Promise<any> {
	return postFileData(
		baseService.file + baseFileManager + fileUrl.url,
		params,
		config,
	);
}

// 编辑文件
export function editFileManager(
	params: FormData,
	config: FileManagerUploadConfig,
): Promise<any> {
	return putData(
		baseService.file + baseFileManager + fileUrl.url,
		params,
		config,
	);
}

// 删除文件
export function deleteDictManager(ids: string): Promise<any> {
	return deleteData(
		baseService.file + baseFileManager + fileUrl.url + '?ids=' + ids,
	);
}
