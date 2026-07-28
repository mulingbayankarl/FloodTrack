import Constants from "expo-constants";

const API_PATH = "/FloodAPI/api.php";

function getAutoIP(): string {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoClient?.hostUri;

  return hostUri?.split(":")[0] || "192.168.1.5";
}

let customIP: string | null = null;

export function getServerIP(): string {
  return customIP || getAutoIP();
}

export function setServerIP(ip: string) {
  customIP = ip.trim() || null;
}

export function getBaseURL(): string {
  return `http://${getServerIP()}${API_PATH}`;
}

export function isUsingCustomIP(): boolean {
  return customIP !== null;
}
