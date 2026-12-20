export function dashboardAccess(user, session) {
  if (
    !user ||
    typeof user.uid !== "string" ||
    !user.uid.trim()
  ) return "/login";

  if (
    user.emailVerified !== true ||
    typeof user.email !== "string" ||
    !user.email.trim()
  ) return "/login";

  if (!session || session.uid !== user.uid)
    return "/";

  if (session.role === "owner")
    return "/owner";

  if (session.role === "admin")
    return "/admin";

  return "/";
}
