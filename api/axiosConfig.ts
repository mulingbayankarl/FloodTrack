import { Alert } from "react-native";
import axios from "axios";

const API_BASE = "http://192.168.1.6/FloodAPI/api.php";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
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
