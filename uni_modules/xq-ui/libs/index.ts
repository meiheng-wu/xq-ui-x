/**
 * 组件库核心层汇总导出。
 */
import queryParams from './function/queryParams'
import { route } from './hooks/useRouter'
import timeFormat from './function/timeFormat'
import timeFrom from './function/timeFrom'
import colorGradients, { colorGradient, colorToRgba, hexToRgb, rgbToHex, mix } from './function/colorGradient'
import guid from './function/guid'
import { color } from './config/color'
import { getColor, setColor, getUnit, resolveThemeColor } from './function/color'
import { pageScrollToTop, scrollViewToTop } from './function/scroll'
import type2icon from './function/toast'
import randomArray from './function/randomArray'
import deepClone from './function/deepClone'
import deepMerge from './function/deepMerge'
import addUnit from './function/addUnit'
import test from './function/test'
import random from './function/random'
import trim from './function/trim'
import toast from './function/toast'
import getParent, { $parent } from './function/getParent'
import { os, sys, getPlatform, isApp, isH5, isMp } from './function/sys'
import debounce from './function/debounce'
import throttle from './function/throttle'
import getRect from './function/getRect'
import { clipboard, setClipboardData, getClipboardData } from './function/clipboard'
import albumAuthorize, {
	getAlbumAuthState, openAlbumSetting, saveImageToAlbum, saveVideoToAlbum, hasAlbumPermission,
	SCOPE_WRITE_PHOTOS_ALBUM,
	type AlbumAuthState, type SaveImageToAlbumOptions, type SaveImageToAlbumResult,
} from './function/album-authorize'
import {
	registerTabBarIcons, syncTabBarIcons,
	type TabBarIconEntry, type TabBarIconSyncStatus,
} from './function/tabbar-tint'
import config from './config/config'
import zIndex from './config/zIndex'
import { mitt } from './util/emitter'
import { addStyle, toStyle, kebabCase } from './function/styleUtils'
import { formatPrice, formatName, formatFileSize, formatNumberShort } from './function/format'
import sleep from './function/sleep'
import { isEmpty } from './function/isEmpty'
import { isPlainObject } from './function/isPlainObject'
import { createNamespace } from './function/createNamespace'
import { http, httpPlugin, Request, RequestCanceledError, isRequestCanceled, type RequestOptions, type RequestConfig, type RequestInterceptor, type RequestMeta } from './request/index'
import { setStoreValue, setStoreValues, getStoreValue, resetStore } from './store/index'
import { iconCodes, iconNames, getIconCode, getIconFontFamily, getAllIconNames, registerIcons, resetIcons, ICON_FONT_FAMILY, type XqIconName, type XqIconRegistration, type XqRegisterIconsOptions } from './icon/codes'
import {
	registerSvgIcons, registerIconFont, resolveIcon, getIconFonts, getIconFontFaceCss,
	type XqSvgIcon, type XqRegisterSvgIconsOptions, type XqIconFontOptions, type XqIconFontFace,
	type XqIconKind, type XqIconRecord,
} from './icon/codes'
import { getFileExt, getFileNameFromUrl, getFileInfo, resolveFileExt, extFromDataUrl, getFileKindColor, getFileDocColor, getFileIconName, isOverSizeLimit, type XqFileKind, type XqFileInfo } from './function/file-type'
import { parseDataUrl, looksLikeBase64, base64ToBytes, bytesToBase64, utf8Decode, utf8Encode, mimeToExt, type DataUrlParts } from './function/base64'
import { parseMarkdown, parseInline, inlineToPlainText, type MdNode, type MdInline, type MdAlign, type MdListItem } from './function/markdown'
import { parseCsv, detectDelimiter, parseCsvLine, toCsv, type CsvResult } from './function/csv'
import {
	resolveFileSource, guessFileName, guessFileExt, guessFileSize, isBase64Source, isRemoteUrl, isDataUrl,
	base64SourceToBytes, extToMime, releaseTempResources, releaseTempPath, releaseWebTempUrls, registerTempFile, removeTempFile,
	XqFileResolveError, FILE_SIZE_LIMIT,
	type XqFileSource, type ResolvedFile, type XqFileErrorStage,
} from './function/file-source'
import {
	buildRegionColumns, findRegionIndices, findRegionPath, findRegionPathByNames, regionDataVersion,
	type XqRegionNode, type XqRegionLevel, type XqRegionOptions, type XqRegionPath, type XqPickerColumnOption,
} from './region'

