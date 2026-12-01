import z from "zod";

export const registerSchema = z
  .object({
    email: z.email("email is required").trim().toLowerCase(),
    password: z
      .string()
      .min(6, "password must contain 6 characters at leastand 128 characters at most")
      .max(128, "password must contain 6 characters at least and 128 characters at most")
      .regex(
        /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        "password must contain at least 1 capital letter, 1 small letter, 1 digit, and 1 special character"
      )
  });

export const loginSchema = z.object({
    email: z.email("email is required").trim().toLowerCase(),
    password: z
    .string()
    .min(6, "password must contain 6 characters at leastand 128 characters at most")
    .max(128, "password must contain 6 characters at least and 128 characters at most")  
});