// uni-app x 运行时最小桩：只覆盖组件实际调用到的 API
const noop = () => {}
const query = {
  in: () => query, select: () => query, selectAll: () => query,
  boundingClientRect: (cb?: any) => { cb && cb({ width: 100, height: 40, top: 0, left: 0, right: 100, bottom: 40, dataset: {} }); return query },
  scrollOffset: (cb?: any) => { cb && cb({ scrollTop: 0, scrollLeft: 0 }); return query },
  fields: (cb?: any) => { cb && cb({}); return query },
  exec: (cb?: any) => { cb && cb([]) },
  node: (cb?: any) => { cb && cb(null) },
}
const sys = {
  platform: 'devtools', windowWidth: 375, windowHeight: 667, screenWidth: 375, screenHeight: 667,
  statusBarHeight: 20, safeArea: { top: 20, bottom: 667, left: 0, right: 375, width: 375, height: 647 },
  windowTop: 0, windowBottom: 0, devicePixelRatio: 2, osName: 'ios', osVersion: '16',
}
;(globalThis as any).uni = {
  getSystemInfoSync: () => sys,
  getWindowInfo: () => sys,
  getAppBaseInfo: () => sys,
  getDeviceInfo: () => sys,
  getAppAuthorizeSetting: () => ({}),
  upx2px: (v: number) => (v * 375) / 750,
  rpx2px: (v: number) => (v * 375) / 750,
  createSelectorQuery: () => query,
  createIntersectionObserver: () => ({ relativeTo: () => ({ observe: noop, disconnect: noop }) }),
  getImageInfo: (o: any) => { o && o.success && o.success({ width: 100, height: 100, path: '', orientation: 'up', type: 'png' }) },
  previewImage: noop, closePreviewImage: noop, chooseImage: (o: any) => { o && o.fail && o.fail({ errMsg: 'unit-test' }) },
  uploadFile: (o: any) => { o && o.fail && o.fail({ errMsg: 'unit-test' }); return { abort: noop, onProgressUpdate: noop } },
  navigateTo: noop, navigateBack: noop, switchTab: noop, makePhoneCall: noop,
  showToast: noop, hideToast: noop, showLoading: noop, hideLoading: noop,
  setClipboardData: (o: any) => { o && o.success && o.success({}) },
  getClipboardData: (o: any) => { o && o.success && o.success({ data: '' }) },
  getStorageSync: () => '', setStorageSync: noop, removeStorageSync: noop,
  onThemeChange: noop, offThemeChange: noop, setAppTheme: noop,
  onAppThemeChange: noop, offAppThemeChange: noop, onHostThemeChange: noop, offHostThemeChange: noop,
  onNetworkStatusChange: noop, offNetworkStatusChange: noop,
  getNetworkType: (o: any) => { o && o.success && o.success({ networkType: 'wifi' }) },
  request: noop, connectSocket: noop, canvasToTempFilePath: noop,
  pageScrollTo: noop,
  vibrateShort: (o?: any) => { o && o.success && o.success({}) },
  $emit: noop, $on: noop, $off: noop,
  openDocument: (o: any) => { o && o.success && o.success({}) },
  downloadFile: (o: any) => { o && o.success && o.success({ statusCode: 200, tempFilePath: '/tmp/xq_dl_' + Date.now() }) },
  env: { USER_DATA_PATH: '/tmp/xq_user_data' },
  getFileSystemManager: () => ({
    writeFile: (o: any) => { o && o.success && o.success({}) },
    readFile: (o: any) => { o && o.success && o.success({ data: 'stub-text' }) },
    unlink: (o: any) => { o && o.success && o.success({}) },
  }),
}
;(globalThis as any).getCurrentPages = () => []
;(globalThis as any).getApp = () => ({ globalData: {} })
;(globalThis as any).plus = undefined
