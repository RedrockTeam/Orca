import { clearToken } from "../../api/client";

export function logout() {
  clearToken();
  window.location.reload();
}
