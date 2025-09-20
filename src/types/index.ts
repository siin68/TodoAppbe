import { Request } from 'express';

// Interface cho User
export interface User {
  id: number;
  username: string;
  email?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface cho API Response
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  error?: string;
}

// Interface cho JWT payload
export interface JWTPayload {
  userId: number;
  username: string;
}

// Interface cho Request có user info
export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    username: string;
  };
}

// Interface cho register request
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

// Interface cho login request
export interface LoginRequest {
  username: string;
  password: string;
}

// Interface cho change password request
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
