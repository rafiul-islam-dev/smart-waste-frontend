import { authClient } from "./auth-client";

export const registerCustomer = async (data: {
  name: string;
  email: string;
  password: string;
}) => {
  return authClient.signUp.email({
    name: data.name,
    email: data.email,
    password: data.password,
  });
};