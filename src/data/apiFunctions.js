import apiClient from "./apiClient";

export const loginUser = async (data) => {
  console.log("email aaya", data);

  try {
    const result = await apiClient.post("/auth/login", {
      email: data.email,
      password: data.password,
    });

    if (result?.success) {
      return result;
    }
  } catch (error) {
    console.log("Login Error:", error?.response || error.message);
    throw error;
  }
};
// Dashboard -----------------------------------------------------------------------------------------------------------------------------------------------------------------
export const getAnalytics = async () => {
  try {
    const data = await apiClient.get("/analytics");
    return data;
  } catch (error) {
    console.log("Analytics Error:", error?.response || error.message);
    throw error;
  }
};

export const getLeads = async () => {
  try {
    const data = await apiClient.get("/leads/get-leads");
    return data;
  } catch (error) {
    console.log("Get Leads Error:", error?.response || error.message);
    throw error;
  }
};

export const searchLeads = async (searchText) => {
  try {
    const data = await apiClient.get(`/leads/get-leads?search=${searchText}`);
    return data;
  } catch (error) {
    console.log("Search Leads Error:", error?.response || error.message);
    throw error;
  }
};

export const getLeadsBySource = async (source) => {
  return await apiClient.get(
    `/leads/get-leads?source=${encodeURIComponent(source)}`
  );
};

export async function sendTokenToBackend(token) {
  try {
    await apiClient.post("/fcm/register-token", { token });
    console.log("✅ Token sent to backend");
  } catch (error) {
    console.log("❌ Error sending token:", error);
  }
}

export const getLeadById = async (leadId) => {
  try {
    const data = await apiClient.get(
      `/leads/${leadId}`
    );

    return data;
  } catch (error) {
    console.log(
      "Get Lead Details Error:",
      error?.response || error.message
    );
    throw error;
  }
};

export const updateLeadStatus = async (
  leadId,
  status
) => {
  try {
    const data = await apiClient.patch(
      `/leads/${leadId}/status`,
      {
        status,
      }
    );

    return data;
  } catch (error) {
    console.log(
      "Update Status Error:",
      error?.response || error.message
    );
    throw error;
  }
};

export const assignLead = async (
  leadId,
  assignedTo
) => {
  try {
    const data = await apiClient.patch(
      `/leads/${leadId}/assign`,
      {
        assignedTo,
      }
    );

    return data;
  } catch (error) {
    console.log(
      "Assign Lead Error:",
      error?.response || error.message
    );
    throw error;
  }
};

export const updateLeadRemarks = async (
  leadId,
  remarks
) => {
  try {
    const data = await apiClient.patch(
      `/leads/${leadId}/remarks`,
      {
        remarks,
      }
    );

    return data;
  } catch (error) {
    console.log(
      "Update Remarks Error:",
      error?.response || error.message
    );
    throw error;
  }
};

export const saveLeadChanges = async (data) => {
  console.log('data aaya h ', data);
  
  try {
    await updateLeadStatus(
      data.leadId,
      data.status
    );

    await assignLead(
      data.leadId,
      data.assignedTo
    );

    await updateLeadRemarks(
      data.leadId,
      data.remarks
    );

    return true;
  } catch (error) {
    console.log(
      "Save Changes Error:",
      error?.response || error.message
    );
    throw error;
  }
};

export const getNotifications = async () => {
  try {
    const data = await apiClient.get(
      "/notifications"
    );

    return data;
  } catch (error) {
    console.log(
      "Get Notifications Error:",
      error?.response || error.message
    );
    throw error;
  }
};

export const markNotificationAsRead = async (
  notificationId
) => {
  try {
    const data = await apiClient.patch(
      `/notifications/${notificationId}/read`
    );

    return data;
  } catch (error) {
    console.log(
      "Mark Notification Read Error:",
      error?.response || error.message
    );
    throw error;
  }
};

export const markAllNotificationsAsRead = async () => {
  try {
    const data = await apiClient.patch(
      "/notifications/read-all"
    );

    return data;
  } catch (error) {
    console.log(
      "Mark All Notifications Read Error:",
      error?.response || error.message
    );
    throw error;
  }
};