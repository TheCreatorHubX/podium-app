// What kind of phone and browser is this? Used for install steps and for Android's one-app-at-a-time microphone.
const ua = navigator.userAgent
const uaPlatform = (navigator as unknown as { userAgentData?: { platform?: string } }).userAgentData?.platform

export const isAndroid = uaPlatform === 'Android' || /Android/i.test(ua)
// iPads say they are Macs, but Macs have no touch screen
export const isIOS = !isAndroid && (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1))
export const platform: 'android' | 'ios' | 'desktop' = isAndroid ? 'android' : isIOS ? 'ios' : 'desktop'

/** Opened from the home-screen icon rather than in a browser tab. */
export const isInstalled = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true

/** The small browsers inside apps like Instagram can't install Podium and often block the microphone. */
export const isInAppBrowser = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Snapchat|LinkedInApp|; wv\)/.test(ua)
