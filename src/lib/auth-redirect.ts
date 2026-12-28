export type AppRole = "ADMIN" | "OPERATOR" | "CUSTOMER";

export const getDashboardPath = (role: string): string => {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";

    case "OPERATOR":
      return "/operator/dashboard";

    case "CUSTOMER":
      return "/customer/dashboard";

    default:
      return "/";
  }
};