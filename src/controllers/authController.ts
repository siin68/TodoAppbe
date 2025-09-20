import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import prisma from '../prisma';
import { ValidationUtils } from '../utils/validation';
import { RegisterRequest, LoginRequest, ChangePasswordRequest, ApiResponse, JWTPayload, AuthenticatedRequest } from '../types';

export class AuthController {
  // Hàm mã hóa password
  private static async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  // Hàm so sánh password
  private static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  // Hàm tạo JWT token
  private static generateToken(payload: JWTPayload): string {
    const secret = process.env.JWT_SECRET;
    
    if (!secret) {
      throw new Error('JWT_SECRET không được định nghĩa trong environment variables');
    }

    return jwt.sign(payload, secret, { expiresIn: '7d' });
  }

  // Register endpoint (đăng ký user mới)
  static async register(req: Request, res: Response): Promise<Response> {
    try {
      const { username, password, email }: RegisterRequest = req.body;

      // Validate input
      if (!username || !password || !email) {
        return res.status(400).json({
          success: false,
          message: 'Username, password và email là bắt buộc'
        });
      }

      // Validate username
      const usernameValidation = ValidationUtils.validateUsername(username);
      if (!usernameValidation.isValid) {
        return res.status(400).json({
          success: false,
          message: usernameValidation.message
        });
      }

      // Validate email
      const emailValidation = ValidationUtils.validateEmailWithMessage(email);
      if (!emailValidation.isValid) {
        return res.status(400).json({
          success: false,
          message: emailValidation.message
        });
      }

      // Validate password
      const passwordValidation = ValidationUtils.validatePassword(password);
      if (!passwordValidation.isValid) {
        return res.status(400).json({
          success: false,
          message: passwordValidation.message
        });
      }

      // Kiểm tra username đã tồn tại chưa
      const existingUser = await prisma.user.findUnique({
        where: { username }
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Username đã tồn tại'
        });
      }

      // Kiểm tra email đã tồn tại chưa
      const existingEmail = await prisma.user.findUnique({
        where: { email }
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: 'Email đã tồn tại'
        });
      }

      // Mã hóa password
      const hashedPassword = await AuthController.hashPassword(password);

      // Tạo user mới
      const newUser = await prisma.user.create({
        data: {
          username,
          password: hashedPassword,
          email
        },
        select: {
          id: true,
          username: true,
          email: true,
          createdAt: true
        }
      });

      // Tạo token
      const token = AuthController.generateToken({
        userId: newUser.id,
        username: newUser.username
      });

      return res.status(201).json({
        success: true,
        message: 'Đăng ký thành công',
        data: {
          user: newUser,
          token
        }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Lỗi server khi đăng ký',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Login endpoint (đăng nhập)
  static async login(req: Request, res: Response): Promise<Response> {
    try {
      const { username, password }: LoginRequest = req.body;

      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: 'Username và password là bắt buộc'
        });
      }

      // Tìm user theo username
      const user = await prisma.user.findUnique({
        where: { username }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Username hoặc password không đúng'
        });
      }

      // Kiểm tra password
      const isPasswordValid = await AuthController.comparePassword(password, user.password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Username hoặc password không đúng'
        });
      }

      // Tạo token
      const token = AuthController.generateToken({
        userId: user.id,
        username: user.username
      });

      return res.json({
        success: true,
        message: 'Đăng nhập thành công',
        data: {
          user: {
            id: user.id,
            username: user.username,
            email: user.email
          },
          token
        }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Lỗi server khi đăng nhập',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Get current user info
  static async getMe(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    res.json({
      success: true,
      data: {
        user: authReq.user
      }
    });
  }

  // Change password
  static async changePassword(req: Request, res: Response): Promise<Response> {
    try {
      const authReq = req as AuthenticatedRequest;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password và new password là bắt buộc'
        });
      }

      // Validate new password
      const passwordValidation = ValidationUtils.validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        return res.status(400).json({
          success: false,
          message: passwordValidation.message
        });
      }

      // Lấy thông tin user hiện tại
      const user = await prisma.user.findUnique({
        where: { id: authReq.user!.id }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User không tồn tại'
        });
      }

      // Kiểm tra current password
      const isCurrentPasswordValid = await AuthController.comparePassword(currentPassword, user.password);

      if (!isCurrentPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Current password không đúng'
        });
      }

      // Mã hóa password mới
      const hashedNewPassword = await AuthController.hashPassword(newPassword);

      // Cập nhật password
      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedNewPassword }
      });

      return res.json({
        success: true,
        message: 'Đổi password thành công'
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Lỗi server khi đổi password',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
