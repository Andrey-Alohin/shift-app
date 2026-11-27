import baseApi from "./client";
import type { ApiResponse, PopulatedUser, User } from "./types";

export const getMe = async (token: string): Promise<PopulatedUser> => {
  const { data } = await baseApi.get<ApiResponse<PopulatedUser>>("/users/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.data;
};

export const getUsersByGroup = async (token: string): Promise<User[]> => {
  const { data } = await baseApi.get<ApiResponse<User[]>>("/users/", {
    headers: { Authorization: `Baerer ${token}` },
  });
  return data.data;
};
