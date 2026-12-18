// Website launch moment: 19 Dec 2026, 1:00 PM India time (IST).
// Until then the HOME page (kalakakissa.com) shows only the launch screen (src/shared/LaunchGate.jsx).
// Other pages open normally when their URL is opened directly (e.g. kalakakissa.com/about).
// At the launch moment the launch screen goes away by itself and the home page opens.
export const LAUNCH_AT = new Date('2026-12-19T13:00:00+05:30').getTime()

export const isBeforeLaunch = () => Date.now() < LAUNCH_AT

// To switch the launch screen off, make this return false.
export const showsLaunchScreen = (pathname) => isBeforeLaunch() && pathname === '/'