export {
	queryParams,
	route,
	timeFormat,
	timeFrom,
	guid,
	color,
	getColor,
	setColor,
	getUnit,
	resolveThemeColor,
	pageScrollToTop,
	scrollViewToTop,
	colorGradient,
	colorToRgba,
	hexToRgb,
	rgbToHex,
	mix,
	sys,
	os,
	getPlatform,
	isApp,
	isH5,
	isMp,
	type2icon,
	randomArray,
	deepClone,
	deepMerge,
	addUnit,
	test,
	random,
	trim,
	toast,
	debounce,
	throttle,
	getRect,
	getParent,
	$parent,
	clipboard,
	// album authorize
	getAlbumAuthState,
	openAlbumSetting,
	saveImageToAlbum,
	saveVideoToAlbum,
	hasAlbumPermission,
	SCOPE_WRITE_PHOTOS_ALBUM,
	albumAuthorize,
	type AlbumAuthState,
	type SaveImageToAlbumOptions,
	type SaveImageToAlbumResult,
	// tabbar icon tint（MP-WEIXIN 原生 tabBar 图标随主题染色）
	registerTabBarIcons,
	syncTabBarIcons,
	type TabBarIconEntry,
	type TabBarIconSyncStatus,
	config,
	zIndex,
	mitt,
	addStyle,
	toStyle,
	kebabCase,
	formatPrice,
	formatName,
	formatFileSize,
	formatNumberShort,
	sleep,
	isEmpty,
	isPlainObject,
	createNamespace,
	// file preview
	getFileExt,
	getFileNameFromUrl,
	getFileInfo,
	resolveFileExt,
	extFromDataUrl,
	getFileKindColor,
	getFileDocColor,
	getFileIconName,
	isOverSizeLimit,
	parseDataUrl,
	looksLikeBase64,
	base64ToBytes,
	bytesToBase64,
	utf8Decode,
	utf8Encode,
	mimeToExt,
	parseMarkdown,
	parseInline,
	inlineToPlainText,
	parseCsv,
	detectDelimiter,
	parseCsvLine,
	toCsv,
	resolveFileSource,
	guessFileName,
	guessFileExt,
	guessFileSize,
	isBase64Source,
	isRemoteUrl,
	isDataUrl,
	base64SourceToBytes,
	extToMime,
	releaseTempResources,
	releaseTempPath,
	releaseWebTempUrls,
	registerTempFile,
	removeTempFile,
	XqFileResolveError,
	FILE_SIZE_LIMIT,
	// 省市区数据包 + picker 级联预设
	buildRegionColumns,
	findRegionIndices,
	findRegionPath,
	findRegionPathByNames,
	regionDataVersion,
	type XqRegionNode,
	type XqRegionLevel,
	type XqRegionOptions,
	type XqRegionPath,
	type XqPickerColumnOption,
	// 别名（兼容旧 API）
	timeFormat as formatDate,
	getUnit as getConfig,
	// http
	http,
	httpPlugin,
	Request,
	RequestCanceledError,
	isRequestCanceled,
	type RequestOptions,
	type RequestConfig,
	type RequestInterceptor,
	type RequestMeta,
	// store
	setStoreValue,
	setStoreValues,
	getStoreValue,
	resetStore,
	// icon
	iconCodes,
	iconNames,
	getIconCode,
	getIconFontFamily,
	getAllIconNames,
	registerIcons,
	resetIcons,
	// icon 外部接入（SVG / 字体包）
	registerSvgIcons,
	registerIconFont,
	resolveIcon,
	getIconFonts,
	getIconFontFaceCss,
	ICON_FONT_FAMILY,
	type XqIconName,
	type XqIconRegistration,
	type XqRegisterIconsOptions,
	type XqSvgIcon,
	type XqRegisterSvgIconsOptions,
	type XqIconFontOptions,
	type XqIconFontFace,
	type XqIconKind,
	type XqIconRecord,
}

export * from './hooks'
export { configProvider, resolveThemeOption, type RootPayload } from './util/config-provider'
export { isDebugMode } from './config/config'
export { setConfig, type XqConfig, type XqSize } from './config/config'
export { zIndexBaseRef, setZIndexBase, zIndexFor } from './config/zIndex'
export { BASE_THEME_NAME, lightPalette, darkPalette, defaultThemes } from './config/theme-tokens'
export { XQ_VERSION, debugLog } from './config/config'
export type { XqConfig, XqDebugLevel, XqDebugMode, XqDarkMode } from './config/config'

/** `$xq` 全局对象（挂到 `uni.$xq`，对齐 `uni.$u`） */
export const $xq = {
	queryParams,
	route,
	timeFormat,
	date: timeFormat,
	timeFrom,
	colorGradient: colorGradients.colorGradient,
	colorToRgba: colorGradients.colorToRgba,
	guid,
	color,
	getColor,
	setColor,
	sys,
	os,
	type2icon,
	randomArray,
	hexToRgb: colorGradients.hexToRgb,
	rgbToHex: colorGradients.rgbToHex,
	test,
	random,
	deepClone,
	deepMerge,
	getParent,
	$parent,
	clipboard,
	setClipboardData,
	getClipboardData,
	addUnit,
	trim,
	type: ['primary', 'success', 'error', 'warning', 'info'],
	http,
	toast,
	config,
	zIndex,
	debounce,
	throttle,
	mitt: mitt(),
	getRect,
	formatPrice,
	formatName,
	formatFileSize,
	formatNumberShort,
	addStyle,
	toStyle,
	kebabCase,
	sleep,
	buildRegionColumns,
	findRegionIndices,
	findRegionPath,
	findRegionPathByNames,
	regionDataVersion,
}

export default $xq
