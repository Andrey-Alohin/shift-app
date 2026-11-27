import { getUsersByGroup } from "@/shared/api/users";
import { cookies } from "next/headers";

export async function getServerUsersByGroup() {
  try {
    const cookiesStore = await cookies();
    const accessToken = cookiesStore.get("accessToken")?.value || "null";
    const users = await getUsersByGroup(accessToken);
    return users;
  } catch (err) {
    console.log("Failed to fetch users: ", err);
    throw new Error("Помилка завантаження користувачів групи");
  }
}
