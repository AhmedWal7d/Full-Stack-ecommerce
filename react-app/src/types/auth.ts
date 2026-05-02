export interface AuthResponse {
  status: number
  message: string
  fullName: string
  token: string
  email: string
  /** مثل `ROLE_USER` أو `ROLE_ADMIN` */
  authority?: string
}

export interface UserProfileResponse {
  status: number
  message: string
  email: string
  fullName: string
  phone: string
  authority?: string
}

export interface ForgotPasswordResponse {
  status: number
  message: string
  error?: string | null
  smtpDetail?: string | null
}

export interface ResetPasswordResponse {
  status: number
  message: string
}

export interface ApiErrorBody {
  status: number
  error: string
  message: string
  details?: string[] | null
}
