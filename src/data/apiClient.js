import axios from "axios";
import { MMKVStorage as AsyncStorage } from "../utils/mmkv";
import { BASE_URL } from "../values/constant";

const instance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

async function getAuthHeader() {
  try {
    const token = await AsyncStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch (e) {
    return {};
  }
}

async function request({ url, method = "get", data, params, headers = {} }) {
  const auth = await getAuthHeader();
  const fullHeaders = { ...(instance.defaults.headers || {}), ...auth, ...headers };

  console.log(`API CALL: ${method.toUpperCase()} ${url}`, { params, data });

  try {
    const response = await instance.request({
      url,
      method,
      data,
      params,
      headers: fullHeaders,
    });

    console.log(`API RESPONSE: ${method.toUpperCase()} ${url}`, {
      status: response.status,
      data: response.data,
    });

    return response.data;
  } catch (error) {
    console.log(`API ERROR: ${method.toUpperCase()} ${url}`, {
      message: error?.message,
      response: error?.response?.data || error?.response?.status,
    });
    throw error;
  }
}

export default {
  request,
  get: (url, params, headers) => request({ url, method: "get", params, headers }),
  post: (url, data, headers) => request({ url, method: "post", data, headers }),
  put: (url, data, headers) => request({ url, method: "put", data, headers }),
  patch: (url, data, headers) => request({ url, method: "patch", data, headers }),
  delete: (url, params, headers) => request({ url, method: "delete", params, headers }),
};
