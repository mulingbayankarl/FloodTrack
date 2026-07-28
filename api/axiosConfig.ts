import axios from "axios";
import { Alert } from "react-native";
import { getBaseURL } from "./serverConfig";

const api = axios.create({
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  config.baseURL = getBaseURL();
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      Alert.alert(
        "Network Error",
        "Cannot connect to the server.\n\nMake sure:\n• XAMPP Apache & MySQL are running\n• Your phone and PC are on the same Wi-Fi\n• The IP address is correct"
      );
    }
    return Promise.reject(error);
  }
);

export default api;
