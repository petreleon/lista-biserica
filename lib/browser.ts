// Browser detection utilities

export interface BrowserInfo {
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
  device: string;
  userAgent: string;
}

export function getBrowserInfo(): BrowserInfo {
  const userAgent = navigator.userAgent;

  // Detect browser
  let browser = 'Unknown';
  let browserVersion = '';

  if (userAgent.includes('Firefox')) {
    browser = 'Firefox';
    browserVersion = userAgent.match(/Firefox\/([\d.]+)/)?.[1] || '';
  } else if (userAgent.includes('SamsungBrowser')) {
    browser = 'Samsung Internet';
    browserVersion = userAgent.match(/SamsungBrowser\/([\d.]+)/)?.[1] || '';
  } else if (userAgent.includes('Opera') || userAgent.includes('OPR')) {
    browser = 'Opera';
    browserVersion = userAgent.match(/Opera\/([\d.]+)/)?.[1] || userAgent.match(/OPR\/([\d.]+)/)?.[1] || '';
  } else if (userAgent.includes('Edg')) {
    browser = 'Edge';
    browserVersion = userAgent.match(/Edg\/([\d.]+)/)?.[1] || '';
  } else if (userAgent.includes('Chrome')) {
    browser = 'Chrome';
    browserVersion = userAgent.match(/Chrome\/([\d.]+)/)?.[1] || '';
  } else if (userAgent.includes('Safari')) {
    browser = 'Safari';
    browserVersion = userAgent.match(/Version\/([\d.]+)/)?.[1] || '';
  }

  // Detect OS
  let os = 'Unknown';
  let osVersion = '';

  if (userAgent.includes('Win')) {
    os = 'Windows';
    osVersion = userAgent.match(/Windows NT ([\d.]+)/)?.[1] || '';
  } else if (userAgent.includes('Mac')) {
    os = 'macOS';
    osVersion = userAgent.match(/Mac OS X ([\d._]+)/)?.[1]?.replace(/_/g, '.') || '';
  } else if (userAgent.includes('Linux')) {
    os = 'Linux';
    osVersion = '';
  } else if (userAgent.includes('Android')) {
    os = 'Android';
    osVersion = userAgent.match(/Android ([\d.]+)/)?.[1] || '';
  } else if (userAgent.includes('iOS') || userAgent.includes('iPhone') || userAgent.includes('iPad')) {
    os = 'iOS';
    osVersion = userAgent.match(/OS ([\d_]+) like Mac OS X/)?.[1]?.replace(/_/g, '.') || '';
  }

  // Detect device type
  let device = 'Desktop';
  if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
    if (/iPad/i.test(userAgent)) {
      device = 'Tablet';
    } else if (/Mobile|iP(hone|od)|Android|BlackBerry|IEMobile/i.test(userAgent)) {
      device = 'Mobile';
    }
  }

  return {
    browser,
    browserVersion,
    os,
    osVersion,
    device,
    userAgent,
  };
}

export function getIpAddress(): Promise<string> {
  return fetch('https://api.ipify.org?format=json')
    .then(res => res.json())
    .then(data => data.ip)
    .catch(() => 'Unknown');
}
