import apiClient from "./apiClient";

export const getCategories = async () => {
    return apiClient.get("/api/categories");
}